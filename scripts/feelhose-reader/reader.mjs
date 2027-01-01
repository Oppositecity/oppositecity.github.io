#!/usr/bin/env node
/* FEELHOSE always-on reader.

   Reads every English post on Bluesky's public Jetstream, scores each word on the
   same thirty-one lenses as /feelhose/ (it runs /shared/lenses.js itself, so the
   numbers match the page), and keeps one row per minute: the mean of every rated
   word per lens, and how many posts and words went into it. No post, word, name or
   account is kept, only those per-minute means.

   Every few minutes it publishes two small files to a public GitHub repository,
   which the page reads from raw.githubusercontent.com:
     minutes.json  the last 24 hours, one row per minute
     hours.json    every hour since the reader first ran

   Needs Node 22 or newer and nothing else. Runs under launchd on the Mac mini; see
   README.md beside this file.

     node reader.mjs            run (publishes to GitHub)
     node reader.mjs --dry      run, but write the files to ~/.feelhose/out instead
     node reader.mjs --check    load everything, check it can write to the repository, exit

   It writes with a deploy key (~/.feelhose/deploy_key, an SSH key that can write to
   the data repository and nothing else) when there is one, and otherwise with a
   GitHub token in ~/.feelhose/token.
     node reader.mjs --feed F   read Jetstream-shaped events from a file (one JSON per line)
                                instead of the network, then publish once and exit (tests) */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ARGS = process.argv.slice(2);
const flag = f => ARGS.includes(f);
const arg = f => { const i = ARGS.indexOf(f); return i >= 0 ? ARGS[i + 1] : null; };

const HOME = process.env.FEELHOSE_HOME || path.join(os.homedir(), '.feelhose');
const CFG = {
  repo: process.env.FEELHOSE_REPO || 'Oppositecity/feelhose-data',
  branch: process.env.FEELHOSE_BRANCH || 'main',
  site: process.env.FEELHOSE_SITE || 'https://opposite.city',
  publishEvery: 300,          // seconds between publishes
  minuteHours: 24,            // how much per-minute history goes into minutes.json
  minN: 20,                   // a lens needs this many rated words in a minute to have a level (the page uses the same)
  hosts: ['jetstream2.us-east.bsky.network', 'jetstream1.us-east.bsky.network',
          'jetstream1.us-west.bsky.network', 'jetstream2.us-west.bsky.network'],
  dry: flag('--dry'),
};
const STORE = path.join(HOME, 'store');
fs.mkdirSync(STORE, { recursive: true });

const log = (...a) => console.log(new Date().toISOString(), ...a);

/* ---------- lenses: run the site's own shared/lenses.js ---------- */

async function fetchCached(url, file) {
  const local = path.join(HOME, file);
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'feelhose-reader' } });
    if (!r.ok) throw new Error(url + ' answered ' + r.status);
    const t = await r.text();
    fs.writeFileSync(local, t);
    return t;
  } catch (e) {
    if (fs.existsSync(local)) { log('using the cached copy of', file, '(' + e.message + ')'); return fs.readFileSync(local, 'utf8'); }
    throw e;
  }
}
async function loadLenses() {
  const src = await fetchCached(CFG.site + '/shared/lenses.js', 'lenses.js');
  const lex = await fetchCached(CFG.site + '/prism/lex.txt', 'lex.txt');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: 'lenses.js' });
  const L = ctx.window.lenses;
  const AX = L.parse(lex);
  return { look: L.look, score: L.score, AX: Array.from(AX), keys: Array.from(AX).map(a => a.key) };
}

/* ---------- state on disk ---------- */

const STATE_FILE = path.join(HOME, 'state.json');
const HOURS_FILE = path.join(STORE, 'hours.ndjson');
const dayFile = t => path.join(STORE, new Date(t * 1000).toISOString().slice(0, 10) + '.ndjson');

function readJSONL(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
function loadState() { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } }
function saveState(s) { fs.writeFileSync(STATE_FILE + '.tmp', JSON.stringify(s)); fs.renameSync(STATE_FILE + '.tmp', STATE_FILE); }

/* ---------- the reader ---------- */

async function main() {
  const LZ = await loadLenses();
  const NA = LZ.AX.length;
  log(`lenses loaded: ${NA} lenses`);

  if (flag('--check')) return check();

  const state = loadState();
  // A stored row is {t, posts, words, s:[sum per lens], n:[rated words per lens], k:[lens keys] (hours file only on change)}
  // minutes kept in memory for minutes.json and for rebuilding the open hour
  const now = Math.floor(Date.now() / 1000);
  let ring = [];
  for (let d = 2; d >= 0; d--) ring.push(...readJSONL(dayFile(now - d * 86400)));
  ring = ring.filter(r => r.t > now - 86400 * 2);
  const hours = readJSONL(HOURS_FILE);
  let hoursKeys = null; for (const r of hours) if (r.k) hoursKeys = r.k.join();
  let lastMinute = state.lastMinute || (ring.length ? ring[ring.length - 1].t : 0);
  let lastHour = hours.length ? hours[hours.length - 1].t : 0;
  if (state.keys && state.keys.join() !== LZ.keys.join()) log('note: the lens list changed since the last run; new rows use the new order');

  const open = new Map();   // minute start -> bucket
  const seen = new Set();   // did/rkey of posts already counted in an open minute
  let latest = 0, events = 0, posts = 0;

  const bucket = t => {
    let B = open.get(t);
    if (!B) { B = { t, posts: 0, words: 0, s: new Float64Array(NA), n: new Uint32Array(NA), ids: [] }; open.set(t, B); }
    return B;
  };

  function ingest(m) {
    events++;
    if (!m.time_us) return;
    const sec = m.time_us / 1e6;
    if (sec > latest) latest = sec;
    const c = m.commit;
    if (!c || c.operation !== 'create' || c.collection !== 'app.bsky.feed.post' || !c.record) return;
    const Lg = c.record.langs; if (!Lg || !Lg.some(l => /^en/i.test(l))) return;
    const text = c.record.text; if (typeof text !== 'string' || !text) return;
    const t = Math.floor(sec / 60) * 60;
    if (t <= lastMinute) return;                     // already written
    const id = m.did + '/' + c.rkey; if (seen.has(id)) return;
    const B = bucket(t); seen.add(id); B.ids.push(id);
    B.posts++; posts++;
    // the same cleaning as the page
    const toks = text.replace(/https?:\/\/\S+/g, ' ').replace(/[@#][\w.\-]+/g, ' ').replace(/\b[\w-]+(\.[\w-]+)+\b/g, ' ').match(/[A-Za-z][A-Za-z'’]*/g) || [];
    for (const tk of toks) {
      if (tk.length > 24) continue;
      const h = LZ.look(tk); if (!h) continue;
      B.words++;
      for (let i = 0; i < NA; i++) { const v = LZ.score(h, i); if (v != null) { B.s[i] += v; B.n[i]++; } }
    }
  }

  // hour accumulator, rebuilt from the minutes we hold
  let H = null;
  const newHour = t => ({ t, posts: 0, words: 0, s: new Float64Array(NA), n: new Uint32Array(NA), minutes: 0 });
  const addTo = (A, r) => { A.posts += r.posts; A.words += r.words; A.minutes++; for (let i = 0; i < NA; i++) { A.s[i] += r.s[i] || 0; A.n[i] += r.n[i] || 0; } };
  const rowOf = A => ({ t: A.t, posts: A.posts, words: A.words, minutes: A.minutes, s: Array.from(A.s, x => +x.toFixed(3)), n: Array.from(A.n) });
  for (const r of ring) { const h = Math.floor(r.t / 3600) * 3600; if (h <= lastHour) continue; if (!H || H.t !== h) { if (H) closeHour(); H = newHour(h); } addTo(H, r); }
  function closeHour() {
    if (!H || H.t <= lastHour) return;
    const row = rowOf(H);
    if (hoursKeys !== LZ.keys.join()) { row.k = LZ.keys; hoursKeys = LZ.keys.join(); }
    fs.appendFileSync(HOURS_FILE, JSON.stringify(row) + '\n');
    hours.push(row); lastHour = H.t;
  }

  // a minute is closed once the stream is 20 s past its end
  function closeMinutes(force) {
    const ts = [...open.keys()].sort((a, b) => a - b);
    for (const t of ts) {
      if (!force && t + 60 + 20 > latest) break;
      const B = open.get(t); open.delete(t); for (const id of B.ids) seen.delete(id);
      const row = { t, posts: B.posts, words: B.words, s: Array.from(B.s, x => +x.toFixed(3)), n: Array.from(B.n) };
      if (!state.keys || state.keys.join() !== LZ.keys.join()) { row.k = LZ.keys; state.keys = LZ.keys; }
      fs.appendFileSync(dayFile(t), JSON.stringify(row) + '\n');
      ring.push(row); lastMinute = t;
      const h = Math.floor(t / 3600) * 3600;
      if (!H || H.t !== h) { closeHour(); H = newHour(h); }
      addTo(H, row);
      state.lastMinute = lastMinute;
      saveState(state);
    }
    const cut = Math.floor(Date.now() / 1000) - 86400 * 2;
    while (ring.length && ring[0].t < cut) ring.shift();
  }

  /* ---------- publishing ---------- */

  const level = (s, n) => s.map((x, i) => n[i] >= CFG.minN ? +(x / n[i]).toFixed(2) : null);
  function files() {
    const nowS = Math.floor(Date.now() / 1000);
    const minutes = ring.filter(r => r.t >= nowS - CFG.minuteHours * 3600).map(r => [r.t, r.posts, ...level(r.s, r.n)]);
    const hrs = hours.map(r => [r.t, r.posts, r.minutes, ...level(r.s, r.n)]);
    if (H && H.minutes) { const r = rowOf(H); hrs.push([r.t, r.posts, r.minutes, ...level(r.s, r.n)]); }
    const head = { v: 1, keys: LZ.keys, updated: nowS, since: hours.length ? hours[0].t : (ring.length ? ring[0].t : nowS),
      note: 'FEELHOSE lens levels: mean score (0-100, each study\'s own scale) of every rated word in English Bluesky posts, per lens, in the order of keys. null = fewer than 20 rated words. No posts, words or accounts are kept.' };
    return {
      'minutes.json': JSON.stringify({ ...head, step: 60, cols: ['t', 'posts', '...levels'], rows: minutes }),
      'hours.json': JSON.stringify({ ...head, step: 3600, cols: ['t', 'posts', 'minutes', '...levels'], rows: hrs }),
      'README.md': README,
    };
  }
  let publishing = false;
  async function publish() {
    if (publishing) return; publishing = true;
    try {
      const F = files();
      if (CFG.dry) {
        const out = path.join(HOME, 'out'); fs.mkdirSync(out, { recursive: true });
        for (const [k, v] of Object.entries(F)) fs.writeFileSync(path.join(out, k), v);
        log(`wrote ${Object.keys(F).join(', ')} to ${out}`);
      } else {
        await pushFiles(F);
        log(`published ${Object.keys(F).join(', ')} to ${CFG.repo}`);
      }
    } catch (e) { log('publish failed:', e.message); }
    finally { publishing = false; }
  }

  /* ---------- the stream ---------- */

  if (arg('--feed')) {
    for (const l of fs.readFileSync(arg('--feed'), 'utf8').split('\n')) { if (!l) continue; try { ingest(JSON.parse(l)); } catch {} }
    closeMinutes(true);
    await publish();
    log(`test feed: ${events} events, ${posts} English posts`);
    return;
  }

  let ws = null, hostI = 0, lastMsg = Date.now(), lastPost = Date.now(), backoff = 2000, connStart = 0;
  function connect() {
    const host = CFG.hosts[hostI % CFG.hosts.length];
    // resume a few seconds before the last closed minute ended; posts already counted are skipped
    const cursor = lastMinute ? Math.floor((lastMinute + 60 - 5) * 1e6) : 0;
    const url = `wss://${host}/subscribe?wantedCollections=app.bsky.feed.post` + (cursor ? `&cursor=${cursor}` : '');
    log('connecting to', host, cursor ? 'from ' + new Date(cursor / 1000).toISOString() : '');
    connStart = Date.now();
    try { ws = new WebSocket(url); } catch (e) { return retry(); }
    const me = ws;
    ws.onopen = () => { backoff = 2000; lastMsg = Date.now(); };
    ws.onmessage = ev => { if (ws !== me) return; lastMsg = Date.now(); let m; try { m = JSON.parse(ev.data); } catch { return; } if (m.commit) lastPost = Date.now(); ingest(m); };
    ws.onclose = () => { if (ws === me) retry(); };
    ws.onerror = () => { if (ws !== me) return; ws = null; try { me.close(); } catch {} retry(); };
  }
  let rt = null;
  function retry() { if (rt) return; ws = null; hostI++; rt = setTimeout(() => { rt = null; connect(); }, backoff); backoff = Math.min(backoff * 2, 60000); }
  // Leave a socket for good without waiting for its close event: on a connection that died
  // silently (sleep, a network change) that event may never come. Waiting for it froze the
  // reader from 2026-12-26 to 2027-01-01 while it went on publishing empty files.
  function drop(why) { log(why); const w = ws; ws = null; try { w.close(); } catch {} retry(); }
  setInterval(() => {
    const quiet = Date.now() - lastMsg;
    if (ws && ws.readyState === 0 && Date.now() - connStart > 20000) drop('could not connect in 20 s, trying the next host');
    else if (ws && ws.readyState !== 0 && quiet > 30000) drop('no events for 30 s, reconnecting');
    // last resort: ten minutes without a post, whatever the reason. launchd starts a fresh reader.
    if (Date.now() - lastPost > 600000) { log('no posts for 10 minutes, restarting'); process.exit(1); }
  }, 5000);
  setInterval(() => closeMinutes(false), 5000);
  let lastReport = 0, lastPublish = 0;
  setInterval(() => {
    const t = Date.now() / 1000;
    if (t - lastPublish >= CFG.publishEvery) { lastPublish = t; publish(); }
    if (t - lastReport >= 600) { lastReport = t; log(`alive: ${posts} English posts since start, stream at ${latest ? new Date(latest * 1000).toISOString() : 'nothing yet'}`); }
  }, 10000);
  connect();
}

/* ---------- GitHub: replace the data repository's branch with one fresh commit ---------- */

const KEY = process.env.FEELHOSE_KEY || path.join(HOME, 'deploy_key');
const useKey = () => fs.existsSync(KEY);
const pushFiles = F => useKey() ? pushFilesSSH(F) : pushFilesAPI(F);

/* deploy key: git over SSH, an orphan commit force-pushed each time */
const run = promisify(execFile);
const SSH_URL = () => process.env.FEELHOSE_GIT_URL || `git@github.com:${CFG.repo}.git`;
async function git(args, cwd) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0',
    GIT_SSH_COMMAND: `ssh -i "${KEY}" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="${path.join(HOME, 'known_hosts')}"` };
  try { return (await run('git', args, { cwd, env, timeout: 60000 })).stdout; }
  catch (e) { throw new Error(`git ${args[0]} failed: ${(e.stderr || e.message).toString().trim().split('\n').slice(-2).join(' ')}`); }
}
async function commitDir(F, msg) {
  const dir = path.join(HOME, 'publish');
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const [p, c] of Object.entries(F)) fs.writeFileSync(path.join(dir, p), c);
  const who = ['-c', 'user.name=feelhose-reader', '-c', 'user.email=feelhose-reader@users.noreply.github.com', '-c', 'commit.gpgsign=false'];
  await git(['init', '-q'], dir);
  await git(['add', '-A'], dir);
  await git([...who, 'commit', '-q', '-m', msg], dir);
  return dir;
}
async function pushFilesSSH(F) {
  const dir = await commitDir(F, 'feelhose: data as of ' + new Date().toISOString().slice(0, 16) + 'Z');
  await git(['push', '-q', '-f', SSH_URL(), 'HEAD:refs/heads/' + CFG.branch], dir);
  await pushTangled(dir);
}

/* optional copy on Tangled: ~/.feelhose/tangled holds the repository, e.g. oppositecity.bsky.social/feelhose-data.
   Same deploy key; a failure here is logged and never stops the GitHub copy. */
const TANGLED_FILE = path.join(HOME, 'tangled');
const tangledRepo = () => process.env.FEELHOSE_TANGLED || (fs.existsSync(TANGLED_FILE) ? fs.readFileSync(TANGLED_FILE, 'utf8').trim() : '');
const TANGLED_URL = () => process.env.FEELHOSE_TANGLED_URL || `git@tangled.org:${tangledRepo()}`;
async function pushTangled(dir) {
  if (!tangledRepo()) return;
  try { await git(['push', '-q', '-f', TANGLED_URL(), 'HEAD:refs/heads/' + CFG.branch], dir); }
  catch (e) { log('tangled copy failed:', e.message); }
}

/* token: the git data API */
function token() {
  const f = path.join(HOME, 'token');
  if (process.env.FEELHOSE_TOKEN) return process.env.FEELHOSE_TOKEN.trim();
  if (!fs.existsSync(f)) throw new Error(`no deploy key (${KEY}) and no token (${f})`);
  return fs.readFileSync(f, 'utf8').trim();
}
async function gh(method, p, body) {
  const r = await fetch('https://api.github.com/repos/' + CFG.repo + p, {
    method, headers: { authorization: 'Bearer ' + token(), accept: 'application/vnd.github+json', 'user-agent': 'feelhose-reader', 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`GitHub ${method} ${p} answered ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : {};
}
async function pushFilesAPI(F) {
  const tree = [];
  for (const [p, content] of Object.entries(F)) {
    const b = await gh('POST', '/git/blobs', { content, encoding: 'utf-8' });
    tree.push({ path: p, mode: '100644', type: 'blob', sha: b.sha });
  }
  const t = await gh('POST', '/git/trees', { tree });
  // one commit with no parent, so the repository never piles up history of its own
  const c = await gh('POST', '/git/commits', { message: 'feelhose: data as of ' + new Date().toISOString().slice(0, 16) + 'Z', tree: t.sha, parents: [] });
  await gh('PATCH', '/git/refs/heads/' + CFG.branch, { sha: c.sha, force: true });
}

async function check() {
  if (useKey()) {
    const refs = await git(['ls-remote', SSH_URL()], HOME).catch(e => { throw new Error(`the deploy key can't reach ${CFG.repo}: add ${KEY}.pub to the repository's deploy keys with write access (${e.message})`); });
    if (!refs.includes('refs/heads/' + CFG.branch)) throw new Error(`${CFG.repo} has no ${CFG.branch} branch yet: create it with a README first`);
    // a real write: push a scratch branch and delete it again
    const dir = await commitDir({ 'check.txt': 'reader check ' + new Date().toISOString() + '\n' }, 'reader check');
    await git(['push', '-q', '-f', SSH_URL(), 'HEAD:refs/heads/reader-check'], dir).catch(e => { throw new Error(`the deploy key can read ${CFG.repo} but can't write: tick "Allow write access" on the key (${e.message})`); });
    await git(['push', '-q', SSH_URL(), ':refs/heads/reader-check'], dir).catch(() => {});
    if (tangledRepo()) {
      await git(['ls-remote', TANGLED_URL()], HOME)
        .then(() => log(`ok: can reach ${tangledRepo()} on Tangled`))
        .catch(e => log(`warning: can't reach ${tangledRepo()} on Tangled yet, so only GitHub gets the data: add ${KEY}.pub to the Tangled account's SSH keys (${e.message})`));
    }
  } else {
    const repo = await fetch('https://api.github.com/repos/' + CFG.repo, { headers: { authorization: 'Bearer ' + token(), 'user-agent': 'feelhose-reader' } });
    if (!repo.ok) throw new Error(`can't see ${CFG.repo} with this token (GitHub answered ${repo.status})`);
    const j = await repo.json();
    if (!j.permissions?.push) throw new Error(`the token can read ${CFG.repo} but can't write to it`);
    await gh('GET', '/git/ref/heads/' + CFG.branch).catch(() => { throw new Error(`${CFG.repo} has no ${CFG.branch} branch yet: create it with a README first`); });
  }
  const pub = await fetch(`https://raw.githubusercontent.com/${CFG.repo}/${CFG.branch}/README.md`, { method: 'HEAD' }).catch(() => null);
  if (!pub || !pub.ok) log(`warning: ${CFG.repo} can't be read publicly yet (is it private?), so the page won't see the data until it's public`);
  log(`ok: can write to ${CFG.repo} with the ${useKey() ? 'deploy key' : 'token'}`);
}

const README = `# FEELHOSE data

Written every few minutes by the always-on reader behind https://opposite.city/feelhose/.
This branch is replaced each time; it has no history of its own.

- minutes.json: the last 24 hours, one row per minute: [t, posts, level per lens...]
- hours.json: every hour since the reader started: [t, posts, minutes heard, level per lens...]

t is the start of the minute or hour in Unix seconds (UTC). A level is the mean score,
0 to 100 on that study's own scale, of every rated word in English Bluesky posts in that
span, for the lens named at the same place in keys. null means fewer than 20 rated words.
No posts, words, names or accounts are kept.

Lenses: the ousiometer of Dodds and colleagues; NRC VAD Lexicon v2; labMT; Lancaster
Sensorimotor Norms; Brysbaert concreteness; Glasgow Norms; Kuperman age of acquisition;
the extended Moral Foundations Dictionary. NRC data and the ousiometer are for research
and non-commercial use.
`;

process.on('unhandledRejection', e => { log('error:', e?.message || e); process.exit(1); });
main().catch(e => { log('error:', e.message); process.exit(1); });
