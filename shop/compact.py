"""Turn the Printify item listing (shoppositecity scripts/items.mjs output) into shop/items.json.
usage: python3 -I compact.py LISTING.json [OLD shop/items.json] > shop/items.json
Keeps each item's slug once given, so its page address never changes."""
import json, re, sys
src, prev = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
d = json.load(open(src))
def whole(d):
    """Products share a few dozen size-and-price tables, so the file keeps each once in d['sizes'] and a colour holds its number."""
    for i in d['items']:
        for c in i.get('colors', []):
            if isinstance(c['sizes'], int): c['sizes'] = d['sizes'][c['sizes']]
    return d

old = {}
if prev:
    try:
        for it in whole(json.load(open(prev)))['items']:
            old[it['printify_id']] = it
    except FileNotFoundError:
        pass
STORE = {'oppositecity': 'Opposite City', 'legalizepenalties': 'LEGALIZE PENALTIES'}
ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL']
def norm_size(z):
    return re.sub(r'\s*["″]', '″', z) if z else z
def size_key(z):
    if z in ORDER:
        return (0, ORDER.index(z), 0)
    m = re.match(r'([\d.]+)″ x ([\d.]+)″', z or '')
    if m:
        a, b = float(m.group(1)), float(m.group(2))
        return (1, a * b, a)
    return (2, 0, z or '')
def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
items, used = [], {i['slug'] for i in old.values()}
for s in d['shops']:
    store = STORE.get(s['title'].strip(), s['title'].strip())
    for p in s['products']:
        link = (p.get('external') or {}).get('handle') or ''
        if not p.get('visible') or not re.match(r'^https://[a-z0-9-]+\.printify\.me/product/\d+$', link):
            continue
        vals = {}
        for o in p['options']:
            for v in o['values']:
                vals[v['id']] = (o['type'], v)
        colors = {}
        vcolor = {}
        for v in p['variants']:
            if v.get('is_available') is False:
                continue
            c = z = None
            for oid in v['options']:
                typ, val = vals.get(oid, (None, None))
                if typ == 'color': c = val
                elif typ == 'size': z = val['title']
            name = c['title'] if c else 'One colour'
            vcolor[v['id']] = name
            col = colors.setdefault(name, {'name': name, 'hex': ((c or {}).get('colors') or ['#ffffff'])[0], 'sizes': {}, 'images': []})
            col['sizes'][norm_size(z) or 'One size'] = v['price']
        for img in p['images']:
            u = img['src']
            if not u.startswith('https://images-api.printify.com/'):
                continue
            for vid in img.get('variant_ids') or []:
                if vid in vcolor:
                    lst = colors[vcolor[vid]]['images']
                    if u not in lst:
                        (lst.insert(0, u) if img.get('is_default') and not lst else lst.append(u))
                    break
        cols = []
        for c in colors.values():
            c['sizes'] = [{'size': k, 'cents': c['sizes'][k]} for k in sorted(c['sizes'], key=size_key)]
            # One picture per camera view (posters repeat each view for every size).
            seen, imgs = set(), []
            for u in c['images']:
                m = re.search(r'camera_label=([^&]+)', u)
                k = m.group(1) if m else u
                if k not in seen:
                    seen.add(k); imgs.append(u)
            # GitHub refuses files over 100 MB, so keep the list slim (Dec 31 the file reached
            # 158 MB and refreshes stopped): the first colour keeps up to 8 views, every other
            # colour its front view, and the file name in each picture address is shortened
            # (the picture server ignores it).
            imgs = [re.sub(r'/[^/?]+\.jpg\?', '/m.jpg?', u) for u in imgs]
            c['images'] = imgs[:8] if not cols else imgs[:1]
            cols.append(c)
        if p['id'] in old:
            slug = old[p['id']]['slug']
        else:
            base = slugify(p['title']) or p['id'][:8]
            slug, n = base, 2
            while slug in used:
                slug = f'{base}-{n}'; n += 1
            used.add(slug)
        items.append({
            'slug': slug, 'printify_id': p['id'], 'store': store, 'blueprint_id': p.get('blueprint_id'),
            'title': p['title'], 'description': re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', p['description'] or '')).strip(),
            'tags': p['tags'], 'link': link, 'colors': cols,
            'first_seen': old.get(p['id'], {}).get('first_seen', d['generated_at']),
        })
live = {i['printify_id'] for i in items}
for pid, it in old.items():
    if pid not in live:
        it = dict(it); it['gone'] = True
        it['colors'] = [dict(c, images=[re.sub(r'/[^/?]+\.jpg\?', '/m.jpg?', u) for u in c['images'][:1]]) for c in it.get('colors', [])[:1]]
        items.append(it)
table, number = [], {}
for it in items:
    for c in it.get('colors', []):
        k = json.dumps(c['sizes'])
        if k not in number:
            number[k] = len(table); table.append(c['sizes'])
        c['sizes'] = number[k]
print(json.dumps({'generated_at': d['generated_at'], 'sizes': table, 'items': items}, ensure_ascii=False, separators=(',', ':')))
