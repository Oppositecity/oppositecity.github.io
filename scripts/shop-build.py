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
.pic img{display:block;width:100%;aspect-ratio:1/1;height:auto;max-height:72vh;object-fit:contain;background:#fff}
.count{margin:0 0 4px}
.sizes{margin:0;padding:0;list-style:none;column-width:11em;column-gap:24px}
.sizes li{margin:0 0 2px}
.note{margin-top:10px}
@media (min-width:980px){
  main{display:grid;grid-template-columns:minmax(0,760px) minmax(300px,1fr);gap:40px;align-items:start}
  .side h1{margin-top:0}
}
</style>"""

BLUEPRINT = {6: 'Tee', 282: 'Poster', 553: 'Tote'}
TYPE_ORDER = ['Tee', 'Tote', 'Poster']

def design_of(it):
    """Split a product title into its design and its object: 'X — Tee' -> ('X', 'Tee')."""
    t = it['title']
    if ' — ' in t:
        base, kind = t.rsplit(' — ', 1)
    else:
        base, kind = t, BLUEPRINT.get(it.get('blueprint_id'), 'Item')
    return base.strip(), kind.strip()

def group(items):
    """Designs in first-listed order; each holds its products, tee first."""
    designs, index = [], {}
    for it in items:
        if it.get('gone'):
            continue
        base, kind = design_of(it)
        key = (it['store'], base)
        if key not in index:
            index[key] = {'store': it['store'], 'title': base, 'products': []}
            designs.append(index[key])
        index[key]['products'].append(dict(it, kind=kind))
    for d in designs:
        d['products'].sort(key=lambda p: TYPE_ORDER.index(p['kind']) if p['kind'] in TYPE_ORDER else 9)
    return designs

def first_image(p):
    return next((c['images'][0] for c in p['colors'] if c['images']), '')

def gone_page(it):
    url = f"https://opposite.city/shop/{it['slug']}/"
    return '\n'.join([head(f"{it['title']} | shop", f"{it['title']} is no longer for sale.", '', url), '</head>\n<body>',
        '<p class="top"><a href="/shop/">shop</a> · <a href="/">opposite.city</a></p>',
        f"<h1>{E(it['title'])}</h1><p>This one is no longer for sale.</p>",
        '<p><a href="/shop/">See what is for sale now</a></p></body></html>\n'])

def product_page(design, sel):
    """One page per product, showing its whole design: pick the object, colour and size."""
    p0 = design['products'][sel]
    url = f"https://opposite.city/shop/{p0['slug']}/"
    desc = p0['description'] or f"{design['title']}, from the {design['store']} store."
    data = [{'kind': p['kind'], 'slug': p['slug'], 'title': p['title'], 'link': p['link'],
             'open': OPEN(p['store']),
             'colors': [{'name': c['name'], 'images': c['images'], 'sizes': size_lines(c)} for c in p['colors']]}
            for p in design['products']]
    js = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    store = E(design['store'])
    kinds = ''.join(f'<button type="button" data-k="{i}" aria-pressed="{str(i == sel).lower()}">{E(p["kind"])}</button>'
                    for i, p in enumerate(design['products']))
    if len(design['products']) == 1:
        kinds = f'<p>{E(p0["kind"])}</p>'  # a choice of one is no control
    return f"""{head(f"{p0['title']} | shop", desc, first_image(p0), url)}
{ITEM_CSS}
</head>
<body>
<p class="top"><a href="/shop/">shop</a> · <a href="/">opposite.city</a></p>
<main>
<div>
<button class="pic" id="pic" type="button" aria-label="Show the next picture"><img id="img" src="{E(first_image(p0))}" alt="{E(p0['title'])}"></button>
<p class="count" id="count" aria-live="polite"></p>
</div>
<div class="side">
<h1>{E(design['title'])}</h1>
<p>{E(p0['description'])}</p>
<h2>Object</h2>
<div id="kinds">{kinds}</div>
<div id="colorgroup"><h2>Colour</h2><div id="colors"></div></div>
<h2>Picture</h2>
<div><button type="button" id="prev">back</button><button type="button" id="next">next</button></div>
<h2>Sizes and prices</h2>
<ul class="sizes" id="sizes"></ul>
<h2>Buy</h2>
<div id="buy"></div>
</div>
</main>
<script>
const P={js};
const STORE={json.dumps(design['store'], ensure_ascii=False)};
let ki={sel},ci=0,pi=0;
const $=id=>document.getElementById(id);
function el(tag,attrs,text){{const e=document.createElement(tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}}
function draw(){{
  const p=P[ki],c=p.colors[ci],n=c.images.length,one=p.colors.length===1;
  if(n){{$('img').src=c.images[pi];$('img').alt=p.title+(c.name!=='One colour'?' in '+c.name:'')+', picture '+(pi+1)+' of '+n;}}
  $('count').textContent=p.kind+(c.name!=='One colour'?', '+c.name:'')+', picture '+(n?pi+1:0)+' of '+n+'. Tap it for the next one.';
  document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.k===ki)));
  const cg=$('colors');cg.replaceChildren();
  $('colorgroup').hidden=one&&c.name==='One colour';
  if(one){{cg.appendChild(el('p',{{}},c.name));}}
  else p.colors.forEach((col,i)=>{{const b=el('button',{{type:'button','aria-pressed':String(i===ci)}},col.name);b.onclick=()=>{{ci=i;pi=0;draw();}};cg.appendChild(b);}});
  $('sizes').replaceChildren(...c.sizes.map(([z,price])=>el('li',{{}},z+'  '+price)));
  const buy=$('buy');buy.replaceChildren();
  if(p.open){{
    buy.appendChild(el('p',{{}})).appendChild(el('a',{{class:'buy',href:p.link,rel:'noopener'}},'Buy the '+p.kind.toLowerCase()+' at the '+STORE+' store'));
    buy.appendChild(el('p',{{class:'note'}},'Made to order. Printify prints it, ships it and takes the payment.'));
  }}else{{
    buy.appendChild(el('p',{{}},"Not for sale yet. The "+STORE+" store isn't taking orders, so its page says coming soon."));
    buy.appendChild(el('p',{{}})).appendChild(el('a',{{class:'buy',href:p.link,rel:'noopener'}},'See it in the '+STORE+' store'));
  }}
  const path='/shop/'+p.slug+'/';
  if(location.pathname!==path&&history.replaceState)history.replaceState(null,'',path);
  document.title=p.title+' | shop';
}}
function step(d){{const n=P[ki].colors[ci].images.length;if(n){{pi=(pi+d+n)%n;draw();}}}}
document.querySelectorAll('#kinds button').forEach(b=>b.onclick=()=>{{ki=+b.dataset.k;ci=0;pi=0;draw();}});
$('pic').onclick=()=>step(1);$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
document.addEventListener('keydown',e=>{{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);}});
draw();
</script>
<noscript><p><a href="{E(p0['link'])}">Open it in the {store} store</a></p></noscript>
</body>
</html>
"""

def index_page(designs):
    url = 'https://opposite.city/shop/'
    first = next((first_image(d['products'][0]) for d in designs), '')
    h = [head('shop | opposite.city', 'Things to wear and hang from the Opposite City stores, printed to order.', first, url)]
    h.append("""<style>
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,240px),1fr));gap:22px 14px;margin:0 0 10px}
.grid a{text-decoration:none;display:block}
.grid img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;margin:0 0 6px}
.grid .t{text-decoration:underline;font-weight:700;overflow-wrap:anywhere}
</style>
</head>
<body>
<p class="top"><a href="/">opposite.city</a></p>
<h1>shop</h1>
<p>One square for each design. Open it to pick tee, tote or poster, then colour and size. Printed to order and shipped by Printify.</p>""")
    stores = []
    for d in designs:
        if d['store'] not in stores: stores.append(d['store'])
    for s in stores:
        ds = [d for d in designs if d['store'] == s]
        h.append(f'<h2>{E(s)}, {len(ds)} design{"s" if len(ds) != 1 else ""}</h2>')
        if not OPEN(s):
            h.append("<p>Not taking orders yet, so every design here is coming soon.</p>")
        h.append('<div class="grid">')
        for d in ds:
            p0 = d['products'][0]
            kinds = ', '.join(p['kind'].lower() for p in d['products'])
            lo = min(low(p) for p in d['products'])
            h.append(f'<a href="/shop/{E(p0["slug"])}/"><img src="{E(first_image(p0))}" alt="{E(d["title"])}" loading="lazy">'
                     f'<span class="t">{E(d["title"])}</span><br>{E(kinds)}, from {dollars(lo)}</a>')
        h.append('</div>')
    if not designs:
        h.append('<p>Nothing is for sale right now.</p>')
    h.append('</body>\n</html>\n')
    return '\n'.join(h)

def main():
    items = DATA['items']
    slugs = [i['slug'] for i in items]
    assert len(slugs) == len(set(slugs)), 'two items share a slug'
    designs = group(items)
    for d in designs:
        for i, p in enumerate(d['products']):
            out = SHOP / p['slug']
            out.mkdir(exist_ok=True)
            (out / 'index.html').write_text(product_page(d, i))
    for it in items:
        if it.get('gone'):
            out = SHOP / it['slug']
            out.mkdir(exist_ok=True)
            (out / 'index.html').write_text(gone_page(it))
    (SHOP / 'index.html').write_text(index_page(designs))
    print(f"built shop/: {len(designs)} designs, {len(items)} product pages")

if __name__ == '__main__':
    main()
