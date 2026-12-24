// Runs shared/lm-worker.js outside a browser for scripts/lm-check.py.
// usage: node scripts/lm-node.js MODEL.safetensors N_HEAD JOB.json
// JOB: {runs: [{ids, from, fresh?}], k}. Prints one JSON line per run.
'use strict';
const fs = require('fs'), path = require('path');
const lm = require(path.join(__dirname, '..', 'shared', 'lm-worker.js'));
(async () => {
  const [model, nHead, jobFile] = process.argv.slice(2);
  const buf = fs.readFileSync(model);
  let off = 0;
  const stream = new ReadableStream({ pull(c) { if (off >= buf.length) { c.close(); return; } const n = Math.min(1 << 20, buf.length - off); c.enqueue(new Uint8Array(buf.buffer, buf.byteOffset + off, n).slice()); off += n; } });
  await lm.loadST(stream.getReader());
  lm.setup(+nHead);
  const job = JSON.parse(fs.readFileSync(jobFile, 'utf8'));
  if (job.text !== undefined) {
    const v = JSON.parse(fs.readFileSync(job.vocab, 'utf8')), m = fs.readFileSync(job.merges, 'utf8');
    lm.setupTokenizer(v, m);
    console.log(JSON.stringify({ ids: lm.encode(job.text) }));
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
