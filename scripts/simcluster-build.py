"""Build opposite.city/simcluster/ from shop/items.json: the simcluster ciphers and lists,
each with what it does to the word. scripts/shop-refresh.py runs this after every refresh,
so new shirts add themselves. No other copy on the page (owner, 2026-12-26)."""
import html, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOES = {'riffle': 'riffled', 'substitution': 'substituted', 'swaps': 'swapped', 'rot13': 'rotated', 'sheet of ciphers': 'all four',
        'the list': 'rearranged thirteen times', 'sheet of fifteen': 'rearranged fifteen times', 'all 96': 'rearranged ninety-six times', 'sheet of ninety-six': 'rearranged ninety-six times'}
# The owner, 2026-12-26: "just ciphers and lists for now". Black tees, in this order; the other
# anagrams, white tees and posters stay on the shop's simcluster shelf.
FEW = ['cults me, sir', 'cult misers', 'litmus recs', 'Clem is rust']  # "maybe few anagrams are okay", same day
# "blocks then ciphers then lists then anagrams", same day. Blocks are the checkerboards.
BLOCKS = ['sheet of fifteen', 'sheet of ninety-six', 'sheet of ciphers']
CIPHERS = ['riffle', 'substitution', 'swaps', 'rot13']
LISTS = ['the list', 'all 96']
SHOW = BLOCKS + CIPHERS + LISTS + FEW
assert set(DOES) <= set(SHOW)
esc = html.escape

def main():
    rows = []
    for i in json.loads((ROOT / 'shop' / 'items.json').read_text())['items']:
        key = i['title'].partition(' — ')[0].removeprefix('simcluster: ')
        if key not in SHOW or not i['title'].startswith('simcluster: ') or i['blueprint_id'] != 6 or i.get('gone') or not i.get('link'): continue
        pics = [u for c in i['colors'] for u in c['images']]
        if not pics: continue
        pic = next((u for u in pics if 'camera_label=front' in u), pics[0])
        cents = min(z['cents'] for c in i['colors'] for z in c['sizes'])
        rows.append((SHOW.index(key), key, f'<a href="{esc(i["link"])}"><img src="{esc(pic)}" width="1200" height="1200" loading="lazy" alt="Black tee: simcluster, {esc(DOES.get(key, key))}"><span>{DOES.get(key, "rearranged")}</span> <span>${cents/100:.2f}</span></a>'))
    rows.sort()
    p = ROOT / 'simcluster' / 'index.html'
    s = p.read_text()
    a, b = s.index('<!-- SHIRTS:BEGIN -->') + len('<!-- SHIRTS:BEGIN -->'), s.index('<!-- SHIRTS:END -->')
    p.write_text(s[:a] + '\n' + '\n'.join(r[2] for r in rows) + '\n' + s[b:])
    print(f'{len(rows)} on the simcluster page')

if __name__ == '__main__':
    main()
