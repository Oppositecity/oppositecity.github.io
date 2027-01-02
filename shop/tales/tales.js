// Every tale type and motif for sale. words.json has the words, sale.json how many objects each is on,
// d/N.json the products of 200 entries; scripts/tales-build.py writes all three. They are read from the branch
// tales-data, which the shop feed replaces on every refresh, or from this folder's older copy if that fails.
(async () => {
  const $ = (id) => document.getElementById(id);
  const NAMES = { ATU: 'Tale types', A: 'Creation and gods', B: 'Animals', C: 'Taboo', D: 'Magic', E: 'The dead', F: 'Marvels', G: 'Ogres', H: 'Tests', J: 'The wise and the foolish', K: 'Deceptions', L: 'Reversal of fortune', M: 'Ordaining the future', N: 'Chance and fate', P: 'Society', Q: 'Rewards and punishments', R: 'Captives and fugitives', S: 'Unnatural cruelty', T: 'Sex', U: 'The nature of life', V: 'Religion', W: 'Traits of character', X: 'Humor', Z: 'Miscellaneous' };
  const ORDER = ['Tee', 'Hoodie', 'Crewneck', 'Jersey Tee', 'Tank', 'Leggings', 'Spandex Shorts', 'Tote', 'Cap', 'Poster', 'Mug', 'Journal', 'Sticker'];
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const chapter = (w) => w[0].startsWith('ATU ') ? 'ATU' : w[0][0];
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const LIVE = 'https://raw.githubusercontent.com/Oppositecity/oppositecity.github.io/tales-data/';
  let W, S, from = LIVE; const parts = new Map();
  const both = (u) => { from = u; return Promise.all([get(u + 'words.json'), get(u + 'sale.json')]); };
  try { [W, S] = await both(LIVE).catch(() => both('/shop/tales/')); } catch { $('words').textContent = 'This list did not load. Reload the page to try again.'; return; }
  const live = []; for (let i = 0; i < W.length; i++) if (S[i]) live.push(i);
  const byNumber = new Intl.Collator('en', { numeric: true }).compare; live.sort((a, b) => chapter(W[b]).length - chapter(W[a]).length || byNumber(W[a][0], W[b][0]));
  const rank = new Map(live.map((i, n) => [i, n]));
  const hay = W.map((w) => plain(w.join(' ')));
  let now = -1, obj = '', ch = '', shown = 60, hits = live, turn = 0;

  const products = (i) => { const n = Math.floor(i / 200); if (!parts.has(n)) parts.set(n, get(`${from}d/${n}.json`).catch((e) => { parts.delete(n); throw e; })); return parts.get(n).then((d) => d[i % 200]); };
  async function open(i, push) {
    const t = ++turn; now = i; const w = W[i];
    $('code').textContent = w[0]; $('words').textContent = w[1]; $('plot').textContent = w[2] || '';
    for (const a of document.querySelectorAll('#list a')) a.toggleAttribute('aria-current', +a.dataset.i === i);
    if (push) history.pushState(null, '', '?c=' + encodeURIComponent(w[0]));
    document.title = `${w[0]} ${w[1]} | shop | opposite.city`;
    let P; try { P = await products(i); } catch { $('plot').textContent = 'The products did not load. Tap it again to retry.'; return; }
    if (t !== turn) return;
    const names = Object.keys(P).sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
    if (!P[obj]) obj = names[0];
    const show = () => {
      const [num, pic, cents] = P[obj]; const [a, b, c, cam] = pic.split('/');
      $('pic').hidden = !pic; if (pic) { $('pic').src = `https://images-api.printify.com/mockup/${a}/${b}/${c}/m.jpg?camera_label=${cam}`; $('pic').alt = `${w[1]}, printed on a ${obj.toLowerCase()}`; }
      $('buy').hidden = false; $('buy').href = `https://oppositecity.printify.me/product/${num}`; $('buy').textContent = `Buy the ${obj.toLowerCase()}, from $${(cents / 100).toFixed(2)}`;
      for (const q of $('objs').children) q.setAttribute('aria-pressed', q.textContent === obj);
    };
    $('objs').replaceChildren(...names.map((n) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = n; q.onclick = () => { obj = n; show(); }; return q; }));
    $('another').hidden = false; show();
  }
  function list() {
    const box = document.createDocumentFragment();
    for (const i of hits.slice(0, shown)) {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
      a.href = '?c=' + encodeURIComponent(W[i][0]); a.dataset.i = i; b.textContent = W[i][0]; s.textContent = W[i][1]; a.append(b, s); if (i === now) a.setAttribute('aria-current', 'true'); li.append(a); box.append(li);
    }
    $('list').replaceChildren(box); $('more').hidden = hits.length <= shown;
    $('count').textContent = hits.length ? `${hits.length.toLocaleString('en-US')} for sale` : 'Nothing for sale matches that yet.';
  }
  function find() {
    const q = plain($('search').value).split(/\s+/).filter(Boolean); shown = 60;
    hits = live.filter((i) => (!ch || chapter(W[i]) === ch) && q.every((x) => hay[i].includes(x)));
    if (q.length) { const score = (i) => { const h = ' ' + plain(W[i][0] + ' ' + W[i][1]) + ' '; return q.reduce((n, x) => n + (h.includes(' ' + x + ' ') ? 0 : h.includes(' ' + x) ? 1 : 2), 0); }; hits = hits.map((i) => [score(i), i]).sort((a, b) => a[0] - b[0] || rank.get(a[1]) - rank.get(b[1])).map((x) => x[1]); }
    list();
  }
  const have = new Map(); for (const i of live) { const c = chapter(W[i]); have.set(c, (have.get(c) || 0) + 1); }
  const pills = [['', 'All'], ...Object.entries(NAMES).filter(([k]) => have.has(k))].map(([k, n]) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = k && k !== 'ATU' ? `${k} ${n}` : n; q.setAttribute('aria-pressed', k === ch); q.onclick = () => { ch = k; for (const p of pills) p.setAttribute('aria-pressed', p === q); find(); }; return q; });
  $('chapters').replaceChildren(...pills);
  $('search').oninput = find; $('more').onclick = () => { shown += 200; list(); };
  $('list').onclick = (e) => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(+a.dataset.i, true); if (innerWidth < 900) $('one').scrollIntoView(); };
  const any = () => hits.length ? hits[Math.floor(Math.random() * hits.length)] : live[Math.floor(Math.random() * live.length)];
  $('another').onclick = () => open(any(), true);
  const asked = () => { const c = new URLSearchParams(location.search).get('c'); const i = c ? W.findIndex((w) => w[0] === c) : -1; return i >= 0 && S[i] ? i : -1; };
  addEventListener('popstate', () => { const i = asked(); if (i >= 0) open(i); });
  list(); if (live.length) open(asked() >= 0 ? asked() : any()); else $('words').textContent = 'Nothing for sale yet.';
})();
