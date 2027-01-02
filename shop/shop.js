// opposite.city/shop — the live product list (items.json), laid out like the Merch yard.
// Products are grouped into designs by the title before " — "; a design opens over the grid,
// where you pick the object, colour and size and go to that product's page to buy it.
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dollars = c => '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0');
const BLUEPRINT = {6: 'Tee', 282: 'Poster', 553: 'Tote'};
const ORDER = ['Tee', 'Tote', 'Poster'];
// Each object gets one shelf, pinned right after "all", so shirts are one tap away.
const OBJECT_SHELVES = ['shirts', 'hoodies', 'tanks', 'shorts', 'leggings', 'totes', 'mugs', 'journals', 'posters', 'stickers'];
const OLD_SHELF = {tees: 'shirts'};
const objectShelf = k => ({tee: 'shirts', 'racerback tank': 'tanks', 'gym tank': 'tanks', 'spandex shorts': 'shorts', 'booty shorts': 'shorts', leggings: 'leggings'})[k] || (k.endsWith('s') ? k : k + 's');
const CLOTHING = ['XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
const HIDE_TAGS = ['opposite city', 'merch yard'];
const STEP = 60; // designs on a page
const SHELF_PEEK = 16; // design shelves shown before "every shelf" is on
const SORTS = ['newest first', 'a to z', 'lowest price first'], SHELF_SORTS = ['most designs first', 'a to z'];
let orgOpen = true;
let D = [], STORES = {}, shelf = 'all', query = '', list = [], page = 0, sort = 0, shelfSort = 0, allShelves = false, cur = -1, ki = 0, ci = 0, pi = 0;

function familyOf(base, desc, tags) {
  const t = tags.find(x => x.startsWith('family:'));
  if (t) return t.slice(7).trim();
  let m = base.match(/^([A-Za-z]+): /);
  if (m) return m[1].toLowerCase();
  if (base.includes(' → ')) return 'path';
  const d = (desc || '').toLowerCase();
  if (d.includes('syllable engine') || d.includes('syllababbler')) return 'coined words';
  if (d.includes('motif index')) return 'folk motifs';
  if (d.includes('as a field')) return 'fields';
  if (d.includes('football')) return 'football';
  return 'memes';
}
function group(items) {
  const out = [], idx = {};
  for (const it of items) {
    if (it.gone) continue;
    let base = it.title, kind;
    const k = it.title.lastIndexOf(' — ');
    if (k > 0) { base = it.title.slice(0, k).trim(); kind = it.title.slice(k + 3).trim(); }
    else kind = BLUEPRINT[it.blueprint_id] || 'Item';
    const key = it.store + '|' + base;
    if (!(key in idx)) {
      idx[key] = out.length;
      out.push({store: it.store, title: base, desc: it.description, tags: [], products: []});
    }
    const d = out[idx[key]];
    d.products.push(Object.assign({}, it, {kind}));
    for (const t of it.tags || []) if (!HIDE_TAGS.includes(t) && !t.startsWith('family:') && !d.tags.includes(t)) d.tags.push(t);
  }
  for (const d of out) {
    d.products.sort((a, b) => (ORDER.indexOf(a.kind) + 9) % 9 - (ORDER.indexOf(b.kind) + 9) % 9);
    d.family = familyOf(d.title, d.desc, d.products[0].tags || []);
    d.low = Math.min(...d.products.flatMap(p => p.colors.flatMap(c => c.sizes.map(z => z.cents))));
    d.kinds = d.products.map(p => p.kind.toLowerCase());
    d.hay = [d.title, d.desc, d.family, d.store, ...d.tags, ...d.kinds, ...d.products.flatMap(p => p.colors.map(c => c.name))].join(' ').toLowerCase();
  }
  return out;
}
const firstImage = p => (p.colors.find(c => c.images.length) || {images: ['']}).images[0];
const open = s => !!(STORES[s] && STORES[s].open);

function shelves() {
  const c = {};
  const add = k => c[k] = (c[k] || 0) + 1;
  D.forEach(d => new Set([...d.tags, d.family, ...d.kinds.map(objectShelf)]).forEach(add));
  const sets = [...new Set(D.flatMap(d => d.tags))];
  const objs = [...new Set([...OBJECT_SHELVES, ...D.flatMap(d => d.kinds.map(objectShelf))])];
  const kinds = objs.filter(k => c[k]);
  const fams = [...new Set(D.map(d => d.family))].filter(f => !sets.includes(f)).sort((a, b) => c[b] - c[a] || a.localeCompare(b));
  let names = [...sets.filter(f => !kinds.includes(f)), ...fams.filter(f => !kinds.includes(f))].sort(shelfSort ? (a, b) => a.localeCompare(b) : (a, b) => c[b] - c[a] || a.localeCompare(b));
  // The open shelf comes first, so it is never out of sight.
  if (!allShelves && shelf !== 'all' && names.includes(shelf)) names = [shelf, ...names.filter(k => k !== shelf)];
  const items = [['all', D.length], ...kinds.map(k => [k, c[k]]), ...(allShelves ? names : names.slice(0, SHELF_PEEK)).map(k => [k, c[k]])];
  $('shelf-sort').textContent = 'shelves: ' + SHELF_SORTS[shelfSort];
  $('shelf-all').textContent = `every shelf, ${names.length + kinds.length}`; $('shelf-all').setAttribute('aria-pressed', allShelves);
  $('sort').textContent = 'designs: ' + SORTS[sort];
  $('shelves').innerHTML = items.map(([k, n]) => `<button type="button" data-shelf="${esc(k)}" aria-pressed="${k === shelf}">${esc(k)} ${n}</button>`).join('');
}
function inShelf(d) {
  if (shelf === 'all') return true;
  return d.tags.includes(shelf) || d.family === shelf || d.kinds.some(k => objectShelf(k) === shelf);
}
function buildList() {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  list = D.map((d, i) => i).filter(i => inShelf(D[i]) && words.every(w => D[i].hay.includes(w)));
  if (sort === 1) list.sort((a, b) => D[a].title.localeCompare(D[b].title));
  if (sort === 2) list.sort((a, b) => D[a].low - D[b].low || a - b);
}
function tile(i) {
  const d = D[i], p = d.products[0];
  return `<a class="tile" href="/shop/${esc(p.slug)}/" data-i="${i}"><div class="pic"><img src="${esc(firstImage(p))}" alt="${esc(d.title)}" loading="lazy"></div>` +
    `<div class="nm">${esc(d.title)}<br>${esc(d.kinds.join(' · '))}<br><span class="st">from ${dollars(d.low)}</span></div></a>`;
}
function grow() {
  const n = Math.max(1, Math.ceil(list.length / STEP));
  $('grid').innerHTML = list.slice(page * STEP, (page + 1) * STEP).map(tile).join('');
  $('pages').hidden = n < 2; $('page-at').textContent = `page ${page + 1} of ${n}`;
  $('page-prev').style.visibility = page ? '' : 'hidden'; $('page-next').style.visibility = page < n - 1 ? '' : 'hidden';
}
// Controls the shop's pages do not carry in their HTML, so 5,000 product pages need no rewrite.
function controls() {
  const row = (id, ids) => { const d = document.createElement('div'); d.id = id; d.className = 'row'; d.style.margin = '0 0 10px'; d.append(...ids.map(k => { const b = document.createElement('button'); b.type = 'button'; b.id = k; return b; })); return d; };
  // Search, shelves and order fold into one block behind one toggle, so a phone sees no sideways scroll.
  const org = document.createElement('div'); org.id = 'org';
  const head = t => { const h = document.createElement('h2'); h.textContent = t; return h; };
  const tog = document.createElement('button'); tog.type = 'button'; tog.id = 'organize';
  $('search').before(tog); tog.after(org);
  org.append(head('Search'), $('search'), head('Shelves'), row('shelf-tools', ['shelf-sort', 'shelf-all']), $('shelves'), head('Order'), row('sort-tools', ['sort']));
  orgOpen = !matchMedia('(max-width: 699px)').matches;
  tog.onclick = () => { orgOpen = !orgOpen; organizeLabel(); };
  const p = row('pages', ['page-prev', 'page-next']), at = document.createElement('span');
  at.id = 'page-at'; at.setAttribute('aria-live', 'polite');
  p.style.cssText = 'justify-content:center;align-items:center;margin:26px 0'; p.insertBefore(at, p.lastChild);
  $('grid').after(p); $('page-prev').textContent = 'previous'; $('page-next').textContent = 'next';
  const turn = d => { page += d; grow(); $('count').scrollIntoView(); };
  $('page-prev').onclick = () => turn(-1); $('page-next').onclick = () => turn(1);
  $('shelf-sort').onclick = () => { shelfSort = (shelfSort + 1) % SHELF_SORTS.length; shelves(); };
  $('shelf-all').onclick = () => { allShelves = !allShelves; shelves(); };
  $('sort').onclick = () => { sort = (sort + 1) % SORTS.length; render(); };
}
function organizeLabel() {
  const tog = $('organize'); if (!tog) return;
  const set = [shelf !== 'all' ? 'shelf: ' + shelf : '', query.trim() ? 'search: ' + query.trim() : '', SORTS[sort]].filter(Boolean);
  tog.textContent = (orgOpen ? 'Hide search and sort' : 'Search and sort') + ' · ' + set.join(' · ');
  tog.setAttribute('aria-expanded', orgOpen); tog.setAttribute('aria-pressed', orgOpen);
  $('org').hidden = !orgOpen;
}
function render() {
  buildList(); page = 0; grow();
  $('empty').hidden = list.length > 0;
  // The tally counts designs only: each design is one listing, with its objects inside it.
  const num = n => n.toLocaleString('en-US');
  $('count').textContent = list.length === D.length ? `${num(D.length)} designs` : `${num(list.length)} of ${num(D.length)} designs`;
  shelves(); organizeLabel();
}

function sizeLines(c) {
  if (!c.sizes.every(z => CLOTHING.includes(z.size))) return c.sizes.map(z => [z.size, dollars(z.cents)]);
  const out = []; let run = [];
  for (const z of c.sizes) { if (run.length && run[run.length - 1].cents !== z.cents) { out.push(run); run = []; } run.push(z); }
  if (run.length) out.push(run);
  return out.map(r => [r.length === 1 ? r[0].size : r[0].size + ' to ' + r[r.length - 1].size, dollars(r[0].cents)]);
}
function priceRange(p) {
  const all = p.colors.flatMap(c => c.sizes.map(z => z.cents));
  const lo = Math.min(...all), hi = Math.max(...all);
  return lo === hi ? dollars(lo) : dollars(lo) + ' to ' + dollars(hi);
}
function show(i, kind) {
  cur = i; const d = D[i];
  // On an object's shelf (shirts, hoodies…), a design opens on that object.
  const onShelf = D[i].products.findIndex(q => objectShelf(q.kind.toLowerCase()) === shelf);
  ki = kind != null && kind >= 0 ? kind : Math.max(0, onShelf); ci = 0; pi = 0;
  $('open').hidden = false; document.body.style.overflow = 'hidden';
  draw();
}
function draw() {
  const d = D[cur], p = d.products[ki], c = p.colors[ci], n = c.images.length;
  $('where').textContent = `${list.indexOf(cur) + 1 || '?'} of ${list.length} · ${d.family}`;
  $('title').textContent = d.title;
  $('desc').textContent = '';
  $('img').src = n ? c.images[pi] : '';
  $('img').alt = p.title + (c.name !== 'One colour' ? ' in ' + c.name : '') + ', picture ' + (pi + 1) + ' of ' + n;
  $('v-pic').textContent = `${n ? pi + 1 : 0} of ${n}`;
  $('v-obj').textContent = `${p.kind}, ${priceRange(p)}`;
  $('objs').innerHTML = d.products.length > 1
    ? d.products.map((q, j) => `<button type="button" data-k="${j}" aria-pressed="${j === ki}">${esc(q.kind)}</button>`).join('') : '';
  const one = p.colors.length === 1;
  $('g-col').hidden = one && c.name === 'One colour';
  $('v-col').textContent = c.name;
  $('cols').innerHTML = one ? '' : p.colors.map((q, j) => `<button type="button" data-c="${j}" aria-pressed="${j === ci}">${esc(q.name)}</button>`).join('');
  $('sizes').innerHTML = sizeLines(c).map(([z, price]) => `<li>${esc(z)}  ${price}</li>`).join('');
  $('v-size').textContent = `${c.sizes.length} size${c.sizes.length === 1 ? '' : 's'}`;
  const store = esc(p.store);
  $('buy').innerHTML = open(p.store)
    ? `<a class="buy" href="${esc(p.link)}" rel="noopener">Buy the ${esc(p.kind.toLowerCase())}</a>`
    : `<p class="val">Not for sale yet.</p>`;
  $('buy').innerHTML += `<p class="note"><a class="ask" href="${esc(mail('Shop: ' + p.title, '\n\nAbout: https://opposite.city/shop/' + p.slug + '/'))}">Ask about this one</a></p>`;
  const path = '/shop/' + p.slug + '/';
  if (location.pathname !== path) history.replaceState({open: p.slug}, '', path);
  document.title = p.title + ' | shop';
}
function close() {
  $('open').hidden = true; document.body.style.overflow = ''; cur = -1;
  history.replaceState(null, '', shelf === 'all' ? '/shop/' : '/shop/?shelf=' + encodeURIComponent(shelf));
  document.title = 'shop | opposite.city';
}
function stepPic(dir) { const n = D[cur].products[ki].colors[ci].images.length; if (n) { pi = (pi + dir + n) % n; draw(); } }
function stepDesign(dir) {
  if (!list.length) return;
  let at = list.indexOf(cur); at = at < 0 ? 0 : (at + dir + list.length) % list.length;
  show(list[at]);
}

function wire() {
  $('shelves').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; shelf = b.dataset.shelf; allShelves = false; render(); $('shelves').scrollLeft = 0;
    if (location.pathname === '/shop/') history.replaceState(null, '', shelf === 'all' ? '/shop/' : '/shop/?shelf=' + encodeURIComponent(shelf));
  });
  let qT; $('search').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { query = e.target.value; render(); }, 160); });
  $('grid').addEventListener('click', e => {
    const a = e.target.closest('.tile'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); show(+a.dataset.i);
  });
  $('back').onclick = close;
  $('prev').onclick = () => stepDesign(-1);
  $('next').onclick = () => stepDesign(1);
  $('stage').onclick = () => stepPic(1);
  $('picprev').onclick = () => stepPic(-1);
  $('picnext').onclick = () => stepPic(1);
  $('objs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ki = +b.dataset.k; ci = 0; pi = 0; draw(); });
  $('cols').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ci = +b.dataset.c; pi = 0; draw(); });
  document.addEventListener('keydown', e => {
    if (cur < 0) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') stepPic(1);
    else if (e.key === 'ArrowLeft') stepPic(-1);
  });
}

// The ask-your-agent line (owner, 2026-12-27): one press copies the example request to paste into any assistant.
function copier() {
  const b = $('copy'), text = $('prompt').textContent.trim();
  b.hidden = false;
  b.onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const r = document.createRange(); r.selectNodeContents($('prompt'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ok = document.execCommand('copy');
    }
    b.textContent = ok ? 'Copied' : 'Select the request above and copy it';
    setTimeout(() => { b.textContent = 'Copy the request'; }, 2200);
  };
}

// Contact (owner, 2027-01-01): made here, not in the page template, so every product page already built has it.
function mail(subject, body) {
  return 'mailto:cityopposite@gmail.com?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n')) : '');
}
function contact() {
  const a = document.createElement('a');
  a.id = 'contact'; a.className = 'ask'; a.href = mail('Opposite City shop'); a.textContent = 'Contact';
  $('top').append(a);
}

async function start() {
  contact(); controls(); wire(); if ($('copy')) copier();
  try {
    const [items, stores] = await Promise.all([fetch('/shop/items.json').then(r => r.json()), fetch('/shop/stores.json').then(r => r.json())]);
    for (const p of items.items) for (const c of p.colors || []) if (typeof c.sizes === 'number') c.sizes = items.sizes[c.sizes]; // each table of sizes and prices is kept once
    STORES = stores; D = group(items.items);
  } catch (err) {
    $('lede').textContent = "The shop couldn't load its list just now. Reload the page to try again.";
    return;
  }
  $('lede').textContent = ''; $('lede').hidden = true;
  const params = new URLSearchParams(location.search);
  if (params.get('shelf')) shelf = OLD_SHELF[params.get('shelf')] || params.get('shelf');
  if (params.get('q')) { query = params.get('q'); $('search').value = query; }
  render();
  const want = document.body.dataset.open;
  if (want) {
    const i = D.findIndex(d => d.products.some(p => p.slug === want));
    if (i >= 0) show(i, D[i].products.findIndex(p => p.slug === want));
  }
}
start();
})();
