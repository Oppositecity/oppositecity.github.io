"""Refresh opposite.city/shop/ from the live Printify Pop-Up Stores, in one command.

    python3 -I scripts/shop-refresh.py

Needs the gh CLI with access to Oppositecity/shoppositecity (the private shop
repo that holds the Printify key). It runs that repo's catalog workflow on the
items/list branch with deep = items, which lists every published product in
every store into its run log; reads the list from the log; turns it into
shop/items.json with shop/compact.py (every product keeps its slug and address);
writes shop/legalize-penalties.json (that store's items, for its game);
then builds the pages with scripts/shop-build.py and updates sitemap.xml.
Commit and open a pull request afterwards as usual.

    python3 -I scripts/shop-refresh.py --listing ITEMS.json

skips the run and builds from a listing already made (the shop repo's
shop-feed workflow does this after every batch and pushes the result here).
"""
import json, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPO = 'Oppositecity/shoppositecity'

def gh(*args):
    return subprocess.run(['gh', 'api', *args], check=True, capture_output=True, text=True).stdout

def main():
    if '--listing' in sys.argv:
        return build(pathlib.Path(sys.argv[sys.argv.index('--listing') + 1]).read_text())
    before = json.loads(gh(f'repos/{REPO}/actions/workflows/catalog.yml/runs?branch=items/list&per_page=1'))
    last = before['workflow_runs'][0]['id'] if before['workflow_runs'] else 0
    gh('-X', 'POST', f'repos/{REPO}/actions/workflows/catalog.yml/dispatches', '-f', 'ref=items/list', '-f', 'inputs[deep]=items')
    run = None
    for _ in range(80):
        time.sleep(10)
        r = json.loads(gh(f'repos/{REPO}/actions/workflows/catalog.yml/runs?branch=items/list&per_page=1'))['workflow_runs']
        if r and r[0]['id'] != last and r[0]['status'] == 'completed':
            run = r[0]; break
    if not run or run['conclusion'] != 'success':
        sys.exit(f'listing run did not succeed: {run and run["conclusion"]}')
    job = json.loads(gh(f'repos/{REPO}/actions/runs/{run["id"]}/jobs'))['jobs'][0]['id']
    log = gh(f'repos/{REPO}/actions/jobs/{job}/logs')
    m = re.search(r'===ITEMS===\s*\n(?:\S+ )?(\{.*?\})\s*\n\S* ?===END===', log, re.S)
    if not m:
        sys.exit('no item list in the run log')
    build(m.group(1))

def whole(d):
    """Products share a few dozen size-and-price tables, so the file keeps each once in d['sizes'] and a colour holds its number."""
    for i in d['items']:
        for c in i.get('colors', []):
            if isinstance(c['sizes'], int): c['sizes'] = d['sizes'][c['sizes']]
    return d

def build(text):
    listing = ROOT / 'shop' / '.listing.json'
    listing.write_text(text)
    out = subprocess.run([sys.executable, '-I', str(ROOT / 'shop' / 'compact.py'), str(listing), str(ROOT / 'shop' / 'items.json')],
                         check=True, capture_output=True, text=True).stdout
    listing.unlink()
    new = whole(json.loads(out))
    old = json.loads((ROOT / 'shop' / 'items.json').read_text())
    slim = 'sizes' in old
    old = whole(old)
    if slim and new['items'] == old['items']:     # nothing new: keep the old date, so an hourly refresh does not commit 80 MB for it
        new['generated_at'] = old['generated_at']
        out = (ROOT / 'shop' / 'items.json').read_text()
    (ROOT / 'shop' / 'items.json').write_text(out)
    # the LEGALIZE PENALTIES game reads only its own store's shirts: a small file, not the whole shop
    lp = [i for i in new['items'] if i.get('store') == 'LEGALIZE PENALTIES']
    (ROOT / 'shop' / 'legalize-penalties.json').write_text(json.dumps({'items': lp}, separators=(',', ':')))
    subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'shop-build.py')], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'simcluster-build.py')], check=True)
    items = json.loads(out)['items']
    sm = ROOT / 'sitemap.xml'
    s = re.sub(r'  <url><loc>https://opposite\.city/shop/[^<]*</loc></url>\n', '', sm.read_text())
    add = '  <url><loc>https://opposite.city/shop/</loc></url>\n  <url><loc>https://opposite.city/shop/tales/</loc></url>\n' + ''.join(
        f'  <url><loc>https://opposite.city/shop/{i["slug"]}/</loc></url>\n' for i in items if not i.get('gone'))
    sm.write_text(s.replace('</urlset>', add + '</urlset>'))
    print(f'{len(items)} products in shop/items.json')

if __name__ == '__main__':
    main()
