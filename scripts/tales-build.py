"""Build opposite.city/shop/tales/: every folk tale type and motif that is for sale, on one searchable page.

    python3 -I scripts/tales-build.py LINE.json ENTRIES.jsonl OUTPUT_FOLDER

LINE.json is ITEMS-line.json from the shop repo's scripts/items.mjs: the "index line", hundreds of
thousands of products, too many for shop/items.json (GitHub refuses files over 100 MB) or for a page each.
ENTRIES.jsonl is the shop repo's bulk/entries.jsonl, the words of every entry.
Writes, in OUTPUT_FOLDER:
  words.json   every entry: [number, words] for a motif, [number, title, plot] for a tale type
  sale.json    how many objects each entry is on, in the order of words.json
  d/NNN.json   for 200 entries each: object -> [store product number, picture, lowest price in cents]
The tale types' first tees, totes, posters and leggings are in shop/items.json and are added from there.
The shop feed runs this on every refresh and puts the folder on the branch tales-data, replacing what was
there, so the repo does not grow with every batch. The page reads that branch; the copy in shop/tales/ is
only what it falls back on.
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
STEP = 200
LINK = re.compile(r'^https://oppositecity\.printify\.me/product/(\d+)$')
PIC = re.compile(r'^https://images-api\.printify\.com/mockup/(\w+/\d+/\d+)/.*?[?&]camera_label=([\w-]+)')

def whole(d):
    """Products share a few dozen size-and-price tables, so the file keeps each once in d['sizes'] and a colour holds its number."""
    for i in d['items']:
        for c in i.get('colors', []):
            if isinstance(c['sizes'], int): c['sizes'] = d['sizes'][c['sizes']]
    return d

def write(path, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    if not path.exists() or path.read_text() != text:
        path.write_text(text)

def main():
    line = json.loads(pathlib.Path(sys.argv[1]).read_text())
    OUT = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else ROOT / 'shop' / 'tales'
    (OUT / 'd').mkdir(parents=True, exist_ok=True)
    rows = [json.loads(l) for l in open(sys.argv[2])]
    write(OUT / 'words.json', [['ATU ' + e['c'], e['t'], e.get('p', '')] if e['k'] == 'tale' else [e['c'], e['t']] for e in rows])
    words = json.loads((OUT / 'words.json').read_text())
    at = {w[0]: i for i, w in enumerate(words)}
    sale = [{} for _ in words]
    lost = 0
    def add(title, link, pic, cents):
        nonlocal lost
        name, _, obj = title.rpartition(' — ')
        bits = name.split(' ')
        i = at.get(' '.join(bits[:2]) if bits[0] == 'ATU' else bits[0])
        m, p = LINK.match(link or ''), PIC.match(pic or '')
        if i is None or not m or not obj:
            lost += 1
            return
        # the newest product of an object wins: numbers only go up
        if obj not in sale[i] or int(m[1]) > sale[i][obj][0]:
            sale[i][obj] = [int(m[1]), f'{p[1]}/{p[2]}' if p else '', cents]
    for it in whole(json.loads((ROOT / 'shop' / 'items.json').read_text()))['items']:
        if 'family:tale types' in it['tags'] and not it.get('gone'):
            c = it['colors'][0]
            add(it['title'], it['link'], (c['images'] or [''])[0], min(z['cents'] for k in it['colors'] for z in k['sizes']))
    for p in line:
        if p.get('visible'):
            add(p['title'], p['link'], p['image'], p['from'])
    for n in range(0, len(words), STEP):
        write(OUT / 'd' / f'{n // STEP}.json', sale[n:n + STEP])
    write(OUT / 'sale.json', [len(s) for s in sale])
    print(f'tales: {sum(1 for s in sale if s)} of {len(words)} entries for sale, {sum(map(len, sale))} products, {lost} not placed')

if __name__ == '__main__':
    main()
