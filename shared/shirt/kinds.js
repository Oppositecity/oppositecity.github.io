// Prints for the "on a shirt" button: word stacks from the word atlas, motif
// lines from the stories index, and sunsets from SOMESETS. The page draws its
// preview with these functions and the shirt maker (maker/ in the private shop
// repo, copied there by maker/sync.mjs) draws the real print with the same
// ones, so the two cannot disagree. Courier Prime advances 0.6em per letter,
// which is what lets the lines be measured without a canvas.
const OCK = (() => {
  const ADV = 0.6, FACE = 'font-family="Courier Prime, Courier New, monospace"';
  const x = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wrap = (text, size, maxw) => {
    const room = Math.max(1, Math.floor(maxw / (size * ADV))), out = [];
    let l = "";
    for (const w of String(text).split(/\s+/).filter(Boolean)) {
      const t = l ? l + " " + w : w;
      if (t.length <= room) l = t; else { if (l) out.push(l); l = w; }
    }
    return l ? out.concat(l) : out;
  };
  const pack = (w, h, body) => ({ w, h, body,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>` });

  // A stack of words, the gap after each word set by how far apart the two
  // words sit in the word atlas (same rule as the Merch yard's word distance).
  function stack(words, hops, ink) {
    const W = 3600;
    let size = Math.floor(Math.min(2900 / (ADV * Math.max(...words.map(w => w.length))), 460));
    let gaps = hops.map(h => size * (0.08 + 0.2 * (h - 1)));
    let total = size * words.length + gaps.reduce((a, b) => a + b, 0);
    if (total > 2800) { const k = 2800 / total; size = Math.floor(size * k); gaps = gaps.map(g => g * k); total = 2800; }
    const pad = Math.round(size * 0.3), H = Math.round(total + 2 * pad);
    let y = pad + size / 2, t = "";
    words.forEach((w, i) => {
      t += `<text x="${W / 2}" y="${y.toFixed(1)}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${x(w)}</text>`;
      if (i < gaps.length) y += size + gaps[i];
    });
    return pack(W, H, `<g fill="${ink}" ${FACE}>${t}</g>`);
  }

  // One motif with the line of broader motifs it descends from (as the Merch
  // yard's motif shirts). m = {code, text, anc: [[code, text], ...], foot}.
  function motif(m, ink) {
    const W = 4500, X = 200, q = s => String(s).replace(/[\u201c\u201d\u201e]/g, '"');
    const maxc = Math.max(0, ...m.anc.map(a => a[0].length));
    const A = [];
    m.anc.forEach((a, n) => {
      const ind = X + n * 110, left = ind + (maxc + 2) * 120 * ADV;
      wrap(q(a[1]), 120, W - left - X).forEach((l, i) => A.push([ind, i ? "" : a[0], l, left]));
    });
    const lines = wrap(q(m.text), 200, W - 2 * X), foot = m.foot ? wrap(q(m.foot), 130, W - 2 * X) : [];
    const H = 120 + A.length * 165 + (A.length ? 120 : 0) + 560 + 80 + lines.length * 250 + (foot.length ? 150 + foot.length * 170 : 0) + 120;
    let y = 240, t = "";
    for (const [ind, code, l, left] of A) {
      if (code) t += `<text x="${ind}" y="${y}" font-size="120" font-weight="700">${x(code)}</text>`;
      t += `<text x="${left}" y="${y}" font-size="120">${x(l)}</text>`; y += 165;
    }
    y += (A.length ? 120 : 0) + 400;
    t += `<text x="${X}" y="${y}" font-size="520" font-weight="700">${x(m.code)}</text>`; y += 330;
    for (const l of lines) { t += `<text x="${X}" y="${y}" font-size="200">${x(l)}</text>`; y += 250; }
    y += 150 - 250 + 170;
    for (const l of foot) { t += `<text x="${X}" y="${y}" font-size="130">${x(l)}</text>`; y += 170; }
    return pack(W, H, `<g fill="${ink}" ${FACE}>${t}</g>`);
  }

  // A SOMESETS sunset: sky, sun, water and sand, as merch/_scripts/somesets.py.
  function someset(p) {
    const W = 3600, H = 4320, sky = Math.round(H * 0.6), wat = Math.round(H * 0.8), r = Math.min(sky * 2 / 3, W * 0.92) / 2;
    return pack(W, H,
      `<rect width="${W}" height="${sky}" fill="${p.sky}"/><rect y="${sky}" width="${W}" height="${wat - sky}" fill="${p.water}"/>` +
      `<rect y="${wat}" width="${W}" height="${H - wat}" fill="${p.sand}"/><circle cx="${W / 2}" cy="${sky - r}" r="${r}" fill="${p.sun}"/>`);
  }
  return { stack, motif, someset, wrap };
})();
