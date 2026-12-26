"""Build opposite.city/simcluster/ from shop/items.json: every simcluster product on sale,
each with what it does to the word. scripts/shop-refresh.py runs this after every refresh,
so new shirts add themselves. No other copy on the page (owner, 2026-12-26)."""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOES = {'riffle': 'riffled', 'substitution': 'substituted', 'swaps': 'swapped', 'rot13': 'rotated', 'sheet of ciphers': 'all four',
        'the list': 'rearranged thirteen times', 'sheet of fifteen': 'rearranged fifteen times', 'all 96': 'rearranged ninety-six times', 'sheet of ninety-six': 'rearranged ninety-six times'}
FIRST = ['cults me, sir', 'cult misers', 'riffle', 'Clem is rust', 'cum listers', 'litmus recs', 'sheet of fifteen', 'lust me, Cris', 'rot13', 'let scum, sir', 'crime sluts', 'all 96',
         'Milt recs us', 'cruel mists', 'cum stir, Les', 'substitution', "it's me, curls", 'slicer smut', 'the list', 'curls me, sit', 'melt us, Cris', 'must slicer', 'swaps', 'scrum it, Les',
         'sheet of ciphers', 'cum, let sirs', 'let us scrim', 'rustic elms', 'cut elms, sir', 'I smelt crus', 'curt smiles', 'I truss Clem', 'crime lusts', 'let Cris sum', 'crust slime', 'me slut, Cris']
RAUNCHY = re.compile(r'slut|\bcums?\b|\bclit|smut|lust', re.I)
esc = html.escape

def main():
    rows = []
    for i in json.loads((ROOT / 'shop' / 'items.json').read_text())['items']:
        base, _, kind = i['title'].partition(' — ')
        if not base.startswith('simcluster: ') or i.get('gone') or not i.get('link'): continue
        name = base[12:]; white = name.endswith(', on white'); key = name.removesuffix(', on white')
        poster = i['blueprint_id'] == 282
        pics = [u for c in i['colors'] for u in c['images']]
        if not pics: continue
        pic = next((u for u in pics if 'camera_label=front' in u), pics[0])
        words = len(key.split())
        groups = ['posters'] if poster else ['white'] if white else []
        groups.append(('lists' if key in ('the list', 'all 96') or key == 'sheet of fifteen' or key == 'sheet of ninety-six' else 'ciphers') if key in DOES else 'three words' if words == 3 else 'two words')
        if RAUNCHY.search(key): groups.append('raunchy')
        cents = min(z['cents'] for c in i['colors'] for z in c['sizes'])
        rank = (FIRST.index(key) if key in FIRST else 500) + (1000 if white else 0) + (2000 if poster else 0)
        does = DOES.get(key, 'rearranged') + (', on a poster' if poster else '')
        rows.append((rank, key.lower(), f'<a href="{esc(i["link"])}" data-g="{esc("|".join(groups))}" data-k="{esc(re.sub("[^a-z0-9 ]", "", key.lower()))}"><img src="{esc(pic)}" width="1200" height="1200" loading="lazy" alt="{esc(("Poster" if poster else "White tee" if white else "Black tee") + ": simcluster, " + (DOES.get(key) or key))}"><span>{does}</span> <span>{"from " if poster else ""}${cents/100:.2f}</span></a>'))
    rows.sort()
    p = ROOT / 'simcluster' / 'index.html'
    s = p.read_text()
    a, b = s.index('<!-- SHIRTS:BEGIN -->') + len('<!-- SHIRTS:BEGIN -->'), s.index('<!-- SHIRTS:END -->')
    p.write_text(s[:a] + '\n' + '\n'.join(r[2] for r in rows) + '\n' + s[b:])
    print(f'{len(rows)} on the simcluster page')

if __name__ == '__main__':
    main()
