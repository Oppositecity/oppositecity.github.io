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
DATA = json.loads((SHOP / 'items.json').read_text())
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
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/shop/shop.css">
<style id="controls-box">
/* Controls (owner, 2026-11-30): a thin box means "you press this"; filled means it is on. */
button,.buy{{color:#fff;border:1px solid #fff;border-radius:0}}
button:is(.on,[aria-pressed="true"]){{background:#fff;color:#000}}
</style>
</head>"""

def body(open_slug='', fallback=''):
    return f"""<body data-open="{E(open_slug)}">
<section id="browse">
  <p id="top"><a href="/">opposite.city</a></p>
  <h1>shop</h1>
  <p id="lede">Loading the designs…</p>
  <input id="search" type="search" placeholder="Search a word, a family, tee, tote or poster" aria-label="Search the designs">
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
        desc = it['description'] or f"{design_title(it['title'])}, from the {it['store']} store."
        fb = f'<p>{E(it["title"])}. <a href="{E(it["link"])}">Open it in the {E(it["store"])} store</a></p>'
        (out / 'index.html').write_text(head(f"{it['title']} | shop", desc, first_image(it), url) + '\n' + body(it['slug'], fb))
    first = first_image(live[0]) if live else ''
    fb = ''.join(f'<p><a href="/shop/{E(v[0]["slug"])}/">{E(k[1])}</a></p>' for k, v in designs.items())
    (SHOP / 'index.html').write_text(head('shop | opposite.city', 'Every design in the Opposite City stores: search them, browse the shelves, and open one to choose tee, tote or poster.', first, 'https://opposite.city/shop/') + '\n' + body('', fb))
    print(f"built shop/: {len(designs)} designs, {len(items)} product pages")

if __name__ == '__main__':
    main()
