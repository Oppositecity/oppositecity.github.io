// Categories, a sort toggle and pages for the shirts already in the page. Without this script every shirt shows.
(() => {
const $ = id => document.getElementById(id), main = document.querySelector('main');
const ALL = [...main.querySelectorAll('a')], PER = 24;
const ORDER = ['two words', 'three words', 'raunchy', 'ciphers', 'lists', 'white', 'posters'];
const SORTS = ['best first', 'a to z', 'shuffled'];
const groups = a => a.dataset.g.split('|');
const count = g => ALL.filter(a => groups(a).includes(g)).length;
const names = ORDER.filter(count), q = new URLSearchParams(location.search);
let g = names.includes(q.get('show')) ? q.get('show') : 'all', s = 0, page = 0, list = [];

function build() {
  list = g === 'all' ? ALL.slice() : ALL.filter(a => groups(a).includes(g));
  if (s === 1) list.sort((a, b) => a.dataset.k.localeCompare(b.dataset.k));
  if (s === 2) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  page = 0; draw();
}
function draw() {
  const n = Math.max(1, Math.ceil(list.length / PER));
  main.replaceChildren(...list.slice(page * PER, (page + 1) * PER));
  $('pages').hidden = n < 2; $('prev').disabled = page === 0; $('next').disabled = page === n - 1;
  $('at').textContent = `${page + 1} of ${n}`;
  $('sort').textContent = 'sort: ' + SORTS[s];
  for (const b of $('groups').children) b.setAttribute('aria-pressed', b.dataset.g === g);
}
$('groups').append(...['all', ...names].map(k => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.g = k; b.textContent = `${k} ${k === 'all' ? ALL.length : count(k)}`;
  b.onclick = () => { g = k; history.replaceState(null, '', k === 'all' ? location.pathname : '?show=' + encodeURIComponent(k)); build(); };
  return b;
}));
$('sort').onclick = () => { s = (s + 1) % SORTS.length; build(); };
const turn = d => { page += d; draw(); main.scrollIntoView(); };
$('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1);
$('groups').hidden = $('sorts').hidden = false;
build();
})();
