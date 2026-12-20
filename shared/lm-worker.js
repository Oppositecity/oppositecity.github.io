'use strict';
/* Shared language-model worker for Opposite City pages. No build step.
   Extracted from pentimento/'s verified GPT-2 engine (forward pass, bf16
   weights, BPE tokenizer), with three changes for LOOM (loom/BRIEF.md):
   - the forward pass returns the final hidden state at EVERY position;
   - there is no logit lens: one unembedding per position asked for;
   - one KV cache, rewound to the longest common prefix on every call.
   It reads and writes pentimento's own model cache, so the 548 MB file is
   fetched once across both pieces.

   Load through /shared/lm.js. Messages in:
     {type:'load', base, persist}
     {type:'encode', text, run}
     {type:'field',  ids, run}               field after the last id
     {type:'fields', ids, from, run, chunk}  field after every id from `from`
   Out: 'status', 'progress', 'ready', 'ids', 'field', 'fields', 'error'.
   A field: {at, top:Int32Array, ps:Float32Array, entropy, taken, takenRank,
   takenP, drawnP}. Entropy and rank are over the whole vocabulary. */

const LUT = new Float32Array(65536);
{ const u = new Uint32Array(1), f = new Float32Array(u.buffer);
  for (let h = 0; h < 65536; h++) { u[0] = h << 16; LUT[h] = f[0]; } }

let W = null, IDX = null, cfg = null, P = {}, KV = null, pos = 0;
let seq = [], lastReuse = 0;
let vocab = null, enc = null, ranks = null, bdec = null, benc = null, cache = null;
const TOPK = 512;
const HAS_SELF = typeof self !== 'undefined' && typeof self.postMessage === 'function';

function say(m, tr) { if (HAS_SELF) self.postMessage(m, tr || []); }

function concat(a, b) { const r = new Uint8Array(a.length + b.length); r.set(a, 0); r.set(b, a.length); return r; }

function strip(n) { return n.startsWith('transformer.') ? n.slice(12) : n; }

// Stream a safetensors body, converting every wanted F32 tensor to bf16 as it arrives.
async function loadST(reader, onProgress) {
  let head = new Uint8Array(0), hlen = -1, ready = false;
  let wanted = [], wi = 0, carry = new Uint8Array(0), rel = 0, dataLen = 0, total = 0;
  for (;;) {
    const r = await reader.read();
    if (r.done) break;
    let chunk = r.value;
    if (!ready) {
      head = concat(head, chunk);
      if (hlen < 0 && head.length >= 8) hlen = Number(new DataView(head.buffer, 0, 8).getBigUint64(0, true));
      if (hlen < 0 || head.length < 8 + hlen) continue;
      const hdr = JSON.parse(new TextDecoder().decode(head.subarray(8, 8 + hlen)));
      const tensors = {};
      for (const k in hdr) {
        if (k === '__metadata__') continue;
        const t = hdr[k], [s, e] = t.data_offsets;
        dataLen = Math.max(dataLen, e);
        const n = strip(k);
        if (/\.attn\.(bias|masked_bias)$/.test(n)) continue;
        if (t.dtype !== 'F32') throw new Error('tensor ' + n + ' is ' + t.dtype + ', expected F32');
        if (s % 4) throw new Error('tensor ' + n + ' is not 4-byte aligned');
        wanted.push({ n, s: s / 4, e: e / 4, shape: t.shape });
      }
      wanted.sort((a, b) => a.s - b.s);
      for (const t of wanted) { t.off = total; total += t.e - t.s; tensors[t.n] = { off: t.off, shape: t.shape }; }
      W = new Uint16Array(total);
      IDX = { tensors, total };
      total = 8 + hlen + dataLen;
      chunk = head.subarray(8 + hlen); head = null; ready = true;
    }
    const pend = carry.length ? concat(carry, chunk) : chunk.slice();
    const n4 = pend.length >>> 2, u32 = new Uint32Array(pend.buffer, 0, n4);
    const f0 = rel >>> 2, f1 = f0 + n4;
    while (wi < wanted.length && wanted[wi].e <= f0) wi++;
    for (let k = wi; k < wanted.length && wanted[k].s < f1; k++) {
      const t = wanted[k], a = Math.max(t.s, f0), b = Math.min(t.e, f1);
      let o = t.off + (a - t.s);
      for (let i = a - f0, end = b - f0; i < end; i++) { const u = u32[i]; W[o++] = (u + 0x7FFF + ((u >>> 16) & 1)) >>> 16; }
    }
    carry = pend.slice(n4 << 2);
    rel += n4 << 2;
    if (onProgress) onProgress(8 + hlen + rel, total);
  }
  if (!ready || rel < dataLen) throw new Error('model file ended early (' + rel + ' of ' + dataLen + ' bytes)');
}


function T(n) { const t = IDX.tensors[n]; if (!t) throw new Error('model file is missing ' + n); return t; }
function vecF32(n) { const t = T(n), len = t.shape.reduce((a, b) => a * b, 1), r = new Float32Array(len);
  for (let i = 0; i < len; i++) r[i] = LUT[W[t.off + i]]; return r; }

function setup(nHead) {
  let L = 0; while (IDX.tensors['h.' + L + '.ln_1.weight']) L++;
  const wte = T('wte.weight'), wpe = T('wpe.weight');
  cfg = { L, V: wte.shape[0], D: wte.shape[1], C: wpe.shape[0], H: nHead };
  if (cfg.D % cfg.H) throw new Error('hidden size ' + cfg.D + ' not divisible by ' + cfg.H + ' heads');
  P = { wte: wte.off, wpe: wpe.off, lnfg: vecF32('ln_f.weight'), lnfb: vecF32('ln_f.bias'), layers: [] };
  for (let l = 0; l < L; l++) {
    const p = 'h.' + l + '.';
    P.layers.push({
      g1: vecF32(p + 'ln_1.weight'), b1: vecF32(p + 'ln_1.bias'),
      wqkv: T(p + 'attn.c_attn.weight').off, bqkv: vecF32(p + 'attn.c_attn.bias'),
      wo: T(p + 'attn.c_proj.weight').off, bo: vecF32(p + 'attn.c_proj.bias'),
      g2: vecF32(p + 'ln_2.weight'), b2: vecF32(p + 'ln_2.bias'),
      wfc: T(p + 'mlp.c_fc.weight').off, bfc: vecF32(p + 'mlp.c_fc.bias'),
      wpr: T(p + 'mlp.c_proj.weight').off, bpr: vecF32(p + 'mlp.c_proj.bias'),
    });
  }
  reset();
}

function reset() {
  KV = [];
  for (let l = 0; l < cfg.L; l++) KV.push({ k: new Float32Array(cfg.C * cfg.D), v: new Float32Array(cfg.C * cfg.D) });
  pos = 0; seq = [];
}

function layerNorm(X, n, D, g, b) {
  const Y = new Float32Array(n * D);
  for (let t = 0; t < n; t++) {
    const o = t * D; let m = 0;
    for (let i = 0; i < D; i++) m += X[o + i];
    m /= D; let v = 0;
    for (let i = 0; i < D; i++) { const d = X[o + i] - m; v += d * d; }
    const s = 1 / Math.sqrt(v / D + 1e-5);
    for (let i = 0; i < D; i++) Y[o + i] = (X[o + i] - m) * s * g[i] + b[i];
  }
  return Y;
}

// Y[n,out] = X[n,in] @ W[in,out] + bias   (GPT-2 Conv1D layout, row-major)
function mm(X, n, din, dout, woff, bias) {
  const Y = new Float32Array(n * dout);
  for (let t = 0; t < n; t++) Y.set(bias, t * dout);
  if (n === 1) {
    for (let i = 0; i < din; i++) {
      const xv = X[i]; if (xv === 0) continue;
      const base = woff + i * dout;
      for (let j = 0; j < dout; j++) Y[j] += xv * LUT[W[base + j]];
    }
    return Y;
  }
  const row = new Float32Array(dout);
  for (let i = 0; i < din; i++) {
    const base = woff + i * dout;
    for (let j = 0; j < dout; j++) row[j] = LUT[W[base + j]];
    for (let t = 0; t < n; t++) {
      const xv = X[t * din + i]; if (xv === 0) continue;
      const yo = t * dout;
      for (let j = 0; j < dout; j++) Y[yo + j] += xv * row[j];
    }
  }
  return Y;
}

const GC = Math.sqrt(2 / Math.PI);
function gelu(X) { for (let i = 0; i < X.length; i++) { const x = X[i]; X[i] = 0.5 * x * (1 + Math.tanh(GC * (x + 0.044715 * x * x * x))); } }


// Runs tokens through the model from the current position. Returns the final
// hidden state (after ln_f) at every one of the n positions: n x D.
function forwardAll(tokens) {
  const { L, D, H, C } = cfg, n = tokens.length, hd = D / H, sc = 1 / Math.sqrt(hd);
  if (pos + n > C) throw new Error('context full (' + C + ' tokens)');
  const X = new Float32Array(n * D);
  for (let t = 0; t < n; t++) {
    const eo = P.wte + tokens[t] * D, po = P.wpe + (pos + t) * D;
    for (let i = 0; i < D; i++) X[t * D + i] = LUT[W[eo + i]] + LUT[W[po + i]];
  }
  const att = new Float32Array(C);
  for (let l = 0; l < L; l++) {
    const p = P.layers[l], kv = KV[l];
    const A = layerNorm(X, n, D, p.g1, p.b1);
    const QKV = mm(A, n, D, 3 * D, p.wqkv, p.bqkv);
    for (let t = 0; t < n; t++) {
      kv.k.set(QKV.subarray(t * 3 * D + D, t * 3 * D + 2 * D), (pos + t) * D);
      kv.v.set(QKV.subarray(t * 3 * D + 2 * D, t * 3 * D + 3 * D), (pos + t) * D);
    }
    const O = new Float32Array(n * D);
    for (let t = 0; t < n; t++) {
      const last = pos + t, qo = t * 3 * D;
      for (let h = 0; h < H; h++) {
        const ho = h * hd; let mx = -Infinity;
        for (let s = 0; s <= last; s++) {
          let d = 0; const ko = s * D + ho;
          for (let i = 0; i < hd; i++) d += QKV[qo + ho + i] * kv.k[ko + i];
          d *= sc; att[s] = d; if (d > mx) mx = d;
        }
        let z = 0;
        for (let s = 0; s <= last; s++) { att[s] = Math.exp(att[s] - mx); z += att[s]; }
        const oo = t * D + ho;
        for (let s = 0; s <= last; s++) {
          const w = att[s] / z, vo = s * D + ho;
          for (let i = 0; i < hd; i++) O[oo + i] += w * kv.v[vo + i];
        }
      }
    }
    const Pj = mm(O, n, D, D, p.wo, p.bo);
    for (let i = 0; i < X.length; i++) X[i] += Pj[i];
    const M = layerNorm(X, n, D, p.g2, p.b2);
    const F = mm(M, n, D, 4 * D, p.wfc, p.bfc); gelu(F);
    const P2 = mm(F, n, 4 * D, D, p.wpr, p.bpr);
    for (let i = 0; i < X.length; i++) X[i] += P2[i];
  }
  pos += n; seq.push(...tokens);
  return layerNorm(X, n, D, P.lnfg, P.lnfb);
}

// Tied unembedding for rows of hidden states: returns logits rows x V.
function unembed(Hn, rows) {
  const { D, V } = cfg, out = new Float32Array(rows * V), row = new Float32Array(D);
  for (let v = 0; v < V; v++) {
    const base = P.wte + v * D;
    for (let i = 0; i < D; i++) row[i] = LUT[W[base + i]];
    for (let s = 0; s < rows; s++) {
      let d = 0; const ho = s * D;
      for (let i = 0; i < D; i++) d += Hn[ho + i] * row[i];
      out[s * V + v] = d;
    }
  }
  return out;
}

// One row of logits -> a field. `taken` is the id that actually followed, or -1.
function fieldOf(logits, off, V, at, taken, k) {
  k = Math.min(k || TOPK, V);
  let mx = -Infinity;
  for (let v = 0; v < V; v++) if (logits[off + v] > mx) mx = logits[off + v];
  const p = new Float64Array(V); let z = 0;
  for (let v = 0; v < V; v++) { const e = Math.exp(logits[off + v] - mx); p[v] = e; z += e; }
  let H = 0;
  for (let v = 0; v < V; v++) { const q = p[v] / z; p[v] = q; if (q > 0) H -= q * Math.log2(q); }
  // k-th largest by quickselect on a copy, then gather and sort.
  const a = Float64Array.from(p);
  let lo = 0, hi = V - 1, kth = k - 1;
  while (lo < hi) {
    const piv = a[(lo + hi) >> 1]; let i = lo, j = hi;
    while (i <= j) { while (a[i] > piv) i++; while (a[j] < piv) j--; if (i <= j) { const t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; } }
    if (kth <= j) hi = j; else if (kth >= i) lo = i; else break;
  }
  const cut = a[kth], idx = [];
  for (let v = 0; v < V; v++) if (p[v] > cut) idx.push(v);
  for (let v = 0; v < V && idx.length < k; v++) if (p[v] === cut) idx.push(v);
  idx.sort((x, y) => p[y] - p[x] || x - y);
  const top = new Int32Array(idx), ps = new Float32Array(idx.length); let drawn = 0;
  for (let i = 0; i < idx.length; i++) { ps[i] = p[idx[i]]; drawn += p[idx[i]]; }
  let takenRank = -1, takenP = 0;
  if (taken >= 0) { takenP = p[taken]; let g = 0; for (let v = 0; v < V; v++) if (p[v] > takenP) g++; takenRank = g + 1; }
  return { at, top, ps, entropy: H, taken, takenRank, takenP, drawnP: drawn, total: V };
}

// Rewind the cache to the longest common prefix of `ids` and what it holds,
// but never past `keep` (positions from `keep` on must be recomputed).
function rewindFor(ids, keep) {
  let c = 0; const m = Math.min(seq.length, ids.length, keep);
  while (c < m && seq[c] === ids[c]) c++;
  pos = c; seq.length = c;
  return c;
}

// Fields after ids[t] for every t in [from, ids.length), in chunks.
function fieldsFor(ids, from, chunk, onChunk) {
  if (ids.length > cfg.C) throw new Error('the text is ' + ids.length + ' tokens; the model reads ' + cfg.C + ' at most');
  from = Math.max(0, Math.min(from | 0, ids.length - 1));
  let p0 = rewindFor(ids, from); lastReuse = p0;
  chunk = Math.max(1, chunk | 0 || 16);
  const all = [];
  while (p0 < ids.length) {
    const p1 = Math.min(ids.length, p0 + chunk), part = ids.slice(p0, p1);
    const Hn = forwardAll(part);
    const first = Math.max(from, p0), rows = p1 - first, D = cfg.D;
    const lg = unembed(Hn.subarray((first - p0) * D, (p1 - p0) * D), rows);
    const fs = [];
    for (let r = 0; r < rows; r++) {
      const t = first + r;
      fs.push(fieldOf(lg, r * cfg.V, cfg.V, t, t + 1 < ids.length ? ids[t + 1] : -1));
    }
    all.push(...fs);
    if (onChunk) onChunk(fs, p1);
    p0 = p1;
  }
  return all;
}

// ---- GPT-2 byte-level BPE ----
function bytesToUnicode() {
  const bs = [];
  for (let i = 33; i <= 126; i++) bs.push(i);
  for (let i = 161; i <= 172; i++) bs.push(i);
  for (let i = 174; i <= 255; i++) bs.push(i);
  const cs = bs.slice(); let n = 0;
  for (let b = 0; b < 256; b++) if (!bs.includes(b)) { bs.push(b); cs.push(256 + n); n++; }
  const m = {}; bs.forEach((b, i) => { m[b] = String.fromCharCode(cs[i]); }); return m;
}
function setupTokenizer(vocabJson, mergesTxt) {
  enc = vocabJson; vocab = [];
  for (const k in enc) vocab[enc[k]] = k;
  ranks = new Map();
  const lines = mergesTxt.split('\n');
  let r = 0;
  for (const line of lines) {
    if (!line || line.startsWith('#version')) continue;
    ranks.set(line, r++);
  }
  benc = bytesToUnicode(); bdec = {};
  for (const b in benc) bdec[benc[b]] = +b;
  cache = new Map();
}
const PAT = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
function bpe(tok) {
  if (cache.has(tok)) return cache.get(tok);
  let word = Array.from(tok);
  while (word.length > 1) {
    let best = -1, br = Infinity;
    for (let i = 0; i < word.length - 1; i++) {
      const rk = ranks.get(word[i] + ' ' + word[i + 1]);
      if (rk !== undefined && rk < br) { br = rk; best = i; }
    }
    if (best < 0) break;
    const a = word[best], b = word[best + 1], nw = [];
    for (let i = 0; i < word.length;) {
      if (i < word.length - 1 && word[i] === a && word[i + 1] === b) { nw.push(a + b); i += 2; }
      else { nw.push(word[i]); i++; }
    }
    word = nw;
  }
  cache.set(tok, word); return word;
}
function encode(text) {
  const out = [], te = new TextEncoder();
  for (const m of text.matchAll(PAT)) {
    const s = Array.from(te.encode(m[0]), b => benc[b]).join('');
    for (const piece of bpe(s)) { const id = enc[piece]; if (id === undefined) throw new Error('no token for ' + piece); out.push(id); }
  }
  return out;
}
function bytesOf(id) { return Array.from(vocab[id] || '', c => bdec[c]); }
function decodeOne(id) {
  const b = bytesOf(id), txt = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(b));
  if (txt.includes('\uFFFD')) return b.map(x => x.toString(16).padStart(2, '0')).join(' ');
  return txt;
}
function decodeSeq(ids) { const b = []; for (const id of ids) b.push(...bytesOf(id)); return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(b)); }


// ---- messages ----
const CACHE = 'pentimento-gpt2-v1'; // pentimento's own cache: one download for both pieces
async function cachedText(url) {
  let c = null; try { c = await caches.open(CACHE); const hit = await c.match(url); if (hit) return await hit.text(); } catch (e) {}
  const r = await fetch(url); if (!r.ok) throw new Error('could not fetch ' + url + ' (HTTP ' + r.status + ')');
  const t = await r.text(); try { if (c) await c.put(url, new Response(t)); } catch (e) {}
  return t;
}
async function load(m) {
  const cfgJson = JSON.parse(await cachedText(m.base + 'config.json'));
  say({ type: 'status', text: 'reading the tokenizer' });
  setupTokenizer(JSON.parse(await cachedText(m.base + 'vocab.json')), await cachedText(m.base + 'merges.txt'));
  let fromCache = false;
  if (m.persist) {
    try {
      const c = await caches.open(CACHE), idx = await c.match('/bf16-index'), buf = await c.match('/bf16-arena');
      if (idx && buf) {
        say({ type: 'status', text: 'opening the saved model' });
        IDX = await idx.json(); W = new Uint16Array(await buf.arrayBuffer());
        if (W.length !== IDX.total) throw new Error('stale cache');
        fromCache = true;
      }
    } catch (e) { W = null; IDX = null; }
  }
  if (!fromCache) {
    const r = await fetch(m.base + 'model.safetensors');
    if (!r.ok || !r.body) throw new Error('could not fetch the model (HTTP ' + r.status + ')');
    let last = 0;
    await loadST(r.body.getReader(), (got, total) => {
      const now = Date.now(); if (now - last < 120 && got < total) return; last = now;
      say({ type: 'progress', got, total });
    });
    let room = true;
    try { const est = await navigator.storage.estimate(); room = (est.quota - est.usage) > 700e6; } catch (e) {}
    if (m.persist && room) {
      try { const c = await caches.open(CACHE);
        await c.put('/bf16-index', new Response(JSON.stringify(IDX)));
        await c.put('/bf16-arena', new Response(W.buffer)); } catch (e) {}
    }
  }
  setup(cfgJson.n_head || 12);
  const names = new Array(cfg.V); for (let i = 0; i < cfg.V; i++) names[i] = decodeOne(i);
  say({ type: 'ready', V: cfg.V, C: cfg.C, L: cfg.L, names, cached: fromCache });
}
function ship(f) { return { at: f.at, top: f.top, ps: f.ps, entropy: f.entropy, taken: f.taken, takenRank: f.takenRank, takenP: f.takenP, drawnP: f.drawnP, total: f.total }; }
if (HAS_SELF) self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'load') await load(m);
    else if (m.type === 'encode') say({ type: 'ids', run: m.run, ids: encode(m.text) });
    else if (m.type === 'field') {
      const ids = m.ids; const f = fieldsFor(ids, ids.length - 1, 64)[0];
      say({ type: 'field', run: m.run, field: ship(f) }, [f.top.buffer, f.ps.buffer]);
    }
    else if (m.type === 'fields') {
      const t0 = Date.now();
      fieldsFor(m.ids, m.from || 0, m.chunk || 8, (fs, upto) => {
        const out = fs.map(ship), tr = [];
        out.forEach(f => tr.push(f.top.buffer, f.ps.buffer));
        say({ type: 'fields', run: m.run, fields: out, upto, of: m.ids.length, ms: Date.now() - t0 }, tr);
      });
    }
  } catch (err) { say({ type: 'error', run: m.run, text: String(err && err.message || err) }); }
};

// For checks outside a browser (scripts/lm-check.py runs this file in Node).
if (typeof module !== 'undefined' && module.exports) module.exports = {
  loadST, setup, reset, forwardAll, unembed, fieldOf, fieldsFor, setupTokenizer, encode, decodeOne,
  get cfg() { return cfg; }, get pos() { return pos; }, get seq() { return seq; }, get lastReuse() { return lastReuse; }
};
