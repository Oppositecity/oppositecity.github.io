// Categories, a sort toggle and endless scroll for the shirts already in the page. Without this script every shirt shows.
(() => {
const $ = id => document.getElementById(id), main = document.querySelector('main');
const ALL = [...main.querySelectorAll('a')], PER = 24;
const ORDER = ['two words', 'three words', 'raunchy', 'ciphers', 'lists', 'white', 'posters'];
const SORTS = ['originals first', 'a to z', 'shuffled'];
const groups = a => a.dataset.g.split('|');
const count = g => ALL.filter(a => groups(a).includes(g)).length;
const names = ORDER.filter(count), q = new URLSearchParams(location.search);
let g = names.includes(q.get('show')) ? q.get('show') : 'all', s = 0, shown = 0, list = [];

function build() {
  list = g === 'all' ? ALL.slice() : ALL.filter(a => groups(a).includes(g));
  if (s === 1) list.sort((a, b) => a.dataset.k.localeCompare(b.dataset.k));
  if (s === 2) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  shown = 0; main.replaceChildren(); more();
}
function more() {
  main.append(...list.slice(shown, shown + PER)); shown = Math.min(list.length, shown + PER);
  $('sort').textContent = 'sort: ' + SORTS[s];
  for (const b of $('groups').children) b.setAttribute('aria-pressed', b.dataset.g === g);
  // Watch again, so a screen that is still not full gets the next lot too.
  eye.disconnect(); if (shown < list.length) eye.observe($('end'));
}
const eye = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) more(); }, { rootMargin: '1200px 0px' });
$('groups').append(...['all', ...names].map(k => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.g = k; b.textContent = `${k} ${k === 'all' ? ALL.length : count(k)}`;
  b.onclick = () => { g = k; history.replaceState(null, '', k === 'all' ? location.pathname : '?show=' + encodeURIComponent(k)); build(); };
  return b;
}));
$('sort').onclick = () => { s = (s + 1) % SORTS.length; build(); };
$('groups').hidden = $('sorts').hidden = false;
build();
})();
