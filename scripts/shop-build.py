"""Build opposite.city/shop/ from shop/items.json.

The shop reads shop/items.json in the browser (shop/shop.js) and lays it out like
the Merch yard: search, shelves, a grid of designs, and a design opened over it.
This script writes the pages around it: shop/index.html and one page per product
at shop/<slug>/, which opens the shop on that product. A product's address is
permanent; one that leaves the store keeps a page saying so.

To refresh from the stores, run scripts/shop-refresh.py (it builds too).
"""
import html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOP = ROOT / 'shop'
def whole(d):
    """Products share a few dozen size-and-price tables, so the file keeps each once in d['sizes'] and a colour holds its number."""
    for i in d['items']:
        for c in i.get('colors', []):
            if isinstance(c['sizes'], int): c['sizes'] = d['sizes'][c['sizes']]
    return d

DATA = whole(json.loads((SHOP / 'items.json').read_text()))
E = lambda s: html.escape(str(s), quote=True)

def design_title(t):
    return t.rsplit(' — ', 1)[0].strip()

def first_image(it):
    return next((c['images'][0] for c in it.get('colors', []) if c['images']), '')

def head(title, desc, image, url):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{E(url)}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{E(url)}">
{f'<meta property="og:image" content="{E(image)}">' if image else ''}
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://images-api.printify.com; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'self'; object-src 'none'; form-action 'none'">
<link rel="alternate" type="application/json" href="/shop/catalog.json" title="Every design, for agents">
<link rel="alternate" type="text/plain" href="/shop/catalog.txt" title="Every design, plain text">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/shop/shop.css">
<style id="controls-box">
/* Controls (owner, 2026-11-30): a thin box means "you press this"; filled means it is on. */
button,.buy{{color:#fff;border:1px solid #fff;border-radius:0}}
button:is(.on,[aria-pressed="true"]){{background:#fff;color:#000}}
</style>
</head>"""

TALES = '  <p id="tales"><a class="ask" href="/shop/tales/">Every folk tale and motif</a></p>\n'   # only on the shop's front, so the product pages stay as they are

def body(open_slug='', fallback=''):
    return f"""<body data-open="{E(open_slug)}">
<section id="browse">
  <p id="top"><a href="/">opposite.city</a></p>
  <h1>shop</h1>
  <p id="lede">Loading…</p>
{'' if open_slug else TALES}  <div id="agent">
    <p>Too many shirts? Ask your agent to find yours.</p>
    <p id="prompt">Find me a shirt about the sea in the Opposite City shop. Every design is listed at <a href="/shop/catalog.txt">https://opposite.city/shop/catalog.txt</a></p>
    <button type="button" id="copy" hidden>Copy the request</button>
  </div>
  <input id="search" type="search" placeholder="Search" aria-label="Search the designs">
  <div id="shelves" role="group" aria-label="Shelves"></div>
  <p id="count" aria-live="polite"></p>
  <div id="grid"></div>
  <p id="empty" hidden>Nothing matches that search.</p>
  <div id="more"></div>
  <noscript>{fallback}</noscript>
</section>
<section id="open" hidden aria-label="Open design">
  <div id="bar">
    <button type="button" id="back">All designs</button>
    <span class="grow" id="where"></span>
    <button type="button" id="prev" aria-label="Previous design">Prev</button>
    <button type="button" id="next" aria-label="Next design">Next</button>
  </div>
  <button type="button" id="stage" aria-label="Show the next picture"><img id="img" alt=""></button>
  <div id="picbar"><span class="grow" id="v-pic"></span><button type="button" id="picprev" aria-label="Previous picture">back</button><button type="button" id="picnext" aria-label="Next picture">next</button></div>
  <div id="panel">
    <div class="grp"><p id="title"></p><p id="desc"></p></div>
    <div class="grp"><h2>Print on</h2><p class="val" id="v-obj"></p><div class="row" id="objs"></div></div>
    <div class="grp" id="g-col"><h2>Colour</h2><p class="val" id="v-col"></p><div class="row" id="cols"></div></div>
    <div class="grp"><h2>Sizes and prices</h2><p class="val" id="v-size"></p><ul class="sizes" id="sizes"></ul></div>
    <div class="grp"><h2>Buy</h2><div id="buy"></div></div>
  </div>
</section>
<script src="/shop/shop.js"></script>
</body>
</html>
"""

def gone_page(it):
    url = f"https://opposite.city/shop/{it['slug']}/"
    return (head(f"{it['title']} | shop", f"{it['title']} is no longer for sale.", '', url) +
            f"""
<body><section id="browse"><p id="top"><a href="/shop/">shop</a> · <a href="/">opposite.city</a></p>
<h1>{E(it['title'])}</h1><p>This one is no longer for sale.</p><p><a href="/shop/">See what is for sale now</a></p></section></body>
</html>
""")

# ---- the shelves, the same way shop/shop.js makes them, for the hub's shoppositecity window ----
BLUEPRINT = {6: 'Tee', 282: 'Poster', 553: 'Tote'}
ORDER = ['Tee', 'Tote', 'Poster']
HIDE = {'opposite city', 'merch yard'}

def family_of(base, desc, tags):
    for t in tags:
        if t.startswith('family:'):
            return t[7:].strip()
    import re
    m = re.match(r'^([A-Za-z]+): ', base)
    if m:
        return m.group(1).lower()
    if ' → ' in base:
        return 'path'
    d = (desc or '').lower()
    if 'syllable engine' in d or 'syllababbler' in d: return 'coined words'
    if 'motif index' in d: return 'folk motifs'
    if 'as a field' in d: return 'fields'
    if 'football' in d: return 'football'
    return 'memes'

def shelves(items):
    designs = {}
    for it in items:
        if it.get('gone'):
            continue
        t = it['title']
        base, kind = (t.rsplit(' — ', 1) if ' — ' in t else (t, BLUEPRINT.get(it.get('blueprint_id'), 'Item')))
        d = designs.setdefault((it['store'], base.strip()), {'tags': [], 'kinds': set(), 'desc': it['description'], 'tags0': it.get('tags', [])})
        d['kinds'].add(kind.strip().lower() + 's')
        for tg in it.get('tags', []):
            if tg not in HIDE and not tg.startswith('family:') and tg not in d['tags']:
                d['tags'].append(tg)
    count, sets, fams = {}, [], []
    for (store, base), d in designs.items():
        fam = family_of(base, d['desc'], d['tags0'])
        d['fam'] = fam
        for k in set(d['tags']) | {fam} | d['kinds']:
            count[k] = count.get(k, 0) + 1
        for tg in d['tags']:
            if tg not in sets: sets.append(tg)
        if fam not in fams: fams.append(fam)
    kinds = [k.lower() + 's' for k in ORDER if k.lower() + 's' in count]
    fams = sorted([f for f in fams if f not in sets], key=lambda f: (-count[f], f))
    return len(designs), [(k, count[k]) for k in sets + kinds + fams]

def hub_window(items):
    # One link, the last of the hub's section buttons (owner, 2026-12-26: "inside that red circle").
    n, _ = shelves(items)
    return f'<a id="shoplink" class="chip out" href="/shop/">SHOPPOSITECITY {n}</a>'

def write_hub(items):
    import re
    hub = ROOT / 'index.html'
    s = hub.read_text()
    new = '<!-- SHOP:BEGIN -->' + hub_window(items) + '<!-- SHOP:END -->'
    s2 = re.sub(r'<!-- SHOP:BEGIN -->.*?<!-- SHOP:END -->', lambda m: new, s, count=1, flags=re.S)
    if s2 != s:
        hub.write_text(s2)

# ---- the catalog for agents (owner, 2026-12-27: let each visitor's own agent sift the shop) ----
# shop/catalog.json and shop/catalog.txt list every design for sale, one entry each, with its words,
# family, sets, objects, prices and links; shop/catalog/<family>.txt holds one family each, for agents
# that can only read a short page; shop/llms.txt says where they are. All plain files, no script needed.
import re as _re

def _label_free(base):
    # "Declined, all: The fog of war is thick." -> "The fog of war is thick."
    m = _re.match(r'^([A-Za-z][A-Za-z ,\-]{0,24}): (.+)$', base)
    return m.group(2).strip() if m else base

def _fslug(f):
    return _re.sub(r'[^a-z0-9]+', '-', f.lower()).strip('-') or 'other'

def _usd(c):
    return f'{c // 100}.{c % 100:02d}'

def catalog(items):
    stores = json.loads((SHOP / 'stores.json').read_text())
    designs = {}
    for it in items:
        if it.get('gone'):
            continue
        t = it['title']
        base, kind = (t.rsplit(' — ', 1) if ' — ' in t else (t, BLUEPRINT.get(it.get('blueprint_id'), 'Item')))
        d = designs.setdefault((it['store'], base.strip()), {'items': [], 'tags': []})
        d['items'].append((kind.strip(), it))
        for tg in it.get('tags', []):
            if tg not in HIDE and not tg.startswith('family:') and tg not in d['tags']:
                d['tags'].append(tg)
    out = []
    for (store, base), d in designs.items():
        first = d['items'][0][1]
        prods = []
        for kind, it in d['items']:
            cents = [z['cents'] for c in it.get('colors', []) for z in c['sizes']]
            sizes = []
            for c in it.get('colors', []):
                for z in c['sizes']:
                    if z['size'] not in sizes:
                        sizes.append(z['size'])
            prods.append({
                'object': kind,
                'price_usd': {'from': _usd(min(cents)), 'to': _usd(max(cents))} if cents else None,
                'colours': [c['name'] for c in it.get('colors', []) if c['name'] != 'One colour'],
                'sizes': sizes[0] if len(sizes) == 1 else f'{sizes[0]} to {sizes[-1]}, {len(sizes)} sizes' if sizes else '',
                'page': f"https://opposite.city/shop/{it['slug']}/",
                'buy': it['link'],
            })
        order = {k: i for i, k in enumerate(ORDER)}
        prods.sort(key=lambda p: order.get(p['object'], 9))
        out.append({
            'title': base,
            'words': _label_free(base),
            'family': family_of(base, first.get('description', ''), first.get('tags', [])),
            'sets': d['tags'],
            'about': first.get('description', ''),
            'store': store,
            'for_sale': bool((stores.get(store) or {}).get('open')),
            'page': prods[0]['page'],
            'image': next((first_image(it) for _, it in d['items'] if first_image(it)), ''),
            'objects': prods,
        })
    gen = DATA.get('generated_at', '')
    (SHOP / 'catalog.json').write_text(json.dumps({
        'name': 'Opposite City shop',
        'url': 'https://opposite.city/shop/',
        'generated_at': gen,
        'designs': len(out),
        'products': sum(len(x['objects']) for x in out),
        'note': 'Every design for sale, one entry each. "words" is the text printed on it. Link a buyer to "page" (the design in the shop) or an object\'s "buy" (its checkout page). Search the shop in a browser with https://opposite.city/shop/?q=WORDS',
        'items': out,
    }, ensure_ascii=False, separators=(',', ':')) + '\n')

    def line(x):
        objs = ', '.join(f"{p['object'].lower()} from ${p['price_usd']['from']}" for p in x['objects'] if p['price_usd'])
        sale = '' if x['for_sale'] else ' | not for sale yet'
        return f"{x['title']} | {x['family']} | {objs}{sale} | {x['page']}"
    head_txt = ("# Opposite City shop: every design, one per line\n"
                f"# {len(out)} designs. Updated {gen}.\n"
                "# Each line: the words printed on it | its family | objects and lowest prices | its page\n"
                "# Search the shop in a browser: https://opposite.city/shop/?q=WORDS\n"
                "# The same list with sizes, colours and checkout links: https://opposite.city/shop/catalog.json\n"
                "# Too long to read whole? One family per file, listed at https://opposite.city/shop/llms.txt\n\n")
    (SHOP / 'catalog.txt').write_text(head_txt + '\n'.join(line(x) for x in out) + '\n')

    fams = {}
    for x in out:
        fams.setdefault(x['family'], []).append(x)
    cdir = SHOP / 'catalog'
    cdir.mkdir(exist_ok=True)
    keep = set()
    for f, xs in fams.items():
        name = _fslug(f) + '.txt'
        keep.add(name)
        (cdir / name).write_text(f"# Opposite City shop: the {f} family, {len(xs)} designs. Updated {gen}.\n"
                                 "# Each line: the words printed on it | its family | objects and lowest prices | its page\n"
                                 "# Every family: https://opposite.city/shop/llms.txt\n\n" + '\n'.join(line(x) for x in xs) + '\n')
    for old in cdir.glob('*.txt'):
        if old.name not in keep:
            old.unlink()
    famlines = '\n'.join(f"- [{f}](https://opposite.city/shop/catalog/{_fslug(f)}.txt): {len(xs)} designs"
                         for f, xs in sorted(fams.items(), key=lambda kv: (-len(kv[1]), kv[0])))
    (SHOP / 'llms.txt').write_text(f"""# Opposite City shop

> Shirts, totes, posters, hoodies and stickers printed with words: sentences a small language model finished, the words it turned down, coined words, folk motifs, word fields and more. {len(out)} designs, and more arrive every day. There are too many to browse, so a visitor can ask their own agent to find the one that fits them.

To help someone find a design, read the catalog, pick the designs whose words fit what they asked for, and give them each design's page link. Each line holds the words printed on it, its family, the objects it comes on with lowest prices, and its page.

## Catalog

- [Every design, plain text](https://opposite.city/shop/catalog.txt): one line per design
- [Every design, JSON](https://opposite.city/shop/catalog.json): with sizes, colours, pictures and checkout links
- [Search in a browser](https://opposite.city/shop/?q=sea): change the words after q=

## Families

One file per family, for agents that read shorter pages.

{famlines}

Updated {gen}.
""")
    return len(out)

# shop/tees.json: every design that has a live tee, keyed by its title in lower case, with the tee's
# store link and lowest price in cents. Pages with an "on a shirt" button (syllababbler, symmetry-monster,
# distance, via shared/shirt/panel.js) read this small file to show a buy button only for a shirt that
# is really for sale. "coined" lists the Syllababbler words among them.
def tees(items):
    out, coined = {}, []
    for it in items:
        if it.get('gone') or not it['title'].endswith(' — Tee'):
            continue
        k = ' '.join(it['title'].rsplit(' — ', 1)[0].split()).lower()
        cents = [z['cents'] for c in it.get('colors', []) for z in c['sizes']]
        if k in out or not cents:
            continue
        out[k] = [it['link'], min(cents)]
        if (it.get('description') or '').startswith('A word coined by'):
            coined.append(k)
    (SHOP / 'tees.json').write_text(json.dumps({'generated_at': DATA.get('generated_at', ''), 'tees': out, 'coined': coined}, separators=(',', ':')))

def main():
    items = DATA['items']
    slugs = [i['slug'] for i in items]
    assert len(slugs) == len(set(slugs)), 'two items share a slug'
    live = [i for i in items if not i.get('gone')]
    designs = {}
    for it in live:
        designs.setdefault((it['store'], design_title(it['title'])), []).append(it)
    for it in items:
        out = SHOP / it['slug']
        out.mkdir(exist_ok=True)
        if it.get('gone'):
            (out / 'index.html').write_text(gone_page(it))
            continue
        url = f"https://opposite.city/shop/{it['slug']}/"
        desc = design_title(it['title'])
        fb = f'<p>{E(it["title"])}. <a href="{E(it["link"])}">Buy it</a></p>'
        (out / 'index.html').write_text(head(f"{it['title']} | shop", desc, first_image(it), url) + '\n' + body(it['slug'], fb))
    first = first_image(live[0]) if live else ''
    # A design's link opens it on the shirt when it has one (owner, 2026-12-28: shirt is the default form).
    lead = lambda v: next((x for x in v if x['title'].endswith(' — Tee')), v[0])
    fb = ''.join(f'<p><a href="/shop/{E(lead(v)["slug"])}/">{E(k[1])}</a></p>' for k, v in designs.items())
    (SHOP / 'index.html').write_text(head('shop | opposite.city', 'Opposite City shop.', first, 'https://opposite.city/shop/') + '\n' + body('', fb))
    write_hub(items)
    catalog(items)
    tees(items)
    print(f"built shop/: {len(designs)} designs, {len(items)} product pages")

if __name__ == '__main__':
    main()
