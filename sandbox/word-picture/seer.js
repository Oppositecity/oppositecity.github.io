/* Finds what is in a picture, on this device: nothing is sent anywhere. The model is
   DETR ResNet-50 panoptic (Meta, Apache 2.0) through transformers.js: 87 MB, kept by the
   browser after the first time. The 44 MB copy names things as well but its outlines are
   broken (a car, a tree and a road all come out the same shape), so it is not used.
   It looks at the whole picture, then closer at each quarter. */
const URL_ = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1', NAME = 'Xenova/detr-resnet-50-panoptic'; let pipe = null, T = null;
const MERGED = {184: 'tree', 185: 'fence', 186: 'ceiling', 187: 'sky', 188: 'cabinet', 189: 'table', 190: 'floor', 191: 'pavement', 192: 'mountain', 193: 'grass', 194: 'dirt', 195: 'paper', 196: 'food', 197: 'building', 198: 'rock', 199: 'wall', 200: 'rug'};
const SAY = {'potted plant': 'plant', 'dining table': 'table', tv: 'television', 'cell phone': 'phone', 'wine glass': 'glass', 'sports ball': 'ball', 'teddy bear': 'bear', 'hair drier': 'dryer', 'parking meter': 'meter', 'fire hydrant': 'hydrant', couch: 'sofa', playingfield: 'field', 'door-stuff': 'door', 'mirror-stuff': 'mirror', leaves: 'leaf', clouds: 'cloud', stairs: 'stair', 'wall-brick': 'brick', 'floor-wood': 'wood', 'plant-other': 'plant'};
const plain = l => { const m = /^LABEL_(\d+)$/.exec(l); if (m) return MERGED[m[1]] || null; return SAY[l] || l.replace(/-(other|stuff|merged)/g, '').split('-')[0]; };
async function load(run) {
  if (!T) { T = await import(URL_); T.env.allowLocalModels = false; } const tell = p => { if (p.status === 'progress' && /onnx/.test(p.file || '')) postMessage({run, mb: p.loaded / 1e6}); };
  const start = device => T.pipeline('image-segmentation', NAME, {dtype: 'fp16', device, progress_callback: tell}); let gpu = false; try { const a = self.navigator && navigator.gpu && await navigator.gpu.requestAdapter(); gpu = !!(a && a.features.has('shader-f16')); } catch (e) {}
  if (gpu) try { pipe = await start('webgpu'); } catch (e) { pipe = null; } if (!pipe) pipe = await start('wasm'); const ip = pipe.processor.image_processor || pipe.processor; ip.size = {shortest_edge: 480, longest_edge: 800};
}
// every thing found: its name, how sure, and its own outline. A point outside every outline stays unnamed.
async function find(part, sure) {
  const o = await pipe.model(await pipe.processor([part])), L = o.logits.data, [, Q, C] = o.logits.dims, M = o.pred_masks.data, [, , h, w] = o.pred_masks.dims, names = pipe.model.config.id2label, out = [];
  for (let q = 0; q < Q; q++) { let m = -1e9, k = 0, s = 0; for (let c = 0; c < C; c++) { const v = L[q * C + c]; s += Math.exp(v); if (v > m) { m = v; k = c; } } const p = Math.exp(m) / s; if (k === C - 1 || p < sure || !names[k]) continue; const n = plain(names[k]); if (!n) continue; const at = q * h * w; let area = 0; for (let i = 0; i < h * w; i++) if (M[at + i] > 0) area++; if (area < 3) continue; out.push({n, p, thing: k <= 90, area: area / h / w, m: M.subarray(at, at + h * w)}); }
  return {h, w, out: out.sort((a, b) => a.thing - b.thing || b.area - a.area)}; }   // grounds first, then things, the smallest last and on top
onmessage = async e => {
  const {img, w, h, run} = e.data; try {
    if (!pipe) { await load(run); postMessage({run, ready: true}); }
    const full = new T.RawImage(new Uint8ClampedArray(img), w, h, 4).rgb(), map = new Uint8Array(w * h), names = [null], id = n => { let i = names.indexOf(n); if (i < 0) { if (names.length > 250) return 0; i = names.length; names.push(n); } return i; };
    const looks = [[0, 0, w, h]]; if (Math.min(w, h) > 200) { const a = Math.round(w * .58), b = Math.round(h * .58); for (const [x, y] of [[0, 0], [w - a, 0], [0, h - b], [w - a, h - b]]) looks.push([x, y, a, b]); }
    for (let k = 0; k < looks.length; k++) { const [x, y, a, b] = looks[k], part = k ? await full.clone().crop([x, y, x + a - 1, y + b - 1]) : full, f = await find(part, k ? .85 : .5);
      for (const t of f.out) { if (k && t.area > .3) continue; const i = id(t.n); if (!i) continue;                                  // up close, only the small things are trusted, and a ground only fills what is still unnamed
        for (let r = 0; r < b; r++) { const v = Math.max(0, Math.min(f.h - 1.001, (r + .5) / b * f.h - .5)), v0 = v | 0, fv = v - v0; for (let c = 0; c < a; c++) { const u = Math.max(0, Math.min(f.w - 1.001, (c + .5) / a * f.w - .5)), u0 = u | 0, fu = u - u0, j = v0 * f.w + u0; if ((t.m[j] * (1 - fu) + t.m[j + 1] * fu) * (1 - fv) + (t.m[j + f.w] * (1 - fu) + t.m[j + f.w + 1] * fu) * fv <= 0) continue; const o = (y + r) * w + x + c; if (!k || t.thing || !map[o]) map[o] = i; } } }
      postMessage({run, map: map.slice(), w, h, names: names.slice(), look: k + 1, of: looks.length}); }
  } catch (x) { postMessage({run, error: String(x && x.message || x)}); }
};
