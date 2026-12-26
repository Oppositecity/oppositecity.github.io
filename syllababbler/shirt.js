// The print that goes on a shirt: the coined word across the full width,
// then what its parts add up to, then the parts. One function draws it for
// the page's preview and for the real print file (the shirt maker in the shop
// repo carries a copy, made by its maker/sync.mjs), so they cannot disagree.
const SHIRT_W = 4500;

function shirtSVG(word, parts, ink) {
  const x = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const first = m => m.split(",")[0].trim();
  const M = 150, SMALL = 150, ADV = 0.6;          // Courier Prime advances 0.6em
  const w = word.toLowerCase();
  const size = Math.min(790, (SHIRT_W - 2 * M) / (w.length * ADV));
  const FACE = `font-family="Courier Prime, Courier New, monospace"`;

  const sense = [];                                // wrap the sense line to the print's width
  const room = Math.floor((SHIRT_W - 2 * M) / (SMALL * ADV)) - 4;
  for (const g of parts.map(p => first(p.m))) {
    const last = sense[sense.length - 1];
    if (last && (last + " · " + g).length <= room) sense[sense.length - 1] = last + " · " + g;
    else sense.push(g);
  }
  const col = M + (Math.max(...parts.map(p => p.s.length)) + 2) * SMALL * ADV;

  let y = Math.round(M / 2 + size * 0.72);
  let t = `<text x="${M}" y="${y}" font-size="${size.toFixed(2)}" font-weight="700">${x(w)}</text>`;
  y += Math.round(size * 0.2) + 210;
  sense.forEach((s, i) => {
    if (!i) t += `<text x="${M}" y="${y}" font-size="${SMALL}" font-style="italic">n.</text>`;
    t += `<text x="${M + 4 * SMALL * ADV}" y="${y}" font-size="${SMALL}" font-style="italic">${x(s)}</text>`;
    y += 200;
  });
  y += 110;
  for (const p of parts) {
    t += `<text x="${M}" y="${y}" font-size="${SMALL}" font-weight="700">${x(p.s)}</text>` +
         `<text x="${col}" y="${y}" font-size="${SMALL}">${x(p.m)}</text>`;
    y += 200;
  }
  const h = y - 200 + 110;
  return { w: SHIRT_W, h, body: `<g fill="${ink}" ${FACE}>${t}</g>`,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${SHIRT_W}" height="${h}" viewBox="0 0 ${SHIRT_W} ${h}"><g fill="${ink}" ${FACE}>${t}</g></svg>` };
}
