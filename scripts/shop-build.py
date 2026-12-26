"""Build opposite.city/shop/ from shop/items.json.

shop/items.json comes from the private shop repo: run its catalog workflow with
deep = items (it lists every published product in every Printify Pop-Up Store),
then turn that listing into items.json with shop/compact.py, passing the old
items.json so every item keeps its address. Then run:

    python3 -I scripts/shop-build.py

It writes shop/index.html and shop/<slug>/index.html. An item that leaves the
stores keeps its page, which then says it is gone. Pages stay at
/shop/<slug>/ for good, so other pages can link to them.
"""
import html, json, os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOP = ROOT / 'shop'
DATA = json.loads((SHOP / 'items.json').read_text())
# Which stores take orders. Checked by hand on the store's own product pages:
# a closed store shows "This product is coming soon!" where the buy button goes.
STORES = json.loads((SHOP / 'stores.json').read_text())
OPEN = lambda store: bool(STORES.get(store, {}).get('open'))
E = lambda s: html.escape(str(s), quote=True)

def dollars(c):
    return f'${c // 100}.{c % 100:02d}'

def size_lines(color):
    # Group neighbouring sizes that share a price: "S to XL $21.99".
    CLOTHING = {'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'}
    if not all(z['size'] in CLOTHING for z in color['sizes']):
        return [(z['size'], dollars(z['cents'])) for z in color['sizes']]
    out, run = [], []
    for z in color['sizes']:
        if run and run[-1]['cents'] != z['cents']:
            out.append(run); run = []
        run.append(z)
    if run: out.append(run)
    lines = []
    for r in out:
        name = r[0]['size'] if len(r) == 1 else f"{r[0]['size']} to {r[-1]['size']}"
        lines.append((name, dollars(r[0]['cents'])))
    return lines

def buy_block(it):
    link, store = E(it['link']), E(it['store'])
    if OPEN(it['store']):
        return (f'<p><a class="buy" id="buy" href="{link}" rel="noopener">Buy at the {store} store</a></p>\n'
                '<p class="note">Made to order. Printify prints it, ships it and takes the payment.</p>')
    return (f"<p>Not for sale yet. The {store} store isn't taking orders, so its page says coming soon.</p>\n"
            f'<p><a class="buy" id="buy" href="{link}" rel="noopener">See it in the {store} store</a></p>')

def colour_block(colors):
    # A choice of one is no control: show the colour as words, or nothing for posters.
    if len(colors) == 1:
        name = colors[0]['name']
        return '' if name == 'One colour' else f'<h2>Colour</h2>\n<p id="colors">{E(name)}</p>'
    return '<h2>Colour</h2>\n<div id="colors">' + ''.join(
        f'<button type="button" data-i="{i}" aria-pressed="{str(i == 0).lower()}">{E(c["name"])}</button>'
        for i, c in enumerate(colors)) + '</div>'

def low(item):
    return min(z['cents'] for c in item['colors'] for z in c['sizes'])

STYLE = """
<link rel="stylesheet" href="/fonts/fonts.css">
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0;background:#000;color:#fff}
body{font-family:'Courier Prime','Courier New',Courier,monospace;font-size:17px;line-height:1.45;
  padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 48px max(16px,env(safe-area-inset-left))}
a{color:#fff}
.top{margin:0 0 18px}
h1{font-size:clamp(28px,6vw,46px);line-height:1.1;margin:0 0 10px;font-weight:700;letter-spacing:.01em}
h2{font-size:17px;font-weight:700;margin:28px 0 8px}
p{margin:0 0 10px;max-width:38em}
button,.buy{font:inherit;color:#fff;background:#000;border:1px solid #fff;border-radius:0;
  padding:9px 14px;margin:0 8px 8px 0;cursor:pointer;text-decoration:none;display:inline-block;min-height:44px}
button.on,button[aria-pressed="true"]{background:#fff;color:#000}
button:focus-visible,.buy:focus-visible,a:focus-visible{outline:2px solid #fff;outline-offset:3px}
.buy{font-weight:700}
</style>
<style id="controls-box">
/* Controls (owner, 2026-11-30): a thin box means "you press this"; filled means it is on. */
button,.buy{color:#fff;border:1px solid #fff;border-radius:0}
button:is(.on,[aria-pressed="true"]){background:#fff;color:#000}
</style>"""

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
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://images-api.printify.com; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'unsafe-inline'; base-uri 'self'; object-src 'none'; form-action 'none'">
{STYLE}"""

ITEM_CSS = """<style>
.pic{display:block;width:100%;max-width:760px;padding:0;margin:0 0 10px;border:0;background:#000;cursor:pointer;min-height:0}
.pic img{display:block;width:100%;height:auto;max-height:72vh;object-fit:contain;background:#fff}
.count{margin:0 0 4px}
.sizes{margin:0;padding:0;list-style:none;column-width:11em;column-gap:24px}
.sizes li{margin:0 0 2px}
.note{margin-top:10px}
@media (min-width:980px){
  main{display:grid;grid-template-columns:minmax(0,760px) minmax(300px,1fr);gap:40px;align-items:start}
  .side h1{margin-top:0}
}
</style>"""

def item_page(it):
    url = f"https://opposite.city/shop/{it['slug']}/"
    first = next((c['images'][0] for c in it.get('colors', []) if c['images']), '')
    desc = it['description'] or f"{it['title']}, from the {it['store']} store."
    h = [head(f"{it['title']} | shop", desc, first, url), ITEM_CSS, '</head>\n<body>']
    h.append('<p class="top"><a href="/shop/">shop</a> · <a href="/">opposite.city</a></p>')
    if it.get('gone'):
        h.append(f"<h1>{E(it['title'])}</h1><p>This one is no longer for sale.</p>")
        h.append('<p><a href="/shop/">See what is for sale now</a></p></body></html>\n')
        return '\n'.join(h)
    colors = it['colors']
    data = json.dumps([{'name': c['name'], 'images': c['images'],
                        'sizes': size_lines(c)} for c in colors], ensure_ascii=False).replace('</', '<\\/')
    c0 = colors[0]
    h.append('<main>')
    h.append(f"""<div>
<button class="pic" id="pic" type="button" aria-label="Show the next picture"><img id="img" src="{E(c0['images'][0] if c0['images'] else '')}" alt="{E(it['title'])} in {E(c0['name'])}, picture 1"></button>
<p class="count" id="count" aria-live="polite"></p>
</div>
<div class="side">
<h1>{E(it['title'])}</h1>
<p>{E(it['description'])}</p>
""" + colour_block(colors) + """
<p id="colornote"></p>
<h2>Picture</h2>
<div><button type="button" id="prev">back</button><button type="button" id="next">next</button></div>
<h2>Sizes and prices</h2>
<ul class="sizes" id="sizes"></ul>
<h2>Buy</h2>
""" + buy_block(it) + f"""
</div>
</main>
<script>
const COLORS={data};
const TITLE={json.dumps(it['title'], ensure_ascii=False).replace('</', '<\\/')};
let ci=0,pi=0;
const img=document.getElementById('img'),count=document.getElementById('count'),sizes=document.getElementById('sizes');
function draw(){{
  const c=COLORS[ci],n=c.images.length;
  if(n){{img.src=c.images[pi];img.alt=TITLE+' in '+c.name+', picture '+(pi+1)+' of '+n;}}
  count.textContent=(COLORS.length>1||c.name!=='One colour'?c.name+', p':'P')+'icture '+(n?pi+1:0)+' of '+n+'. Tap it for the next one.';
  sizes.innerHTML='';
  for(const [name,price] of c.sizes){{const li=document.createElement('li');li.textContent=name+'  '+price;sizes.appendChild(li);}}
  document.querySelectorAll('#colors button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===ci)));
}}
function step(d){{const n=COLORS[ci].images.length;if(n){{pi=(pi+d+n)%n;draw();}}}}
document.getElementById('pic').onclick=()=>step(1);
document.getElementById('next').onclick=()=>step(1);
document.getElementById('prev').onclick=()=>step(-1);
document.querySelectorAll('#colors button').forEach(b=>b.onclick=()=>{{ci=+b.dataset.i;pi=0;draw();}});
document.addEventListener('keydown',e=>{{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);}});
draw();
</script>
</body>
</html>
""")
    return '\n'.join(h)

def index_page(items):
    url = 'https://opposite.city/shop/'
    live = [i for i in items if not i.get('gone')]
    first = next((c['images'][0] for i in live for c in i['colors'] if c['images']), '')
    h = [head('shop | opposite.city', 'Things to wear from the Opposite City stores, printed to order.', first, url)]
    h.append("""<style>
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:28px 22px;margin:0 0 10px}
.grid a{text-decoration:none;display:block}
.grid img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;margin:0 0 8px}
.grid .t{text-decoration:underline;font-weight:700}
</style>
</head>
<body>
<p class="top"><a href="/">opposite.city</a></p>
<h1>shop</h1>
<p>Printed to order and shipped by Printify. Each one opens its own page, with a link to its store.</p>""")
    stores = []
    for i in live:
        if i['store'] not in stores: stores.append(i['store'])
    for s in stores:
        n_s = len([x for x in live if x['store'] == s])
        h.append(f'<h2>{E(s)}, {n_s} item{"s" if n_s != 1 else ""}</h2>')
        if not OPEN(s):
            h.append("<p>Not taking orders yet, so every item here is coming soon.</p>")
        h.append('<div class="grid">')
        for i in [x for x in live if x['store'] == s]:
            im = next((c['images'][0] for c in i['colors'] if c['images']), '')
            n = len(i['colors'])
            h.append(f'<a href="/shop/{E(i["slug"])}/"><img src="{E(im)}" alt="{E(i["title"])}" loading="lazy">'
                     f'<span class="t">{E(i["title"])}</span><br>from {dollars(low(i))}, {n} colour{"s" if n != 1 else ""}</a>')
        h.append('</div>')
    if not live:
        h.append('<p>Nothing is for sale right now.</p>')
    h.append('</body>\n</html>\n')
    return '\n'.join(h)

def main():
    items = DATA['items']
    slugs = [i['slug'] for i in items]
    assert len(slugs) == len(set(slugs)), 'two items share a slug'
    for it in items:
        d = SHOP / it['slug']
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(item_page(it))
    (SHOP / 'index.html').write_text(index_page(items))
    print(f"built shop/ with {len(items)} item pages")

if __name__ == '__main__':
    main()
