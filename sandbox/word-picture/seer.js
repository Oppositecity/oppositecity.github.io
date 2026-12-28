/* Finds what is in a picture, on this device: nothing is sent anywhere. The model is
   DETR ResNet-50 panoptic (Meta, Apache 2.0) through transformers.js: 44 MB, kept by the
   browser after the first time. It looks at the whole picture, then closer at each quarter. */
const URL_ = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1'; let pipe = null, T = null;
const MERGED = {184: 'tree', 185: 'fence', 186: 'ceiling', 187: 'sky', 188: 'cabinet', 189: 'table', 190: 'floor', 191: 'pavement', 192: 'mountain', 193: 'grass', 194: 'dirt', 195: 'paper', 196: 'food', 197: 'building', 198: 'rock', 199: 'wall', 200: 'rug'};
const SAY = {motorcycle: 'motorcycle', 'traffic light': 'traffic light', 'potted plant': 'plant', 'dining table': 'table', tv: 'television', 'cell phone': 'phone', 'wine glass': 'glass', 'sports ball': 'ball', 'teddy bear': 'bear', 'hair drier': 'dryer', 'parking meter': 'meter', 'fire hydrant': 'hydrant', couch: 'sofa', playingfield: 'field', 'door-stuff': 'door', 'mirror-stuff': 'mirror', leaves: 'leaf', clouds: 'cloud', stairs: 'stair', 'wall-brick': 'brick', 'floor-wood': 'wood', 'plant-other': 'plant'};
const plain = l => { const m = /^LABEL_(\d+)$/.exec(l); if (m) return MERGED[m[1]] || null; return SAY[l] || l.replace(/-(other|stuff|merged)/g, '').split('-')[0]; };
onmessage = async e => {
  const {img, w, h, run} = e.data; try {
    if (!pipe) { T = await import(URL_); T.env.allowLocalModels = false; const got = {}; pipe = await T.pipeline('image-segmentation', 'Xenova/detr-resnet-50-panoptic', {dtype: 'q8', progress_callback: p => { if (p.status === 'progress' && /onnx/.test(p.file || '')) { got[p.file] = p.loaded; postMessage({run, mb: Object.values(got).reduce((a, b) => a + b, 0) / 1e6}); } }}); const ip = pipe.processor.image_processor || pipe.processor; ip.size = {shortest_edge: 480, longest_edge: 800}; postMessage({run, ready: true}); }
    const full = new T.RawImage(new Uint8ClampedArray(img), w, h, 4).rgb(), map = new Uint8Array(w * h), names = [null], score = [0], id = n => { let i = names.indexOf(n); if (i < 0) { i = names.length; if (i > 250) return 0; names.push(n); } return i; };
    const looks = [[0, 0, w, h]]; if (min_(w, h) > 200) { const a = Math.round(w * .58), b = Math.round(h * .58); for (const [x, y] of [[0, 0], [w - a, 0], [0, h - b], [w - a, h - b]]) looks.push([x, y, a, b]); }
    for (let k = 0; k < looks.length; k++) { const [x, y, a, b] = looks[k], part = k ? await full.clone().crop([x, y, x + a - 1, y + b - 1]) : full, W = part.width, H = part.height, found = await pipe(part, {threshold: k ? .88 : .8});
      for (const f of found.sort((p, q) => q.mask.data.reduce((s, v) => s + (v > 0), 0) - p.mask.data.reduce((s, v) => s + (v > 0), 0))) { const n = f.label && plain(f.label); if (!n) continue; const i = id(n), m = f.mask.data; let area = 0; for (let j = 0; j < m.length; j++) if (m[j]) area++; if (k && area > W * H * .3) continue;                                  // up close, only trust the small things
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (m[r * W + c]) { const o = (y + r) * w + x + c; if (!k || !map[o] || i !== map[o]) map[o] = i; } }
      postMessage({run, map: map.slice(), w, h, names: names.slice(), look: k + 1, of: looks.length}); }
  } catch (x) { postMessage({run, error: String(x && x.message || x)}); }
};
const min_ = Math.min;
