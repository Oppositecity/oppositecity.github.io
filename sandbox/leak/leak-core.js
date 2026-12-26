// LEAK's machine: 4 KB of the page's own memory, run like a Gates board,
// and recorded for the Gates synth exactly as Gates' own recorder
// (audio.js) records a board. The synth files in gates/ are aphid91's,
// unchanged (MIT, gates/LICENSE.txt); this file only decides what feeds them.
//
// Gates' terms, mapped onto memory:
//   belt run   = a run: an unbroken stretch of nonzero bytes within a row
//   active run = a run a write head is travelling along this tick
//   gate fire  = a head leaving a run (group 0), or a head flipping a byte
//                it wrote before across zero (group 1)
// The synth hears a config (every run's length) and then ticks (one bit per
// run, and the fire counts), the same two messages Gates sends.

export const N = 128, ROWS = 32;           // 32 rows of 128 bytes: 4 KB
export const REGIONS = [["SOUND", 0, 16], ["CLOCK", 16, 24], ["SYNTH", 24, 32]];
export const regionName = row => row < 16 ? "SOUND" : row < 24 ? "CLOCK" : "SYNTH";
const RECONFIG_S = 3;                      // a changed run layout is sent at most this often
const BRIDGE = 20;                         // a reading at least this loud may write over a gap

export class Leak {
  constructor(seedText, post) {
    this.mem = new Uint8Array(N * ROWS);
    this.s8 = new Int8Array(this.mem.buffer);
    this.writ = new Uint8Array(N * ROWS);     // 1 where the device has written over the program
    this.post = post;
    this.tick = 0; this.gen = 0; this.lastCfg = -1e9; this.dirty = true;
    this.rewritten = 0;
    this.seed(seedText);
    this.heads = [];
    this.active = []; this.prevActive = []; this.released = [];
    this.n = 0; this.cap = 0; this.words = 0;
    this.bits = new Uint32Array(0); this.f0 = new Float32Array(0); this.f1 = new Float32Array(0);
    this.configure();
  }

  // The page's own program, a byte per character; whitespace is zero,
  // one zero between words.
  seed(src) {
    const m = this.mem;
    let i = 0, j = 0;
    while (i < m.length) {
      const c = src.charCodeAt(j++ % src.length);
      const b = c === 32 || c === 9 || c === 10 || c === 13 ? 0 : (c > 126 ? 63 : c);
      if (b === 0 && i > 0 && m[i - 1] === 0) continue;
      m[i++] = b;
    }
  }

  // Every run in memory: its start and length, and which run each byte is in.
  structure() {
    const m = this.mem, idx = new Int32Array(N * ROWS).fill(-1), starts = [], lens = [];
    for (let y = 0; y < ROWS; y++) {
      let st = -1;
      for (let x = 0; x <= N; x++) {
        const on = x < N && m[y * N + x] !== 0;
        if (on && st < 0) st = x;
        if (!on && st >= 0) {
          const k = starts.length;
          starts.push(y * N + st); lens.push(x - st);
          for (let q = st; q < x; q++) idx[y * N + q] = k;
          st = -1;
        }
      }
    }
    return { idx, starts: Int32Array.from(starts), lens: Float64Array.from(lens) };
  }

  // As Gates' Recorder.configure(): ticks so far go first, then the new runs.
  configure() {
    this.flush(this.rate || 30);
    this.cand = this.structure();
    this.gen++; this.lastCfg = this.tick; this.dirty = false;
    this.words = (this.cand.lens.length + 31) >>> 5;
    this.cap = 0; this.n = 0;
    this.active = []; this.prevActive = []; this.released = [];
    const nRuns = this.cand.lens.length;
    this.post({ type: "config", gen: this.gen, lengths: this.cand.lens, groups: [nRuns, Math.max(1, this.heads.length)], truth: null });
  }

  // Write heads, spaced by the golden ratio through their regions: 4 in 10
  // in SOUND, 3 in 10 in CLOCK, the rest in SYNTH.
  makeHeads(n, readers) {
    const nS = Math.round(n * 0.4), nC = Math.round(n * 0.3), nY = n - nS - nC, out = [];
    const place = (r0, r1, cnt, kind) => {
      for (let k = 0; k < cnt; k++) {
        const span = (r1 - r0) * N, pos = r0 * N + Math.floor(((k * 0.6180339887 + 0.37) % 1) * span);
        out.push({ r0, r1, pos, k, of: cnt, kind, was: this.mem[pos] !== 0, fire: 0 });
      }
    };
    place(0, 16, nS, "sound"); place(16, 24, nC, "clock"); place(24, 32, nY, "synth");
    this.heads = out; this.readers = readers;
    this.dirty = true;                     // the gate count changed
  }

  // SYNTH heads: one sounding run each, its length while it sounds, minus
  // it on the tick it stops.
  readSynth(k) {
    const a = this.prevActive, r = this.released, L = this.cand.lens;
    if (k < a.length) return L[a[k]];
    if (k - a.length < r.length) return -L[r[k - a.length]];
    return 0;
  }

  step(rate) {
    this.rate = rate;
    if (this.dirty && this.tick - this.lastCfg >= RECONFIG_S * rate) this.configure();
    if (!this.n) this.tick0 = this.tick;
    if (this.n >= this.cap) this.grow();
    const W = this.words, off = this.n * W, bits = this.bits, m = this.mem, s8 = this.s8, idx = this.cand.idx;
    for (let w = 0; w < W; w++) bits[off + w] = 0;
    let c0 = 0, c1 = 0;
    const seen = new Set();
    for (const h of this.heads) {
      const a = h.pos;
      const v = h.kind === "synth" ? this.readSynth(h.k) : this.readers[h.kind](h.k, h.of);
      // A reading of zero writes nothing. A loud one (|v| >= BRIDGE) may
      // write over a gap and join two runs; a SOUND head reading +-1 (near
      // silence) writes a zero and cuts the run there. Anything else writes into the run it is on.
      if (v !== 0) {
        const big = v >= BRIDGE || v <= -BRIDGE, cut = h.kind === "sound" && (v === 1 || v === -1);
        const b = cut ? 0 : v & 255;
        if ((m[a] !== 0 || big) && m[a] !== b) {
          this.rewritten++;
          if (m[a] !== 0 && b !== 0 && this.writ[a] && (s8[a] < 0) !== (v < 0)) c1++;   // a sign flip
          if ((m[a] === 0) !== (b === 0)) this.dirty = true;                             // runs join or split
          m[a] = b; this.writ[a] = 1;
        }
      }
      const on = m[a] !== 0;
      if (!on && h.was) { c0++; h.fire = 1; }        // leaving a run: a gate fires
      h.was = on;
      const i = on ? idx[a] : -1;
      if (i >= 0) { bits[off + (i >>> 5)] |= 1 << (i & 31); seen.add(i); }
      h.cur = i;
      let p = a + 1; if (p >= h.r1 * N) p = h.r0 * N; h.pos = p;
    }
    const now = [...seen];
    this.released = this.prevActive.filter(i => !seen.has(i));
    this.prevActive = now; this.active = now;
    const k = this.n++;
    this.f0[k] = c0; this.f1[k] = c1;
    this.tick++;
  }

  grow() {
    const cap = Math.max(256, this.cap * 2), W = this.words;
    const bits = new Uint32Array(cap * W), f0 = new Float32Array(cap), f1 = new Float32Array(cap);
    bits.set(this.bits.subarray(0, this.n * W)); f0.set(this.f0.subarray(0, this.n)); f1.set(this.f1.subarray(0, this.n));
    this.bits = bits; this.f0 = f0; this.f1 = f1; this.cap = cap;
  }

  // As Gates' Recorder.flush(): the ticks since the last flush, at `rate`.
  flush(rate) {
    if (!this.n) return;
    const n = this.n, W = this.words;
    this.post({ type: "ticks", gen: this.gen, n, tick0: this.tick0, words: W, rate,
                bits: this.bits.slice(0, n * W), f0: this.f0.slice(0, n), f1: this.f1.slice(0, n) });
    this.n = 0;
  }

  runAt(a) {
    if (!this.mem[a]) return null;
    const row = a - (a % N); let s = a, e = a;
    while (s > row && this.mem[s - 1]) s--;
    while (e < row + N - 1 && this.mem[e + 1]) e++;
    return [s, e - s + 1];
  }
}

// The Gates Default board's own sound (saves/Default.npz, its audio dials),
// laid over the synth's defaults the way Gates loads a save.
export const DEFAULT_BOARD_DIALS = {"master":0.12,"norm":0.35000000000000003,"softClip":true,"latencyMs":65,"holdUnderrun":true,"startTick":10,"fadeMs":490,"beltGain":0.9600000000000001,"beltMaxHz":2350,"beltMinLen":1,"beltCutoff":151,"lenGain1":1,"lenGain2":0.99,"lenGain3":1,"lenGain4":1,"lenGain5":1,"lenGain6":1,"lowCutHz":70,"pitchTilt":0.45,"beltShape":0.29000000000000004,"attackMs":3,"releaseMs":92,"sluggish":0,"beltTrack":0,"trackRef":30,"voiceLimit":616,"g0Gain":0,"g0Tone":480,"g0DecayMs":3.5999999999999996,"g1Gain":0,"g1Tone":490,"g1DecayMs":2.1999999999999997};
