// Reads a Meta "Download your information" export (JSON format) on this device.
// Streams the zip, so multi-gigabyte exports work: only the JSON files and the photos we use are read.
import { ZipReader, BlobReader, TextWriter, BlobWriter, configure } from '../vendor/zip.js';
configure({ useWebWorkers: false });

// Meta writes UTF-8 bytes as \u00XX escapes; this turns "Caf\u00c3\u00a9" back into "Café"
export const fix = s => { if (typeof s !== 'string') return s; try { return decodeURIComponent(escape(s)) } catch (e) { return s } };

function classify(p) {
  const f = p.toLowerCase();
  if (/(removed|request|suggest|pending|recently_unfollowed|close_friends|blocked|restricted|hide_story)/.test(f)) return null;
  if (/(^|\/)following(_\d+)?\.json$/.test(f)) return 'following';
  if (/(^|\/)followers(_\d+)?\.json$/.test(f)) return 'followers';
  if (/(^|\/)(your_)?friends(_\d+)?\.json$/.test(f)) return 'friends';
  if (/(^|\/)posts_\d+\.json$/.test(f)) return 'igposts';
  if (/(^|\/)your_posts(__check_ins__photos_and_videos)?_\d+\.json$/.test(f)) return 'fbposts';
  if (/(^|\/)personal_information\.json$/.test(f)) return 'me';
  return null;
}

function walk(o, fn) { if (Array.isArray(o)) o.forEach(v => walk(v, fn)); else if (o && typeof o === 'object') { if (fn(o) === false) return; for (const k in o) walk(o[k], fn) } }

function addPerson(out, key, patch) {
  const id = key.toLowerCase();
  const p = out.people.get(id) || { n: key };
  Object.assign(p, patch); out.people.set(id, p);
}

function take(kind, json, out) {
  if (kind === 'following' || kind === 'followers') {
    walk(json, o => {
      if (!Array.isArray(o.string_list_data)) return;
      for (const it of o.string_list_data) {
        let u = it.value || o.title || '';
        if (!u && it.href) u = it.href.split('/').filter(Boolean).pop();
        u = fix(u).replace(/^_u\//, '').replace(/^@/, '').trim();
        if (u) addPerson(out, u, { ig: u, [kind === 'following' ? 'following' : 'follower']: true });
      }
      return false;
    });
  } else if (kind === 'friends') {
    walk(json, o => { if (typeof o.name === 'string' && 'timestamp' in o) { addPerson(out, fix(o.name), { fb: true, friend: true }); return false } });
  } else if (kind === 'igposts') {
    const items = Array.isArray(json) ? json : json.ig_posts || [];
    for (const it of items) {
      const media = (it.media || []).map(m => m.uri).filter(Boolean);
      const ts = it.creation_timestamp || it.media?.[0]?.creation_timestamp || 0;
      const text = fix(it.title || it.media?.[0]?.title || '');
      if (media.length || text) out.posts.push({ id: 'ig' + ts + ':' + (media[0] || text.slice(0, 20)), src: 'Instagram', ts, text, media });
    }
  } else if (kind === 'fbposts') {
    const items = Array.isArray(json) ? json : [];
    for (const it of items) {
      const text = fix((it.data || []).map(d => d.post).filter(Boolean).join('\n'));
      const media = []; walk(it.attachments || [], o => { if (o.media?.uri) media.push(o.media.uri) });
      const ts = it.timestamp || 0;
      if (media.length || text) out.posts.push({ id: 'fb' + ts + ':' + (media[0] || text.slice(0, 20)), src: 'Facebook', ts, text, media });
    }
  } else if (kind === 'me') {
    walk(json, o => { const m = o.string_map_data; if (m && (m.Username || m['Username'])) { out.me = fix((m.Username || m['Username']).value || '').replace(/^@/, ''); if (m.Name?.value) out.myName = fix(m.Name.value); return false } });
  }
}

export async function readExport(files, progress = () => { }) {
  const out = { people: new Map(), posts: [], me: null, myName: null, sawHtml: false, used: new Set(), media: new Map() };
  for (const f of files) {
    if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
      const zr = new ZipReader(new BlobReader(f));
      const entries = await zr.getEntries();
      let n = 0;
      for (const e of entries) {
        const p = e.filename;
        if (!e.directory && /\.(jpe?g|png|webp|gif|mp4|mov)$/i.test(p)) { const b = p.split('/').pop(); if (!out.media.has(b)) out.media.set(b, []); out.media.get(b).push(e) }
        if (/\.html$/i.test(p) && /(followers_and_following|friends|posts|personal_information)/i.test(p)) out.sawHtml = true;
        if (!/\.json$/i.test(p)) continue;
        const kind = classify(p); if (!kind) continue;
        try { take(kind, JSON.parse(await e.getData(new TextWriter())), out); out.used.add(p.split('/').pop()) } catch (err) { }
        if (++n % 5 === 0) progress(`Read ${n} files…`);
      }
    } else if (/\.json$/i.test(f.name)) {
      const kind = classify(f.name) || 'following';
      try { take(kind, JSON.parse(await f.text()), out); out.used.add(f.name) } catch (err) { }
    }
  }
  out.posts.sort((a, b) => a.ts - b.ts);
  return out;
}

// find the zip entry for a media path written inside a post ("media/posts/202301/123.jpg")
export function mediaEntry(exp, uri) {
  const list = exp?.media.get(uri.split('/').pop()); if (!list) return null;
  return list.find(e => e.filename.endsWith(uri)) || list[0];
}
export const isVideo = uri => /\.(mp4|mov)$/i.test(uri);
export async function mediaBlob(exp, uri) {
  const e = mediaEntry(exp, uri); if (!e) return null;
  const type = /\.png$/i.test(uri) ? 'image/png' : /\.webp$/i.test(uri) ? 'image/webp' : /\.gif$/i.test(uri) ? 'image/gif' : 'image/jpeg';
  return e.getData(new BlobWriter(type));
}
