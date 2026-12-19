import { createGame, FLOORS } from './game.js';
import { readExport, mediaBlob, isVideo } from './meta.js';
import * as atp from './atp.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = n => Number(n || 0).toLocaleString('en-US');
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'on') Object.entries(v).forEach(([ev, fn]) => e.addEventListener(ev, fn)); else if (k === 'cls') e.className = v; else if (v !== false && v != null) e.setAttribute(k, v) }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}

/* ---------------- saved progress ---------------- */
const KEY = 'exitramp2';
const SAMPLE = ['maya.rivera', 'dj_lowtide', 'the.paper.hearts', 'eastbay_zinefest', 'sam.okafor', 'rosewater.band', 'lin_draws', 'backyard_ceramics', 'kev.on.keys', 'marisol.prints', 'tidepool_records', 'juniper.sounds', 'nightbus.press', 'okra_and_honey'];
let S = { people: [], t: {}, postsDone: {}, moved: 0, followed: 0, me_ig: '', game: null, invite: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) S = Object.assign(S, s) } catch (e) { }
let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { S.game = game?.snapshot(); localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } }, 250) };
const real = () => S.people.length > 0;
const people = () => real() ? S.people : SAMPLE.map(n => ({ n, ig: n, sample: true }));
const byName = n => S.people.find(p => p.n === n);
const q = new URLSearchParams(location.search);
if (q.get('from') || q.get('for')) { S.invite = { from: q.get('from') || '', for: q.get('for') || '' }; save() }
const myHandle = () => atp.me?.handle || '';
const inviteLink = ig => `${atp.HOME}?for=${encodeURIComponent(ig || '')}${myHandle() ? '&from=' + encodeURIComponent(myHandle()) : ''}`;
const inviteText = p => `${p.ig ? '@' + p.ig : p.n}, I'm leaving Meta for atproto and I saved you a seat. Come over: ${inviteLink(p.ig)}`;

/* ---------------- the game ---------------- */
let EXP = null;
const game = createGame($('view'), $('hud'), {
  seed: () => S.people.length,
  friendsFor(ix, n) {
    if (ix === 0) return S.invite.from ? ['@' + S.invite.from.replace(/^@/, '')] : [];
    const pool = people().filter(p => !p.freed);
    const pick = [...pool.filter(p => p.st === 'found'), ...pool.filter(p => p.st !== 'found')];
    return pick.slice(0, n).map(p => p.n);
  },
  async onFree(name) {
    const p = byName(name);
    if (!p) { if (name.startsWith('@')) return 'waiting outside'; toast(null, name); return 'sample' }
    p.freed = true; save();
    let st = '';
    try {
      if (!p.st) await lookOne(p);
      if (p.st === 'found') { if (atp.signedIn() && S.t.autoFollow && p.how === 'handle') { await doFollow(p); st = 'followed' } else st = 'on atproto' }
      else if (p.st === 'none') { if (atp.signedIn() && S.t.autoSeat && p.ig) { await doSeat(p); st = 'seat saved' } else st = 'not there yet' }
    } catch (e) { }
    toast(p); return st;
  },
  onFloorExit(ix, st) { save(); setTimeout(() => openPhone('elevator', ix, st), 700) },
  onPhone: () => $('phone').classList.contains('on') ? closePhone() : openPhone('home')
});
if (S.game) game.restore(S.game);

/* ---------------- title ---------------- */
const F0 = S.game?.floor || 0;
if (F0 > 0) $('startBtn').textContent = `CONTINUE · FLOOR ${F0 + 1}`;
$('startBtn').onclick = async () => {
  $('title').classList.add('gone');
  try { if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); screen.orientation?.lock?.('landscape').catch(() => { }) } } catch (e) { }
  game.start();
};
$('phoneBtn').onclick = () => openPhone('home');

/* ---------------- a freed friend's real status, over the game ---------------- */
let toastT = 0;
function toast(p, sampleName) {
  const box = $('toast'); clearTimeout(toastT);
  const kids = [];
  if (!p) kids.push(h('p', {}, `You freed ${sampleName}. That's a sample name. Add your real people on your phone, and they'll be the ones in the booths.`), h('div', { cls: 'row' }, h('button', { cls: 'pill', on: { click: () => openPhone('step', 3) } }, 'Add my people')));
  else {
    const who = p.ig ? '@' + p.ig : p.n;
    if (p.st === 'found') kids.push(h('p', {}, `${who} is already on atproto as `, h('b', {}, '@' + p.handle), p.how === 'name' ? ' (maybe, check it\'s them)' : '', '.'), h('div', { cls: 'row' }, h('button', { cls: 'pill' + (p.followed ? ' ok' : ''), disabled: p.followed || null, on: { click: async e => { if (!atp.signedIn()) return openPhone('step', 3); e.target.disabled = true; try { await doFollow(p); toast(p) } catch (err) { e.target.disabled = false } } } }, p.followed ? 'Following' : 'Follow them'), h('a', { cls: 'pill ghost', href: 'https://bsky.app/profile/' + p.handle, target: '_blank', rel: 'noopener', style: 'text-decoration:none;display:inline-flex;align-items:center' }, 'See profile')));
    else if (p.st === 'none') kids.push(h('p', {}, `${who} isn't on atproto yet.`), h('div', { cls: 'row' }, p.ig ? h('button', { cls: 'pill' + (p.seat ? ' ok' : ''), disabled: p.seat || null, on: { click: async e => { if (!atp.signedIn()) return openPhone('step', 3); e.target.disabled = true; try { await doSeat(p); toast(p) } catch (err) { e.target.disabled = false } } } }, p.seat ? 'Seat saved' : 'Save them a seat') : null, h('button', { cls: 'pill ghost', on: { click: e => copy(inviteText(p), e.target) } }, 'Copy an invite')));
    else kids.push(h('p', {}, `You freed ${who}. Looking them up didn't work just now; try again from your phone.`));
  }
  box.replaceChildren(...kids); box.classList.add('on');
  toastT = setTimeout(() => box.classList.remove('on'), 9000);
}

/* ---------------- the phone ---------------- */
let route = ['home'];
function openPhone(...r) { route = [r]; game.pause(true); $('phone').classList.add('on'); draw() }
function go(...r) { route.push(r); draw() }
function closePhone() { $('phone').classList.remove('on'); const r = route[0]; if (r[0] === 'elevator') game.next(); game.pause(false); save() }
$('closePhone').onclick = closePhone;
$('backBtn').onclick = () => { route.pop(); if (!route.length) route = [['home']]; draw() };
const tick = () => $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, ''); tick(); setInterval(tick, 15000);
const STEPS = ['Ask Meta for your file', 'Load your file', 'Find your people', 'Move your posts', 'Walk out'];
const stepDone = i => [S.t.asked, S.t.loaded || real(), S.followed > 0 || S.people.some(p => p.seat), S.moved > 0, S.t.walked][i];
function draw() {
  const [name, a, b] = route[route.length - 1] || ['home'];
  $('backBtn').hidden = route.length < 2;
  $('closePhone').textContent = name === 'elevator' ? (a === 4 ? 'PLAY AGAIN FROM THE LOBBY' : `RIDE UP TO FLOOR ${a + 2}`) : 'BACK TO THE GAME';
  const sc = $('screen'); sc.replaceChildren(); sc.scrollTop = 0;
  const T = (s) => $('appTitle').textContent = s;
  if (name === 'home') { T('Exit Ramp'); sc.append(...homeScreen()) }
  else if (name === 'elevator') { T('Elevator'); sc.append(...elevator(a, b)) }
  else if (name === 'step') { T(`Step ${a}`); sc.append(...stepScreen(a)) }
  else if (name === 'seats') { T('Your seats'); sc.append(...seatsScreen()) }
  else if (name === 'about') { T('How it works'); sc.append(...about()) }
}
function stepList() {
  const here = game.floor;
  return STEPS.map((s, i) => h('button', { cls: 'stepRow' + (stepDone(i) ? ' done' : '') + (i === here ? ' here' : ''), on: { click: () => go('step', i + 1) } }, h('span', { cls: 'num' }, stepDone(i) ? '✓' : i + 1), h('span', {}, h('b', {}, s), h('small', {}, `Floor ${i + 1}: ${FLOORS[i].name}${i === here ? ' · you are here' : ''}`)), h('span', { cls: 'go' }, '›')));
}
function homeScreen() {
  return [h('p', {}, 'The game and the real thing, side by side. Each floor of the building is one real step out of Meta. Do them in any order.'), ...stepList(),
  h('h3', {}, 'More'),
  h('button', { cls: 'stepRow', on: { click: () => go('seats') } }, h('span', { cls: 'num' }, '★'), h('span', {}, h('b', {}, 'Who saved you a seat'), h('small', {}, 'For artists and anyone with followers')), h('span', { cls: 'go' }, '›')),
  h('button', { cls: 'stepRow', on: { click: () => go('about') } }, h('span', { cls: 'num' }, '?'), h('span', {}, h('b', {}, 'How this works'), h('small', {}, 'Privacy, sign-in, what gets posted')), h('span', { cls: 'go' }, '›'))];
}
function elevator(ix, st) {
  const bits = [st.knocked && `${st.knocked} Zuckerclones knocked flat`, st.freed.length && `${st.freed.length} friends freed`, st.crates && `${st.crates} boxes of your data carried out`].filter(Boolean).join(', ');
  return [h('div', { cls: 'card' }, h('h3', { style: 'margin-top:0' }, `Out of the ${FLOORS[ix].name}`), h('p', {}, bits ? bits + '.' : 'You made it through.'), h('p', {}, `The real step for this floor: ${STEPS[ix]}. Do it now, or ride up and come back to it.`)), ...stepScreen(ix + 1)];
}

/* ---------------- the five steps ---------------- */
function stepScreen(n) {
  if (n === 1) return [
    h('h3', {}, 'Ask Meta for your file'),
    h('p', {}, 'Meta takes hours to days to put it together, so start now and keep playing.'),
    h('ol', { cls: 'howto' },
      h('li', {}, 'Open ', h('a', { href: 'https://accountscenter.facebook.com/info_and_permissions/dyi', target: '_blank', rel: 'noopener' }, 'Download your information'), ' in Accounts Center.'),
      h('li', {}, 'Choose Download or transfer information, then tick your Facebook and Instagram profiles.'),
      h('li', {}, 'Choose All available information to keep your photos and posts. For a quick file with just your people, choose Followers and following, Friends and Personal information.'),
      h('li', {}, 'Download to device, All time, format JSON (not HTML).'),
      h('li', {}, "Meta emails you when it's ready. It may come in several zips. Keep them all.")),
    togRow('asked', "I've asked for my file")
  ];
  if (n === 2) {
    const msg = h('p', { cls: 'small' }, S.t.loaded ? `Loaded: ${fmt(S.people.length)} people${S.postsTotal ? `, ${fmt(S.postsTotal)} posts` : ''}.` : '');
    const inp = h('input', { type: 'file', multiple: true, accept: '.zip,.json,application/zip,application/json', cls: 'fld' });
    inp.addEventListener('change', () => loadFile([...inp.files], msg));
    return [h('h3', {}, 'Load your file'), h('p', {}, 'Choose the zip Meta sent, or all of them. It is read here on your device and never uploaded. Your people go into the booths, your photos onto the Feed floor walls.'), h('div', { cls: 'card' }, inp, msg)];
  }
  if (n === 3) return findScreen();
  if (n === 4) return postsScreen();
  if (n === 5) return walkScreen();
  return [];
}
function togRow(k, label, onChange) { return h('div', { cls: 'check' }, h('span', {}, label), h('button', { cls: 'tog' + (S.t[k] ? ' on' : ''), 'aria-pressed': !!S.t[k], 'aria-label': label, on: { click: e => { S.t[k] = !S.t[k]; e.currentTarget.classList.toggle('on', S.t[k]); save(); onChange?.() } } })) }

async function loadFile(files, msg) {
  if (!files.length) return; msg.textContent = 'Reading your file…';
  let exp; try { exp = await readExport(files, s => msg.textContent = s) } catch (err) { msg.textContent = 'That file could not be read. Make sure it is the zip Meta sent, in JSON format.'; return }
  if (!exp.people.size && !exp.posts.length) { msg.textContent = exp.sawHtml ? 'This file is in HTML. Ask Meta again and choose JSON.' : 'Nothing found. This should be the zip from Meta.'; return }
  EXP = exp;
  const old = new Map(S.people.map(p => [p.n.toLowerCase(), p])); for (const [id, p] of exp.people) old.set(id, Object.assign(old.get(id) || {}, p));
  S.people = [...old.values()]; if (exp.me) S.me_ig = exp.me; S.postsTotal = exp.posts.length; S.t.loaded = true; save();
  const ig = S.people.filter(p => p.following).length, fol = S.people.filter(p => p.follower).length, fb = S.people.filter(p => p.fb).length, photos = exp.posts.reduce((n, p) => n + p.media.filter(m => !isVideo(m)).length, 0);
  msg.textContent = [ig && `${fmt(ig)} people you follow`, fol && `${fmt(fol)} who follow you`, fb && `${fmt(fb)} Facebook friends`, exp.posts.length && `${fmt(exp.posts.length)} posts with ${fmt(photos)} photos`].filter(Boolean).join(', ') + '. They are in the building now.';
  game.rebuild();
  const imgs = []; for (const p of exp.posts.slice().reverse()) { for (const m of p.media) { if (isVideo(m) || imgs.length >= 16) continue; try { const b = await mediaBlob(exp, m); if (b) imgs.push(await createImageBitmap(b, { resizeWidth: 96, resizeHeight: 96, resizeQuality: 'medium' })) } catch (err) { } } if (imgs.length >= 16) break }
  if (imgs.length) game.setPhotos(imgs);
}

/* ---------------- step 3: people ---------------- */
async function lookOne(p) {
  for (let tries = 0; tries < 4; tries++) {
    try { const r = await atp.lookup(p); if (r) Object.assign(p, { st: 'found', did: r.did, handle: r.handle, how: r.how }); else p.st = 'none'; save(); return }
    catch (e) { if (e.status === 429) await sleep(60000); else return }
  }
}
async function doFollow(p) { const r = await atp.follow(p.did); if (r === 'followed') S.followed++; p.followed = true; save() }
async function doSeat(p) { await atp.leaveSeat(p.ig); p.seat = true; save() }
let looking = false, filter = 'all', shown = 30;
const FILTERS = [['all', 'Everyone', () => true], ['found', 'On atproto', p => p.st === 'found'], ['none', 'Not yet', p => p.st === 'none'], ['freed', 'Freed', p => p.freed], ['fans', 'Follow you', p => p.follower]];
function findScreen() {
  const list = people(), sample = !real(), found = list.filter(p => p.st === 'found').length, checked = list.filter(p => p.st).length;
  const acct = h('div', { cls: 'card' });
  if (atp.signedIn()) acct.append(h('p', {}, 'Signed in as ', h('b', {}, '@' + atp.me.handle)), h('button', { cls: 'btn sec', on: { click: async () => { await atp.signOut(); draw() } } }, 'Sign out'));
  else { const inp = h('input', { cls: 'fld', placeholder: 'your handle, like name.bsky.social', autocomplete: 'username', autocapitalize: 'off' }), m = h('p', { cls: 'small' }, 'No account yet? Make one at ', h('a', { href: 'https://bsky.app', target: '_blank', rel: 'noopener' }, 'bsky.app'), " or any atproto host, then come back. You sign in on your host's own page, so this game never sees your password.");
    const goIn = async () => { if (!inp.value.trim()) return inp.focus(); m.textContent = 'Opening your sign-in page…'; save(); sessionStorage.setItem('er_signin', '1'); try { await atp.signIn(inp.value) } catch (e) { m.textContent = e.message || 'Sign-in did not start. Check the handle.' } };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') goIn() });
    acct.append(h('p', {}, h('b', {}, 'Sign in to atproto')), h('div', { cls: 'rowx' }, inp, h('button', { cls: 'btn', on: { click: goIn } }, 'Sign in')), m) }
  const add = h('input', { cls: 'fld', placeholder: 'usernames, separated by commas', autocapitalize: 'off', autocomplete: 'off' });
  const addGo = () => { const names = add.value.split(/[\s,]+/).map(s => s.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '')).filter(s => /^[A-Za-z0-9._]{1,30}$/.test(s)); if (!names.length) return; for (const n of names) if (!S.people.some(p => (p.ig || '').toLowerCase() === n.toLowerCase())) S.people.unshift({ n, ig: n, manual: true }); save(); game.rebuild(); draw() };
  add.addEventListener('keydown', e => { if (e.key === 'Enter') addGo() });
  const status = h('p', { cls: 'small' }, checked ? `${fmt(found)} of ${fmt(list.length)} already on atproto.${checked < list.length ? ` ${fmt(list.length - checked)} not looked up yet.` : ''}` : sample ? 'These are sample names until you add your people or load your file.' : 'Nobody looked up yet.');
  const rows = list.filter(FILTERS.find(f => f[0] === filter)[2]);
  return [
    h('h3', {}, 'Your atproto account'), acct,
    h('h3', {}, 'Add people by hand'), h('p', {}, "No file yet? Type the Instagram usernames of people you want to bring. They go straight into the booths."), h('div', { cls: 'rowx' }, add, h('button', { cls: 'btn', on: { click: addGo } }, 'Add')),
    h('h3', {}, 'Who is already there'),
    h('div', { cls: 'bar' }, h('div', { style: `width:${checked ? found / list.length * 100 : 0}%` })), status,
    h('div', { cls: 'rowx' },
      h('button', { cls: 'btn', on: { click: async e => { if (sample) { status.textContent = 'Add your people or load your file first.'; return } if (looking) { looking = false; return } looking = true; e.target.textContent = 'Stop'; let n = 0; for (const p of S.people) { if (!looking) break; if (p.st) continue; await lookOne(p); n++; status.textContent = `Looked up ${n}…`; await sleep(120) } looking = false; draw() } } }, looking ? 'Stop' : 'Look everyone up'),
      h('button', { cls: 'btn sec', on: { click: async () => { if (!atp.signedIn()) { status.textContent = 'Sign in above first.'; return } const l = S.people.filter(p => p.st === 'found' && p.how === 'handle' && !p.followed); let n = 0; for (const p of l) { try { await doFollow(p); n++; status.textContent = `Followed ${n} of ${l.length}…`; await sleep(250) } catch (e) { if (e.status === 429) await sleep(60000) } } status.textContent = `Followed ${n}. People matched only by name are left for you to check.` } } }, 'Follow everyone found')),
    h('div', { cls: 'card' }, togRow('autoFollow', 'Follow people when I free them in the game'), togRow('autoSeat', "Save a seat for people who aren't there yet"), h('p', { cls: 'small', style: 'margin-top:8px' }, "A seat is a public note in your atproto account saying you'd follow this person if they came over. When they arrive, they see who saved them one.")),
    h('div', { cls: 'chips' }, ...FILTERS.map(([k, label, fn]) => h('button', { cls: 'chip' + (filter === k ? ' on' : ''), on: { click: () => { filter = k; shown = 30; draw() } } }, `${label} ${fmt(list.filter(fn).length)}`))),
    h('ul', { cls: 'ppl' }, ...rows.slice(0, shown).map(p => row(p, sample))),
    rows.length > shown ? h('button', { cls: 'btn sec', on: { click: () => { shown += 60; draw() } } }, 'Show more') : null
  ];
}
function row(p, sample) {
  const where = [p.manual && 'added by you', p.following && 'you follow', p.follower && 'follows you', p.friend && 'Facebook friend', p.freed && 'freed in the game'].filter(Boolean).join(' · ');
  const kids = [h('span', { cls: 'n' }, p.ig ? '@' + p.ig : p.n)];
  if (p.st === 'found') { kids.push(h('button', { cls: 'btn' + (p.followed ? ' on' : ''), disabled: p.followed || null, on: { click: async e => { if (!atp.signedIn()) { e.target.textContent = 'Sign in first'; return } e.target.disabled = true; try { await doFollow(p); e.target.textContent = 'Following'; e.target.classList.add('on') } catch (err) { e.target.disabled = false } } } }, p.followed ? 'Following' : 'Follow')); kids.push(h('span', { cls: 's' }, p.how === 'name' ? 'maybe ' : 'on atproto as ', h('a', { href: 'https://bsky.app/profile/' + p.handle, target: '_blank', rel: 'noopener' }, '@' + p.handle), where ? ' · ' + where : '')) }
  else if (p.st === 'none') { if (p.ig) kids.push(h('button', { cls: 'btn' + (p.seat ? ' on' : ''), disabled: p.seat || null, on: { click: async e => { if (!atp.signedIn()) { e.target.textContent = 'Sign in first'; return } e.target.disabled = true; try { await doSeat(p); e.target.textContent = 'Seat saved'; e.target.classList.add('on') } catch (err) { e.target.disabled = false } } } }, p.seat ? 'Seat saved' : 'Save a seat')); kids.push(h('button', { cls: 'btn sec', on: { click: e => copy(inviteText(p), e.target) } }, 'Invite')); kids.push(h('span', { cls: 's' }, 'not on atproto yet' + (where ? ' · ' + where : ''))) }
  else { if (!sample) kids.push(h('button', { cls: 'btn sec', on: { click: async () => { await lookOne(p); draw() } } }, 'Look up')); kids.push(h('span', { cls: 's' }, sample ? 'sample name' : where || 'not looked up yet')) }
  return h('li', {}, ...kids);
}

/* ---------------- step 4: posts ---------------- */
let moving = false;
function postsScreen() {
  const total = EXP?.posts.length ?? 0, done = EXP ? EXP.posts.filter(p => S.postsDone[p.id]).length : 0;
  const msg = h('p', { cls: 'small' }, ''), bar = h('div', { cls: 'bar' }, h('div', { style: `width:${total ? done / total * 100 : 0}%` }));
  const lead = !EXP ? (S.postsTotal ? `Your file had ${fmt(S.postsTotal)} posts. Load it again in step 2 to move them; the file isn't kept between visits. ${fmt(S.moved)} moved so far.` : 'Load your file in step 2 first. Your Instagram and Facebook posts with photos are in it.') : `${fmt(total)} posts in your file. ${fmt(done)} moved.${atp.signedIn() ? '' : ' Sign in under step 3 to move them.'}`;
  const ok = !!EXP && atp.signedIn();
  const move = async limit => {
    moving = true; const todo = EXP.posts.filter(p => !S.postsDone[p.id]).slice(0, limit); let n = 0, vids = 0, fails = 0;
    for (const p of todo) {
      if (!moving) break;
      try {
        const imgs = []; for (const m of p.media) { if (isVideo(m)) { vids++; continue } const b = await mediaBlob(EXP, m); if (b) imgs.push({ blob: b, alt: '' }) }
        if (!imgs.length && !p.text) { S.postsDone[p.id] = 1; continue }
        const createdAt = new Date((p.ts || Date.now() / 1000) * 1000).toISOString(); let root = null, parent = null;
        for (let i = 0; i < Math.max(1, imgs.length); i += 4) { const r = await atp.post({ text: i === 0 ? p.text : '', images: imgs.slice(i, i + 4), createdAt, reply: root ? { root, parent } : undefined }); parent = { uri: r.uri, cid: r.cid }; root = root || parent; await sleep(900) }
        S.postsDone[p.id] = 1; S.moved++; n++; save(); msg.textContent = `Moved ${n} of ${todo.length}…`; bar.firstChild.style.width = (EXP.posts.filter(x => S.postsDone[x.id]).length / total * 100) + '%';
      } catch (e) { if (e.status === 429) { msg.textContent = 'Bluesky asked us to slow down. Carrying on in a few minutes…'; await sleep(180000) } else if (++fails > 5) { msg.textContent = 'Stopped after several errors: ' + e.message; break } }
    }
    moving = false; msg.textContent = `Moved ${n} posts.${vids ? ` ${vids} videos stayed in your file.` : ''}${fails ? ` ${fails} could not be moved.` : ''}`;
  };
  return [h('h3', {}, 'Move your posts'), h('p', {}, lead), bar,
  h('div', { cls: 'rowx' }, h('button', { cls: 'btn', disabled: !ok || null, on: { click: () => move(3) } }, 'Move 3 as a test'), h('button', { cls: 'btn sec', disabled: !ok || null, on: { click: () => move(Infinity) } }, 'Move them all'), h('button', { cls: 'btn sec', on: { click: () => { moving = false } } }, 'Stop')), msg,
  h('p', { cls: 'small' }, "Posts go to your atproto account with their original dates, oldest first, up to four photos each; more photos continue as replies. Long captions are shortened to fit. Videos stay in your file for now. Bluesky limits how fast an account can post, so a big archive can take hours. Keep this page open while it runs, and you can stop and carry on later.")];
}

/* ---------------- step 5: walk out ---------------- */
const QUIT = [
  ['q_wa', 'Save the WhatsApp chats you want: open each chat, then the menu, More, Export chat.'],
  ['q_post', 'Post your card as your last post on Instagram and Facebook, and pin it.'],
  ['q_threads', 'Threads: Settings, Account, Deactivate or delete profile.'],
  ['q_meta', 'Facebook, Instagram and Messenger: Accounts Center, Personal details, Account ownership and control, Deactivation or deletion.'],
  ['q_wa2', 'WhatsApp: Settings, Account, Delete account.']
];
function cardURL() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const x = c.getContext('2d'), T = game.totals, hd = myHandle();
  const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#2f6fd6'); g.addColorStop(.7, '#8fc4f5'); g.addColorStop(1, '#ffc79a'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = '#1877f2'; x.fillRect(0, 760, 1080, 320); x.fillStyle = '#0d4fae'; for (let i = 0; i < 1080; i += 90) x.fillRect(i, 760, 4, 320);
  x.fillStyle = '#fff'; x.font = '700 96px Silkscreen, monospace'; x.fillText('I WALKED', 60, 170); x.fillText('OUT OF', 60, 270); x.fillStyle = '#0aff6c'; x.fillText('META', 60, 370);
  x.fillStyle = '#fff'; x.font = '800 46px Inter, Arial'; [`${fmt(T.pied + T.knocked + T.netted)} Zuckerclones knocked flat`, `${fmt(T.freed)} friends freed`, S.followed ? `${fmt(S.followed)} followed on atproto` : null, S.moved ? `${fmt(S.moved)} posts carried out` : null].filter(Boolean).forEach((l, i) => x.fillText(l, 60, 470 + i * 62));
  x.font = '800 50px Inter, Arial'; x.fillText(hd ? 'Find me: @' + hd : 'Find me on atproto', 60, 880);
  x.font = '600 38px Inter, Arial'; x.fillText('opposite.city/exit-ramp', 60, 1020);
  return c.toDataURL('image/png');
}
function walkScreen() {
  const url = cardURL(), hd = myHandle(), m = h('p', { cls: 'small' }, '');
  const cap = `I'm leaving Meta. This is my last post here. Find me on atproto${hd ? ' as @' + hd : ''}. I saved you a seat: ${hd ? inviteLink('') : atp.HOME}`;
  return [h('h3', {}, 'Your walkout card'), h('img', { id: 'cardImg', src: url, alt: 'Your walkout card' }),
  h('div', { cls: 'rowx' }, h('a', { cls: 'btn', href: url, download: 'exit-ramp.png', style: 'text-decoration:none;display:inline-flex;align-items:center' }, 'Save the card'),
    h('button', { cls: 'btn ok', disabled: S.t.walked || null, on: { click: async e => { if (!atp.signedIn()) { m.textContent = 'Sign in under step 3 first.'; return } e.target.disabled = true; m.textContent = 'Posting…'; try { const blob = await (await fetch(url)).blob(), T = game.totals; await atp.post({ text: `I walked out of Meta. ${fmt(T.pied + T.knocked + T.netted)} Zuckerclones knocked flat, ${fmt(T.freed)} friends freed${S.moved ? `, ${fmt(S.moved)} posts carried out` : ''}. Your seat is saved: ${atp.HOME}`, images: [{ blob, alt: 'Walkout card: I walked out of Meta, with my game totals, on a blue sky.' }] }); await atp.walkout({ pied: T.pied + T.knocked + T.netted, freed: T.freed, followed: S.followed, posts: S.moved }); S.t.walked = true; save(); m.textContent = 'Posted. You are counted.'; countWalkouts() } catch (err) { m.textContent = 'Could not post: ' + err.message; e.target.disabled = false } } } }, S.t.walked ? 'Walkout posted' : 'Post my walkout')), m,
  h('h3', {}, 'Your last post on Instagram and Facebook'), h('div', { cls: 'card' }, h('p', {}, cap), h('button', { cls: 'btn sec', on: { click: e => copy(cap, e.target) } }, 'Copy this')),
  h('h3', {}, 'Close the accounts'), h('p', {}, 'Do this last, after your file is safe and your people know where you are. ', h('a', { href: 'https://accountscenter.facebook.com/personal_info/account_ownership_and_control', target: '_blank', rel: 'noopener' }, 'Open Accounts Center')),
  h('div', { cls: 'card' }, ...QUIT.map(([k, s]) => togRow(k, s, () => draw()))),
  QUIT.every(([k]) => S.t[k]) ? h('div', { cls: 'card' }, h('b', {}, `Out. ${fmt(game.totals.knocked + game.totals.pied)} clones knocked flat, ${fmt(game.totals.freed)} friends freed, ${fmt(S.followed)} followed, ${fmt(S.moved)} posts moved, every Meta account closed.`)) : null];
}

/* ---------------- seats ---------------- */
function seatsScreen() {
  const inp = h('input', { cls: 'fld', placeholder: 'your Instagram username', value: S.me_ig || S.invite.for || '', autocapitalize: 'off' }), msg = h('p', { cls: 'small' }), list = h('ul', { cls: 'ppl' }), ask = h('div');
  const check = async () => {
    const ig = inp.value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, ''); if (!ig) return; S.me_ig = ig; save();
    const link = atp.HOME + '?for=' + encodeURIComponent(ig);
    ask.replaceChildren(h('p', {}, 'Send your followers this link so they can save you a seat:'), h('div', { cls: 'card' }, h('a', { href: link }, link), h('div', { cls: 'rowx' }, h('button', { cls: 'btn sec', on: { click: e => copy(link, e.target) } }, 'Copy link'))));
    msg.textContent = 'Checking…';
    try {
      const n = await atp.seatCount(ig); msg.textContent = n ? `${fmt(n)} ${n === 1 ? 'person has' : 'people have'} saved you a seat on atproto.` : 'Nobody has saved you a seat yet.';
      if (n) { const ps = await atp.profiles((await atp.seatHolders(ig)).slice(0, 50)); list.replaceChildren(...ps.map(p => h('li', {}, h('a', { cls: 'n', href: 'https://bsky.app/profile/' + p.handle, target: '_blank', rel: 'noopener' }, '@' + p.handle), h('button', { cls: 'btn', on: { click: async e => { if (!atp.signedIn()) { e.target.textContent = 'Sign in first'; return } e.target.disabled = true; await atp.follow(p.did); e.target.textContent = 'Following'; e.target.classList.add('on') } } }, 'Follow back')))) }
    } catch (e) { msg.textContent = 'The seat count is not reachable right now. Try again in a minute.' }
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') check() });
  if (inp.value) setTimeout(check, 0);
  return [h('p', {}, 'If you make things on Instagram, see who is already waiting for you on atproto.'), h('div', { cls: 'rowx' }, inp, h('button', { cls: 'btn', on: { click: check } }, 'Check')), msg, list, ask];
}
function about() {
  return [h('div', { cls: 'card' },
    h('p', {}, 'Your Meta file is read in this browser and never leaves it, except the posts you choose to move.'),
    h('p', {}, "Signing in uses your atproto host's own sign-in page, so this game never sees your password."),
    h('p', {}, 'Follows, moved posts, seats and walkouts are records in your own account, and you can delete them any time.'),
    h('p', {}, 'Seats and walkouts are counted by ', h('a', { href: 'https://constellation.microcosm.blue', target: '_blank', rel: 'noopener' }, 'Constellation'), ', a public index of atproto records. The code is on ', h('a', { href: 'https://github.com/Oppositecity/exit-ramp', target: '_blank', rel: 'noopener' }, 'GitHub'), '.'))];
}

/* ---------------- shared ---------------- */
async function copy(text, btn) {
  const t = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied' }
  catch (e) { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = text; document.body.append(a); a.select(); try { document.execCommand('copy'); btn.textContent = 'Copied' } catch (err) { btn.textContent = 'Copy failed' } a.remove() }
  setTimeout(() => btn.textContent = t, 1500);
}
async function countWalkouts() { try { const n = await atp.walkoutCount(); if (n) $('count').textContent = `${fmt(n)} ${n === 1 ? 'person has' : 'people have'} walked out of Meta through here.` } catch (e) { } }
async function inviteBanner() {
  const { from, for: forIg } = S.invite; if (!from && !forIg) return;
  const parts = [from ? `@${from.replace(/^@/, '')} is waiting for you on the other side.` : ''];
  if (forIg) { try { const n = await atp.seatCount(forIg); if (n > 1 || (n === 1 && !from)) parts.push(`${fmt(n)} people have saved you a seat.`) } catch (e) { } }
  $('invite').textContent = parts.filter(Boolean).join(' ');
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { game.pause(true) } else if (!$('phone').classList.contains('on') && $('title').classList.contains('gone')) game.pause(false) });

atp.init().then(() => { if ($('phone').classList.contains('on')) draw() }).catch(e => console.warn(e));
countWalkouts(); inviteBanner();
if (q.has('debug')) window.__er = { game, S };
// back from the sign-in page: reopen the phone where we were
if (/[#&?](code|state|iss)=/.test(location.href) || sessionStorage.getItem('er_signin')) { sessionStorage.removeItem('er_signin'); setTimeout(() => openPhone('step', 3), 600) }
