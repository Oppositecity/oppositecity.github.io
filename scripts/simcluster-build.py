"""Build opposite.city/simcluster/ from shop/items.json: the simcluster ciphers and lists,
each with what it does to the word. scripts/shop-refresh.py runs this after every refresh,
so new shirts add themselves. No other copy on the page (owner, 2026-12-26)."""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOES = {'riffle': 'riffled', 'substitution': 'substituted', 'swaps': 'swapped', 'rot13': 'rotated', 'sheet of ciphers': 'all four',
        'the list': 'rearranged thirteen times', 'sheet of fifteen': 'rearranged fifteen times', 'all 96': 'rearranged ninety-six times', 'sheet of ninety-six': 'rearranged ninety-six times'}
# The owner, 2026-12-26: "just ciphers and lists for now". Black tees, in this order; the other
# anagrams, white tees and posters stay on the shop's simcluster shelf.
FEW = ['cults me, sir', 'cult misers', 'litmus recs', 'Clem is rust']  # "maybe few anagrams are okay", same day
# "lead with riffled its best and all transformations", same day: riffle, the other ciphers, the
# checkerboards, the lists, the few anagrams. Raunchy ones have a page of their own, simcluster/raunchy/.
CIPHERS = ['riffle', 'substitution', 'swaps', 'rot13', 'sheet of ciphers']
BLOCKS = ['sheet of fifteen', 'sheet of ninety-six']
LISTS = ['the list', 'all 96']
SHOW = CIPHERS + BLOCKS + LISTS + FEW
RAUNCHY = re.compile(r"slut|\bcums?\b|\bclit|smut|\blust", re.I)
# Asked for by buyers, 2026-12-26: hoodies, tanks and shorts follow the tees, on the same page.
KINDS = {6: ('tee', ''), 77: ('hoodie', ', hoodie'), 500: ('gym tank', ', gym tank'), 18: ('racerback tank', ', racerback tank'), 947: ('leggings', ', leggings'), 1110: ('booty shorts', ', booty shorts')}
DOES['across the ass'], DOES['every which way'] = 'across the ass', 'every which way'
SHOW += ['muscle stir', 'every which way', 'across the ass']
NO_TEE = {'muscle stir'}  # shown as tanks; its tee stays on the shop shelf
assert set(DOES) <= set(SHOW)
esc = html.escape

def whole(d):
    """Products share a few dozen size-and-price tables, so the file keeps each once in d['sizes'] and a colour holds its number."""
    for i in d['items']:
        for c in i.get('colors', []):
            if isinstance(c['sizes'], int): c['sizes'] = d['sizes'][c['sizes']]
    return d

def main():
    rows, raunchy = [], []
    for i in whole(json.loads((ROOT / 'shop' / 'items.json').read_text()))['items']:
        key = i['title'].partition(' — ')[0].removeprefix('simcluster: ')
        if not (key in SHOW or RAUNCHY.search(key) and not key.endswith(', on white')) or not i['title'].startswith('simcluster: ') or i['blueprint_id'] not in KINDS or i['blueprint_id'] == 6 and key in NO_TEE or i.get('gone') or not i.get('link'): continue
        pics = [u for c in i['colors'] for u in c['images']]
        if not pics: continue
        noun, more = KINDS[i['blueprint_id']]; at = list(KINDS).index(i['blueprint_id']) * 100
        view = 'person-back' if noun == 'booty shorts' else 'front'  # the word is on the back
        pic = next((u for u in pics if 'camera_label=' + view in u), pics[0])
        cents = min(z['cents'] for c in i['colors'] for z in c['sizes'])
        (rows if key in SHOW else raunchy).append((at + (SHOW.index(key) if key in SHOW else 0), key.lower(), f'<a href="{esc(i["link"])}"><img src="{esc(pic)}" width="1200" height="1200" loading="lazy" alt="Black {noun}: simcluster, {esc(DOES.get(key, key))}"><span>{DOES.get(key, "rearranged")}{more}</span> <span>${cents/100:.2f}</span></a>'))
    for where, r in (('simcluster', rows), ('simcluster/raunchy', raunchy)):
        r.sort()
        p = ROOT / where / 'index.html'
        s = p.read_text()
        a, b = s.index('<!-- SHIRTS:BEGIN -->') + len('<!-- SHIRTS:BEGIN -->'), s.index('<!-- SHIRTS:END -->')
        p.write_text(s[:a] + '\n' + '\n'.join(x[2] for x in r) + '\n' + s[b:])
        print(f'{len(r)} on {where}/')

if __name__ == '__main__':
    main()
