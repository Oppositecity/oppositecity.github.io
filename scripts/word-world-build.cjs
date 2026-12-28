/* Builds the data behind sandbox/word-world/: dictionary.js, world.js, places.js.
     npm i wordnet-db world-atlas topojson-client all-the-cities d3-celestial   (anywhere)
     NODE_PATH=that/node_modules node scripts/word-world-build.cjs
   Sources: WordNet 3.1 (Princeton), Natural Earth via world-atlas, GeoNames via
   all-the-cities, star positions and names via d3-celestial. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.join(root, 'sandbox/word-world');
const {MATTER} = require(path.join(out, 'matter.js')); const HAND = require('./word-world-words.cjs');
const dict = path.join(path.dirname(require.resolve('wordnet-db/package.json')), 'dict');
const KIND = {5: 'living', 6: 'built', 8: 'living', 13: 'stuff', 17: 'land', 18: 'living', 20: 'living', 27: 'stuff', 15: 'land'};
const syn = {}, idx = {};
for (const [f, p] of [['noun', 'n'], ['verb', 'v'], ['adj', 'a'], ['adv', 'r']]) {
  for (const l of fs.readFileSync(path.join(dict, 'data.' + f), 'latin1').split('\n')) { if (!/^\d{8} /.test(l)) continue; const [h, g] = l.split(' | '), t = h.split(' '), n = parseInt(t[3], 16), ws = []; let i = 4; for (let k = 0; k < n; k++, i += 2) ws.push(t[i].replace(/\(.*\)$/, '')); const np = +t[i++], pt = []; for (let k = 0; k < np; k++, i += 4) pt.push([t[i], t[i + 1], t[i + 2]]); syn[p + t[0]] = {ws, pt, g: g || '', lex: +t[1]}; }
  for (const l of fs.readFileSync(path.join(dict, 'index.' + f), 'latin1').split('\n')) { if (!/^[a-z]+ /.test(l)) continue; const t = l.trim().split(/ +/), np = +t[3], ns = +t[2], tag = +t[4 + np + 1], w = t[0].toUpperCase(); (idx[w] = idx[w] || []).push([p, tag, t.slice(4 + np + 2)]); }
}
const exc = {}; // irregular forms, a short list that matters in definitions
for (const s of 'men:man women:woman children:child people:person feet:foot teeth:tooth mice:mouse geese:goose leaves:leaf lives:life knives:knife wives:wife wolves:wolf halves:half shelves:shelf was:be were:be been:be being:be am:be are:be is:be has:have had:have having:have does:do did:do done:do goes:go went:go gone:go made:make took:take taken:take gave:give given:give came:come saw:see seen:see knew:know known:know thought:think said:say told:tell found:find left:leave felt:feel kept:keep held:hold brought:bring built:build bought:buy caught:catch taught:teach sold:sell sent:send spent:spend lost:lose met:meet paid:pay ran:run sat:sit stood:stand understood:understand won:win wore:wear worn:wear wrote:write written:write broke:break broken:break chose:choose chosen:choose drew:draw drawn:draw drove:drive driven:drive ate:eat eaten:eat fell:fall fallen:fall flew:fly flown:fly forgot:forget forgotten:forget froze:freeze frozen:freeze grew:grow grown:grow hid:hide hidden:hide rode:ride ridden:ride rose:rise risen:rise spoke:speak spoken:speak stole:steal stolen:steal swam:swim threw:throw thrown:throw woke:wake bound:bind wound:wind worse:bad worst:bad better:good best:good less:little least:little more:much most:much larger:large largest:large smaller:small laid:lay lain:lie led:lead bent:bend dealt:deal fed:feed fought:fight hung:hang heard:hear hurt:hurt lit:light meant:mean shot:shoot slept:sleep struck:strike swept:sweep sung:sing sunk:sink spun:spin sewn:sew sown:sow cut:cut'.split(' ')) { const [a, b] = s.toUpperCase().split(':'); exc[a] = b; }
const out1 = {}, forms = {};
const has = w => MATTER[w] || HAND[w] || idx[w];
function base(w) { if (MATTER[w] || HAND[w]) return w; if (exc[w] && has(exc[w])) return exc[w]; if (idx[w]) return w; const t = []; if (/IES$/.test(w)) t.push(w.slice(0, -3) + 'Y'); if (/ES$/.test(w)) t.push(w.slice(0, -2)); if (/S$/.test(w)) t.push(w.slice(0, -1)); if (/IED$/.test(w)) t.push(w.slice(0, -3) + 'Y'); if (/ED$/.test(w)) t.push(w.slice(0, -1), w.slice(0, -2), w.slice(0, -3)); if (/ING$/.test(w)) t.push(w.slice(0, -3) + 'E', w.slice(0, -3), w.slice(0, -4)); if (/ER$/.test(w)) t.push(w.slice(0, -1), w.slice(0, -2), w.slice(0, -3)); if (/EST$/.test(w)) t.push(w.slice(0, -2), w.slice(0, -3)); if (/LY$/.test(w)) t.push(w.slice(0, -2)); for (const x of t) if (x.length > 1 && has(x)) return x; return null; }
const drop = {}, slur = /offensive (term|name|word)|\bslur\b|derogat|disparag|obscene/i;
function entry(w) {
  const best = idx[w].slice().sort((a, b) => b[1] - a[1] || 'nvar'.indexOf(a[0]) - 'nvar'.indexOf(b[0]))[0];
  const s = syn[best[0] + best[2][0]]; if (!s || slur.test(s.g)) return null;
  const kind = best[0] === 'n' ? KIND[s.lex] || 'idea' : 'idea', parts = [];
  if (best[0] === 'n' && kind !== 'idea') for (const [r, o] of s.pt) if (r === '%p' || r === '%s') { const m = syn['n' + o]; const x = m && m.ws.map(q => q.toUpperCase()).find(q => /^[A-Z]{2,13}$/.test(q) && q !== w); if (x && !parts.includes(x)) parts.push(x); }
  if (parts.length >= 2) return [kind, 1, parts.slice(0, 9)];
  let g = s.g.replace(/\([^)]*\)/g, ' ').split(/;|"| -- /)[0].replace(/['’]s\b/g, '').toUpperCase().split(/[^A-Z]+/).filter(x => x && (x.length > 1 || x === 'A')).slice(0, 13); while (g.length > 2 && /^(A|AN|THE|OF|AND|OR|WITH|TO|IN|FOR|BY|THAT|USUALLY|TWO|FROM|AS|IS|ARE|WHICH|ON|AT)$/.test(g[g.length - 1])) g.pop(); return [kind, 0, g];
}
const common = fs.readFileSync(path.join(root, 'shared/words/common.js'), 'utf8'); const seeds = new Set();
for (const m of common.matchAll(/\b([a-z]{2,13})\b/g)) { const w = m[1].toUpperCase(); if (idx[w]) seeds.add(w); }
for (const k in MATTER) for (const t of MATTER[k].split('|')[1].trim().toUpperCase().split(/\s+/)) seeds.add((t.split(':')[1] || t).split('*')[0]);
for (const k in HAND) for (const t of HAND[k].split('|')[1].trim().toUpperCase().split(/\s+/)) seeds.add(t);
for (const w of require('./word-world-things.cjs')) seeds.add(w);
const q = [...seeds], done = new Set(), bad = new Set(); 
while (q.length) { const raw = q.pop(); if (done.has(raw)) continue; done.add(raw); const w = base(raw); if (!w) { drop[raw] = (drop[raw] || 0) + 1; continue; } if (w !== raw) { forms[raw] = w; if (!done.has(w)) q.push(w); continue; } if (MATTER[w] || HAND[w]) continue; const e = entry(w); if (!e) { bad.add(w); continue; } out1[w] = e; q.push(...e[2]); }
const ok = t => { const w = MATTER[t] || HAND[t] || out1[t] ? t : forms[t]; return w && (MATTER[w] || HAND[w] || out1[w]); };
let again = true; const lostc = {}; while (again) { again = false; for (const w in out1) { const k = out1[w][2].filter(t => { const o = ok(t); if (!o) lostc[t] = (lostc[t] || 0) + 1; return o; }); if (k.length < out1[w][2].length) { out1[w][2] = k; if (!k.length) { delete out1[w]; again = true; } } } }
for (const f in forms) if (!ok(f)) delete forms[f];
for (const k in HAND) { const l = HAND[k].split('|'); out1[k] = [l[0].trim(), l[0].trim() === 'idea' ? 0 : 1, l[1].trim().toUpperCase().split(/\s+/)]; }
// how many steps each word is from WORLD, so that a fall can find its way home
const list = w => MATTER[w] ? MATTER[w].split('|')[1].trim().toUpperCase().split(/\s+/).map(t => (t.split(':')[1] || t).split('*')[0]) : out1[w][2]; const res = t => MATTER[t] || out1[t] ? t : forms[t];
const back = {}; const miss = new Set(); for (const w of [...Object.keys(MATTER), ...Object.keys(out1)]) for (const t of list(w)) { const r = res(t); if (!r) { miss.add(t + ' in ' + w); continue; } (back[r] = back[r] || []).push(w); }
const dist = {WORLD: 0}, bq = ['WORLD']; for (let i = 0; i < bq.length; i++) for (const y of back[bq[i]] || []) if (!(y in dist)) { dist[y] = dist[bq[i]] + 1; bq.push(y); }
const all = new Set([...Object.keys(MATTER), ...Object.keys(out1)]); const lostw = [...all].filter(w => !(w in dist));
const K = {place: 'p', built: 'b', living: 'l', stuff: 's', land: 'g', idea: 'i', sky: 'k'};
const lines = Object.keys(out1).filter(w => !MATTER[w]).sort().map(w => w + ' ' + K[out1[w][0]] + out1[w][1] + Math.min(35, w in dist ? dist[w] : 35).toString(36) + ' ' + out1[w][2].join(' '));
fs.writeFileSync(path.join(out, 'dictionary.js'), `/* Definitions and parts for ${lines.length} words, from WordNet 3.1, Copyright Princeton University
   (https://wordnet.princeton.edu/license-and-commercial-use). Built by scripts/word-world-build.cjs; do not edit:
   a line in matter.js wins over a line here. WORD, kind, 1 if parts or 0 if a definition, steps to WORLD. */
window.DICTIONARY=${JSON.stringify(lines.join('\n').toLowerCase())};
window.FORMS=${JSON.stringify(Object.entries(forms).map(([a, b]) => a + ' ' + b).join('\n').toLowerCase())};
window.HOMEWARD=${JSON.stringify(Object.keys(MATTER).map(w => w + ' ' + (dist[w] ?? 35)).join('\n').toLowerCase())};\n`);
console.log('dictionary', lines.length, 'forms', Object.keys(forms).length, 'with parts', lines.filter(l => l.split(' ')[1][1] === '1').length, 'farthest', Math.max(...Object.values(dist)), 'cannot reach WORLD', lostw.length, lostw.slice(0, 12).join(' '));
console.log('missing from hand lists:', [...miss].slice(0, 60).join(', ') || 'none'); console.log('words dropped from definitions:', Object.entries(lostc).sort((a, b) => b[1] - a[1]).slice(0, 70).map(x => x.join(':')).join(' '));

/* the world */
const topo = require('topojson-client'), atlas = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json')));
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ı/g, 'i').toUpperCase().replace(/&/g, ' AND ').replace(/[^A-Z]+/g, ' ').trim();
const FULL = {'W SAHARA': 'WESTERN SAHARA', 'DEM REP CONGO': 'CONGO', 'DOMINICAN REP': 'DOMINICAN REPUBLIC', 'FALKLAND IS': 'FALKLAND ISLANDS', 'FR S ANTARCTIC LANDS': 'KERGUELEN', 'CENTRAL AFRICAN REP': 'CENTRAL AFRICA', 'EQ GUINEA': 'EQUATORIAL GUINEA', 'BOSNIA AND HERZ': 'BOSNIA', 'S SUDAN': 'SOUTH SUDAN', 'SOLOMON IS': 'SOLOMON ISLANDS', 'N CYPRUS': 'CYPRUS', 'UNITED STATES OF AMERICA': 'AMERICA'};
const fs50 = topo.feature(atlas, atlas.objects.countries).features.map(f => ({n: FULL[plain(f.properties.name)] || plain(f.properties.name), polys: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)}));
const names = [...new Set(fs50.map(f => f.n))], GW = 720, GH = 360, grid = new Uint8Array(GW * GH);
for (const f of fs50) { const id = names.indexOf(f.n) + 1; for (const poly of f.polys) { let a = 90, b = -90; for (const [, y] of poly[0]) { a = Math.min(a, y); b = Math.max(b, y); } for (let r = Math.max(0, Math.floor((90 - b) * 2)); r <= Math.min(GH - 1, Math.ceil((90 - a) * 2)); r++) { const y = 90 - (r + .5) / 2, xs = []; for (const ring of poly) for (let i = 1; i < ring.length; i++) { const [x1, y1] = ring[i - 1], [x2, y2] = ring[i]; if ((y1 > y) !== (y2 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); } xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.ceil((xs[i] + 180) * 2 - .5)); c <= Math.min(GW - 1, Math.floor((xs[i + 1] + 180) * 2 - .5)); c++) grid[r * GW + c] = id; } } }
let rle = []; for (let i = 0; i < grid.length;) { let j = i; while (j < grid.length && grid[j] === grid[i] && j - i < 5000) j++; rle.push(grid[i] + (j - i > 1 ? '*' + (j - i) : '')); i = j; }
const stars = require('d3-celestial/data/stars.6.json').features, sn = require('d3-celestial/data/starnames.json'), con = require('d3-celestial/data/constellations.json').features;
const S = stars.map(f => [plain((sn[f.id] || {}).name || ''), f.geometry.coordinates, f.properties.mag]).filter(s => s[0] && s[0].length < 14 && s[2] < 5).sort((a, b) => a[2] - b[2]).map(s => s[0] + ',' + s[1].map(x => x.toFixed(2)).join(',') + ',' + s[2]);
const faint = stars.filter(f => f.properties.mag < 4.3).map(f => f.geometry.coordinates.map(x => x.toFixed(1)).join(',') + ',' + f.properties.mag);
const cons = con.map(f => plain(f.properties.name) + ',' + f.geometry.coordinates.map(x => (+x).toFixed(1)).join(',')).filter(x => !/^,/.test(x));
const cities = require('all-the-cities'), big = cities.filter(c => c.population >= 15000).sort((a, b) => b.population - a.population); const row = c => plain(c.name) + ',' + c.country + ',' + c.loc.coordinates[1].toFixed(3) + ',' + c.loc.coordinates[0].toFixed(3);
fs.writeFileSync(path.join(out, 'world.js'), `/* Countries on a half-degree grid (Natural Earth), the brightest stars and the constellations
   (d3-celestial), the 400 largest cities (GeoNames, CC BY 4.0). Built by scripts/word-world-build.cjs; do not edit. */
window.WORLD=${JSON.stringify({names, grid: rle.join(' '), stars: S.join(';'), faint: faint.join(';'), cons: cons.join(';'), cities: big.slice(0, 400).map(row).join(';')})};\n`);
fs.writeFileSync(path.join(out, 'places.js'), `/* ${big.length} towns and cities of 15,000 people or more, largest first (GeoNames, CC BY 4.0). Built by scripts/word-world-build.cjs. */\nwindow.PLACES=${JSON.stringify(big.filter(c => plain(c.name)).map(row).join(';'))};\n`);
console.log('stars', S.length, 'faint', faint.length, 'constellations', cons.length, S.slice(0, 5).join(' | '), 'places', big.length, big.slice(0, 3).map(row).join(' | '));
for (const f of ['matter.js', 'dictionary.js', 'world.js', 'places.js']) console.log(f, fs.statSync(path.join(out, f)).size, require('zlib').gzipSync(fs.readFileSync(path.join(out, f))).length);
