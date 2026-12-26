// atproto: sign-in (OAuth, the page never sees a password), lookups, follows, posts,
// and the two Exit ramp record types that make the counters work:
//   city.opposite.exitramp.seat     { subject: "https://www.instagram.com/<username>/" }  "I'm saving a seat for this person"
//   city.opposite.exitramp.walkout  { subject: "https://opposite.city/exit-ramp/" }      "I walked out"
// Counts come from Constellation, a public index of links between atproto records.
import { BrowserOAuthClient } from '../vendor/oauth.js';

export const NS = 'city.opposite.exitramp';
export const HOME = 'https://opposite.city/exit-ramp/';
const PUB = 'https://public.api.bsky.app/xrpc/';
const CON = 'https://constellation.microcosm.blue';
const BASE = new URL('./', location.href).href;

let client = null, session = null;
export let me = null; // { did, handle, displayName, avatar }

export const igURL = u => `https://www.instagram.com/${String(u).toLowerCase().replace(/^@/, '')}/`;

export async function init() {
  const local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
  if (location.protocol !== 'https:' && !local) return null;
  const meta = {
    client_id: BASE + 'client-metadata.json', client_name: 'Exit ramp', client_uri: BASE,
    redirect_uris: [BASE], scope: 'atproto transition:generic',
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'],
    token_endpoint_auth_method: 'none', application_type: 'web', dpop_bound_access_tokens: true
  };
  client = new BrowserOAuthClient({ handleResolver: 'https://bsky.social', clientMetadata: local ? undefined : meta });
  client.addEventListener?.('deleted', () => { session = null; me = null });
  const r = await client.init();
  if (r?.session) { session = r.session; me = await pubProfile(session.sub).catch(() => ({ did: session.sub, handle: session.sub })) }
  return me;
}
export async function signIn(handle) {
  if (!client) throw new Error('Sign-in works on the live page at opposite.city/exit-ramp');
  await client.signIn(handle.replace(/^@/, '').trim(), { scope: 'atproto transition:generic' });
}
export async function signOut() { try { await session?.signOut() } catch (e) { } session = null; me = null; follows = null }
export const signedIn = () => !!session;

async function call(nsid, { method = 'GET', params, body, type = 'application/json' } = {}) {
  if (!session) throw new Error('Not signed in');
  const qs = params ? '?' + new URLSearchParams(params) : '';
  const init = { method };
  if (body !== undefined) { init.body = type === 'application/json' ? JSON.stringify(body) : body; init.headers = { 'content-type': type } }
  const r = await session.fetchHandler(`/xrpc/${nsid}${qs}`, init);
  if (!r.ok) { const t = await r.text().catch(() => ''); const err = new Error(`${nsid} ${r.status} ${t.slice(0, 160)}`); err.status = r.status; throw err }
  return r.json();
}
export async function pub(nsid, params) {
  const u = new URL(PUB + nsid);
  for (const [k, v] of Object.entries(params)) [].concat(v).forEach(x => u.searchParams.append(k, x));
  const r = await fetch(u); if (!r.ok) { const e = new Error(nsid + ' ' + r.status); e.status = r.status; throw e }
  return r.json();
}
export const pubProfile = actor => pub('app.bsky.actor.getProfile', { actor });
export const createRecord = (collection, record) => call('com.atproto.repo.createRecord', { method: 'POST', body: { repo: session.sub, collection, record: { $type: collection, ...record } } });
export const uploadBlob = blob => call('com.atproto.repo.uploadBlob', { method: 'POST', body: blob, type: blob.type || 'image/jpeg' }).then(r => r.blob);

async function listAll(collection, max = 20000) {
  const out = []; let cursor;
  do { const r = await call('com.atproto.repo.listRecords', { params: { repo: session.sub, collection, limit: 100, ...(cursor ? { cursor } : {}) } }); out.push(...r.records); cursor = r.cursor } while (cursor && out.length < max);
  return out;
}

/* ---- finding people ---- */
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
// returns { did, handle, how: 'handle' | 'name' } or null
export async function lookup(p) {
  if (p.ig) {
    const u = p.ig.toLowerCase();
    const tries = [...new Set([u.replace(/[._]/g, ''), u.replace(/[._]/g, '-')])].filter(x => /^[a-z0-9-]{1,63}$/.test(x) && !/^-|-$/.test(x));
    for (const t of tries) {
      try { const r = await pub('com.atproto.identity.resolveHandle', { handle: t + '.bsky.social' }); if (r.did) return { did: r.did, handle: t + '.bsky.social', how: 'handle' } }
      catch (e) { if (e.status === 429) throw e }
    }
  }
  const q = p.ig || p.n;
  const r = await pub('app.bsky.actor.searchActorsTypeahead', { q, limit: 8 });
  const key = norm(p.ig || p.n);
  for (const a of r.actors || []) {
    if (p.ig && norm(a.handle.split('.')[0]) === key) return { did: a.did, handle: a.handle, how: 'handle' };
    if (key.length > 4 && norm(a.displayName) === key) return { did: a.did, handle: a.handle, how: 'name' };
  }
  return null;
}

/* ---- follows ---- */
let follows = null; // Map subject did -> rkey
export async function myFollows() {
  if (follows) return follows;
  follows = new Map((await listAll('app.bsky.graph.follow')).map(r => [r.value.subject, r.uri.split('/').pop()]));
  return follows;
}
export async function follow(did) {
  const f = await myFollows(); if (f.has(did)) return 'already';
  const r = await createRecord('app.bsky.graph.follow', { subject: did, createdAt: new Date().toISOString() });
  f.set(did, r.uri.split('/').pop()); return 'followed';
}

/* ---- seats and walkouts ---- */
let seats = null;
export async function mySeats() { if (seats) return seats; seats = new Set((await listAll(NS + '.seat', 5000)).map(r => r.value.subject)); return seats }
export async function leaveSeat(igUsername) {
  const subject = igURL(igUsername), s = await mySeats(); if (s.has(subject)) return 'already';
  await createRecord(NS + '.seat', { subject, createdAt: new Date().toISOString() }); s.add(subject); return 'left';
}
export async function walkout(stats) {
  return createRecord(NS + '.walkout', { subject: HOME, createdAt: new Date().toISOString(), pied: stats.pied | 0, freed: stats.freed | 0, followed: stats.followed | 0, posts: stats.posts | 0 });
}
async function con(path, params) {
  const u = new URL(CON + path); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { accept: 'application/json' } }); if (!r.ok) throw new Error('constellation ' + r.status); return r.json();
}
export async function countDids(target, collection) { const j = await con('/links/count/distinct-dids', { target, collection, path: '.subject' }); return j.total ?? j.count ?? 0 }
export async function holders(target, collection, limit = 50) { const j = await con('/links/distinct-dids', { target, collection, path: '.subject', limit }); return j.linking_dids || j.dids || [] }
export const walkoutCount = () => countDids(HOME, NS + '.walkout');
export const seatCount = ig => countDids(igURL(ig), NS + '.seat');
export const seatHolders = ig => holders(igURL(ig), NS + '.seat');
export async function profiles(dids) { const out = []; for (let i = 0; i < dids.length; i += 25) { const r = await pub('app.bsky.actor.getProfiles', { actors: dids.slice(i, i + 25) }); out.push(...r.profiles) } return out }

/* ---- posting ---- */
const enc = new TextEncoder();
export function facets(text) {
  const out = [], re = /https?:\/\/[^\s]+/g; let m;
  while ((m = re.exec(text))) { const s = enc.encode(text.slice(0, m.index)).length; out.push({ index: { byteStart: s, byteEnd: s + enc.encode(m[0]).length }, features: [{ $type: 'app.bsky.richtext.facet#link', uri: m[0] }] }) }
  return out;
}
export function clip(text, max = 300) {
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(text)].map(s => s.segment) : [...text];
  return seg.length <= max ? text : seg.slice(0, max - 1).join('').trimEnd() + '…';
}
// make an image fit Bluesky's 1 MB limit
export async function shrink(blob, maxSide = 2000) {
  const bmp = await createImageBitmap(blob);
  let s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height)), q = .86, out;
  for (let i = 0; i < 6; i++) {
    const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s), c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    out = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
    if (out.size <= 950000) return { blob: out, w, h };
    if (q > .66) q -= .1; else s *= .8;
  }
  return { blob: out, w: Math.round(bmp.width * s), h: Math.round(bmp.height * s) };
}
export async function post({ text = '', images = [], createdAt, reply, external }) {
  const record = { text: clip(text), createdAt: createdAt || new Date().toISOString() };
  const f = facets(record.text); if (f.length) record.facets = f;
  if (images.length) {
    const imgs = [];
    for (const im of images) { const s = await shrink(im.blob); imgs.push({ image: await uploadBlob(s.blob), alt: im.alt || '', aspectRatio: { width: s.w, height: s.h } }) }
    record.embed = { $type: 'app.bsky.embed.images', images: imgs };
  } else if (external) record.embed = { $type: 'app.bsky.embed.external', external };
  if (reply) record.reply = reply;
  return createRecord('app.bsky.feed.post', record);
}
