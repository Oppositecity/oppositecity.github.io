// simcluster shirts. Reads designs.json; a design with a "buy" link shows it, the rest say they are not on sale.
(async () => {
const $ = id => document.getElementById(id);
const D = await (await fetch('designs.json')).json();
const SHELVES = ['all', 'anagrams', 'slop', 'bluesky26'];
let shelf = 'all', list = D, at = -1, back = null;

// Tap the heading's second line, or wait: it is always the same ten letters, moved.
const WORDS = ['cultmisers', 'litmusrecs', 'cruelmists', 'rusticelms', 'mustslicer', 'curtsmiles', 'cultsmesir', 'crustslime'];
let w = 0;
const turn = () => { w = (w + 1) % WORDS.length; $('ana').textContent = WORDS[w]; };
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!document.hidden && $('open').hidden) turn(); }, 4000);
$('ana').addEventListener('click', turn);

const sale = D.filter(d => d.buy).length;
if (sale) $('state').textContent = sale === D.length ? 'Open one to buy it.' : sale + ' of ' + D.length + ' are on sale. Open one to see it large.';

function draw() {
  list = shelf === 'all' ? D : D.filter(d => d.shelves.includes(shelf));
  $('shelves').replaceChildren(...SHELVES.map(s => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-pressed', s === shelf);
    b.textContent = s + ' ' + (s === 'all' ? D.length : D.filter(d => d.shelves.includes(s)).length);
    b.onclick = () => { shelf = s; draw(); [...$('shelves').children][SHELVES.indexOf(s)].focus(); };
    return b;
  }));
  $('grid').replaceChildren(...list.map((d, i) => {
    const a = document.createElement('a'), im = new Image(400, 480), s = document.createElement('span');
    a.href = '#' + d.slug; im.loading = 'lazy'; im.alt = ''; im.src = 'img/' + d.slug + '-s.webp';
    s.textContent = d.name; a.append(im, s);
    return a;
  }));
}
function show() {
  const slug = decodeURIComponent(location.hash.slice(1));
  let i = list.findIndex(d => d.slug === slug);
  if (i < 0 && D.some(d => d.slug === slug)) { shelf = 'all'; draw(); i = list.findIndex(d => d.slug === slug); }
  const was = !$('open').hidden;
  at = i; $('open').hidden = i < 0; document.body.style.overflow = i < 0 ? 'hidden auto' : 'hidden';
  if (i < 0) { if (was && back) { const a = document.querySelector('#grid a[href="#' + back + '"]'); if (a) a.focus(); } return; }
  const d = list[i], im = new Image(); back = d.slug;
  im.src = 'img/' + d.slug + '.webp'; im.alt = 'The shirt design: ' + d.name; $('pic').replaceChildren(im);
  $('name').textContent = d.name;
  if (d.buy) { const a = document.createElement('a'); a.className = 'buy'; a.href = d.buy; a.textContent = 'choose a size and buy'; $('sale').replaceChildren(a); }
  else $('sale').textContent = 'Not on sale yet.';
  if (!was) $('close').focus();
}
const go = k => { if (at >= 0) location.replace('#' + list[(at + k + list.length) % list.length].slug); };
const close = () => { history.replaceState(null, '', location.pathname); show(); };
$('prev').onclick = () => go(-1); $('next').onclick = () => go(1); $('close').onclick = close;
addEventListener('keydown', e => { if (at < 0) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1);
  if (e.key === 'Tab') { const f = [...$('open').querySelectorAll('button,a')], k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });
let x0 = null;
$('pic').addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, {passive: true});
$('pic').addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
addEventListener('hashchange', show);
draw(); show();
})();
