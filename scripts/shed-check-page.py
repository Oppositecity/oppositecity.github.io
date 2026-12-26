#!/usr/bin/env python3
"""Headless check of shed/. Serves the repo, opens the page at phone and laptop
sizes, and checks: no console errors; one column per token of the text; every
word of the text sits on one line; the page itself never scrolls sideways (only
the weave does); the opening word is in view with its numbers read out; a
column word swaps into the text and undo puts it back; a lens colours words
only in its family's colour. With --model it presses begin (GPT-2 small from
Hugging Face), reads a short text, compares the browser's fields with the
numpy reference (scripts/lm_ref.py), swaps a word and compares the re-read
fields too.

  python3 scripts/shed-check-page.py OUT_DIR [--model]

Writes OUT_DIR/shed-report.md and screenshots. Exit 1 on any failure."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8766/shed/'
FAMILY = {'rgb(255, 138, 101)', 'rgb(255, 225, 77)', 'rgb(77, 217, 255)', 'rgb(140, 255, 106)', 'rgb(201, 155, 255)', 'rgb(255, 122, 209)'}
lines, fails = [], 0


def note(s):
    print(s); lines.append(s)


def fail(s):
    global fails
    fails += 1; note('FAIL: ' + s)


SHAPE = """() => { const S = window.__shed, cols = [...document.querySelectorAll('#cols .col')], wv = document.getElementById('weave');
  const tops = new Set(cols.map(c => Math.round(c.querySelector('.tw').getBoundingClientRect().top)));
  const on = document.querySelector('#cols .col.on'), r = on ? on.getBoundingClientRect() : null, w = wv.getBoundingClientRect();
  return { n: cols.length, ids: S.doc.ids.length, tops: tops.size, hscroll: document.documentElement.scrollWidth - innerWidth,
           onVisible: !!r && r.left >= w.left - 1 && r.right <= w.right + 1, stale: document.querySelectorAll('#cols .col.stale').length,
           read: document.getElementById('read').textContent, risks: document.getElementById('risks').textContent,
           text: S.doc.text, undo: S.undo }; }"""


def shape(pg, label):
    g = pg.evaluate(SHAPE)
    note('%s: %d columns for %d tokens; %s' % (label, g['n'], g['ids'] - 1, g['read'].split('\n')[0][:160]))
    if g['n'] != g['ids'] - 1: fail('%s: %d columns for %d tokens' % (label, g['n'], g['ids'] - 1))
    if g['tops'] != 1: fail('%s: the words of the text sit on %d different lines' % (label, g['tops']))
    if g['hscroll'] > 0: fail('%s: the page scrolls sideways by %dpx' % (label, g['hscroll']))
    return g


with sync_playwright() as p:
    b = p.chromium.launch()
    for name, kw in (('phone', dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)),
                     ('laptop', dict(viewport={'width': 1280, 'height': 800}))):
        c = b.new_context(**kw); pg = c.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:200]))
        pg.goto(URL, wait_until='load')
        pg.wait_for_function('window.__shed && document.querySelectorAll("#cols .col").length > 5', timeout=20000)
        pg.wait_for_timeout(400)
        g = shape(pg, name + ' open')
        if not g['onVisible']: fail(name + ': the opening word is not in view in the weave')
        if 'stood at rank' not in g['read']: fail(name + ': no numbers read out for the opening word')
        if 'took risks' not in g['risks']: fail(name + ': no risk list')
        note(name + ' risks: ' + g['risks'][:200])
        pg.screenshot(path='%s/shed-%s-open.png' % (out, name), full_page=True)
        # swap a word in from a column, then undo
        before = g['text']
        pg.click('#cols .col[data-slot="3"] .alt')
        pg.wait_for_timeout(200)
        g2 = pg.evaluate(SHAPE)
        if g2['text'] == before: fail(name + ': the swap did not change the text')
        if g2['stale'] < 1: fail(name + ': after a swap no column waits for re-reading')
        if not pg.is_visible('#begin.need'): fail(name + ': after a swap the begin button is not offered')
        note('%s swap: %r, %d columns wait for re-reading' % (name, g2['text'][:50], g2['stale']))
        pg.click('#undo'); pg.wait_for_timeout(200)
        if pg.evaluate(SHAPE)['text'] != before: fail(name + ': undo did not restore the text')
        # colour by a lens
        pg.select_option('#lens', 'concreteness')
        pg.wait_for_function("document.getElementById('lensNote').textContent.startsWith('Coloured')", timeout=30000)
        pg.select_option('#lens', 'concreteness'); pg.wait_for_timeout(300)
        cols = pg.evaluate("() => [...new Set([...document.querySelectorAll('#cols .alt, #cols .tw')].map(e => e.style.color).filter(Boolean))]")
        note('%s lens: colours %s' % (name, cols))
        if not cols: fail(name + ': the lens coloured nothing')
        bad = [x for x in cols if x not in FAMILY]
        if bad: fail(name + ': colours outside the lens families: %s' % bad)
        pg.screenshot(path='%s/shed-%s-lens.png' % (out, name), full_page=True)
        if errs: fail(name + ': console errors: ' + ' | '.join(errs[:4]))
        c.close()

    if '--model' in sys.argv:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import lm_ref, tiktoken
        text = 'The old man looked out at the sea.'
        model = lm_ref.GPT2(os.path.join(os.environ.get('LM_CACHE'), 'model.safetensors'), 12)
        c = b.new_context(viewport={'width': 1280, 'height': 800}); pg = c.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:200]))
        pg.goto(URL, wait_until='load')
        pg.wait_for_function('window.__shed && document.querySelectorAll("#cols .col").length > 5', timeout=20000)
        pg.click('#ownB'); pg.fill('#ownText', text); pg.click('#readOwn')
        pg.wait_for_selector('#begin.need', timeout=10000)
        pg.click('#begin')
        pg.wait_for_function("!window.__shed.reading && window.__shed.doc.text === %r && window.__shed.doc.fields.every(f => f)" % text, timeout=1800000, polling=2000)

        def compare(label):
            got = pg.evaluate("() => window.__shed.doc.fields.map(f => ({top: Array.from(f.top.slice(0, 10)), ps: Array.from(f.ps.slice(0, 10))}))")
            ids = pg.evaluate("() => window.__shed.doc.ids")
            ref = lm_ref.fields(model, ids, 10)[:len(ids) - 1]
            if len(got) != len(ref): fail('%s: browser gave %d fields, numpy %d' % (label, len(got), len(ref)))
            worst = 0
            for t, (a, r) in enumerate(zip(got, ref)):
                if a['top'] != r['top']: fail('%s field %d: top ids %s vs numpy %s' % (label, t, a['top'][:5], r['top'][:5]))
                worst = max([worst] + [abs(x - y) for x, y in zip(a['ps'], r['ps'])])
            note('%s: %d fields against numpy, chances agree to %.1e' % (label, len(got), worst))
            if worst > 1e-4: fail('%s: chances differ by %.2g' % (label, worst))
            return ids

        ids0 = compare('read')
        if ids0[1:] != tiktoken.get_encoding('gpt2').encode(text): fail('the browser tokenised the text differently from tiktoken')
        shape(pg, 'model read')
        pg.screenshot(path='%s/shed-model-read.png' % out, full_page=True)
        pg.click('#cols .col[data-slot="2"] .alt')
        pg.wait_for_function("!window.__shed.reading && window.__shed.doc.fields.every(f => f) && document.querySelectorAll('#cols .col.stale').length === 0", timeout=600000, polling=1000)
        ids1 = compare('after the swap')
        if ids1 == ids0: fail('the swap did not change the ids')
        note('swap: ' + pg.evaluate('window.__shed.doc.text'))
        shape(pg, 'model swap')
        pg.screenshot(path='%s/shed-model-swap.png' % out, full_page=True)
        if errs: fail('model run: console errors: ' + ' | '.join(errs[:4]))
        c.close()
    b.close()

note('shed page check: ' + ('FAILED' if fails else 'passed'))
open(os.path.join(out, 'shed-report.md'), 'w').write('\n'.join('- ' + l for l in lines) + '\n')
sys.exit(1 if fails else 0)
