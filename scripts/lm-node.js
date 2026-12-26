// Runs shared/lm-worker.js outside a browser for scripts/lm-check.py.
// usage: node scripts/lm-node.js MODEL.safetensors N_HEAD JOB.json
// JOB: {runs: [{ids, from, fresh?}], k}. Prints one JSON line per run.
'use strict';
const fs = require('fs'), path = require('path');
const lm = require(path.join(__dirname, '..', 'shared', 'lm-worker.js'));
(async () => {
  const [model, nHead, jobFile] = process.argv.slice(2);
  // read in pieces: GPT-2 large is past the 2 GB a single read can return
  const fd = fs.openSync(model, 'r'), size = fs.fstatSync(fd).size;
  let off = 0;
  const stream = new ReadableStream({ pull(c) { if (off >= size) { fs.closeSync(fd); c.close(); return; } const n = Math.min(1 << 22, size - off), b = new Uint8Array(n); fs.readSync(fd, b, 0, n, off); c.enqueue(b); off += n; } });
  await lm.loadST(stream.getReader());
  lm.setup(+nHead);
  const job = JSON.parse(fs.readFileSync(jobFile, 'utf8'));
  if (job.text !== undefined) {
    const v = JSON.parse(fs.readFileSync(job.vocab, 'utf8')), m = fs.readFileSync(job.merges, 'utf8');
    lm.setupTokenizer(v, m);
    console.log(JSON.stringify({ ids: lm.encode(job.text) }));
  }
  // the logit lens: a prompt, then tokens one at a time, as pentimento runs it
  if (job.lens) {
    lm.reset();
    const ids = job.lens, k = job.k || 20, out = [];
    const rows = (st) => { const V = lm.cfg.V, S = lm.cfg.L + 1, r = [];
      for (let s = 0; s < S; s++) { const row = st.probs.subarray(s * V, (s + 1) * V), idx = Array.from(row.keys()).sort((a, b) => row[b] - row[a] || a - b).slice(0, k);
        r.push({ top: idx, ps: idx.map(i => row[i]) }); } return r; };
    out.push(rows(lm.step(ids.slice(0, job.prompt))));
    for (const t of ids.slice(job.prompt)) out.push(rows(lm.step([t])));
    console.log(JSON.stringify({ lens: out, L: lm.cfg.L }));
  }
  for (const r of job.runs || []) {
    if (r.fresh) lm.reset();
    const t0 = Date.now();
    const out = lm.fieldsFor(r.ids, r.from || 0, r.chunk || 5);
    console.log(JSON.stringify({ reused: lm.lastReuse, ms: Date.now() - t0, fields: out.map(f => ({
      at: f.at, top: Array.from(f.top.slice(0, job.k || 20)), ps: Array.from(f.ps.slice(0, job.k || 20)),
      entropy: f.entropy, taken: f.taken, takenRank: f.takenRank, takenP: f.takenP, drawnP: f.drawnP })) }));
  }
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
