#!/usr/bin/env python3
"""Headless check of loom/ (loom/BRIEF.md, "How to work"). Serves the repo,
opens the page at phone and laptop sizes, and checks: no console errors; the
field is drawn with no word over another and none off the screen; the taken
word is drawn; a lens orders the field. With --model it also presses begin
(GPT-2 small from Hugging Face), reads a short text in the browser, and
compares the browser's fields with the numpy reference (scripts/lm_ref.py),
then branches once.

  python3 scripts/loom-check-page.py OUT_DIR [--model]

Writes OUT_DIR/report.md and screenshots. Exit 1 on any failure."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8765/loom/rungs/'
lines, fails = [], 0


def note(s):
    print(s); lines.append(s)


def fail(s):
    global fails
    fails += 1; note('FAIL: ' + s)


GEOM = """() => { const L = window.__loom, P = L.placed, bad = [];
  for (const b of P) if (b.x < 0 || b.y < 0 || b.x + b.w > L.W || b.y + b.h > L.H) bad.push('off screen: ' + b.text);
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j];
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) bad.push('overlap: ' + a.text + ' / ' + b.text); }
  const words = P.filter(b => b.kind === 'word');
  return { bad, n: words.length, entries: L.field && L.field.entries ? L.field.entries.length : 0, unit: L.field && L.field.unit, taken: words.some(b => b.e.taken), line: document.getElementById('line').textContent,
           colours: [...new Set(words.map(b => b.colour))], hscroll: document.documentElement.scrollWidth - innerWidth }; }"""


def geom(pg, label, want_taken=True):
    g = pg.evaluate(GEOM)
    note('%s: %d words drawn; %s' % (label, g['n'], g['line']))
    if g['bad']: fail('%s: %s' % (label, '; '.join(g['bad'][:5])))
    if g['unit'] == 'probability' or g['unit'] is None:
        if g['n'] < 10: fail('%s: only %d words drawn' % (label, g['n']))
    elif g['n'] < g['entries']:
        fail('%s: %d of %d entries drawn' % (label, g['n'], g['entries']))  # few entries: every one must fit
    if want_taken and not g['taken']: fail('%s: the taken word is not drawn' % label)
    if g['hscroll'] > 0: fail('%s: the page scrolls sideways by %dpx' % (label, g['hscroll']))
    return g


FAMILY = {'#ff8a65', '#ffe14d', '#4dd9ff', '#8cff6a', '#c99bff', '#ff7ad1'}


def seme(pg, label):
    """SEME-PRISM: the meaning disk ordered by contrast and by drift, and the drift trail.
    Unrated words must stay white; rated ones take a lens-family colour and nothing else."""
    pg.click('#rungs button[data-rung="meaning"]')
    for by in ('contrast', 'drift'):
        pg.select_option('#by', by)
        pg.wait_for_function("(() => { const f = window.__loom.field; return f && !f.loading; })()", timeout=30000)
        pg.wait_for_timeout(300)
        g = geom(pg, '%s meaning by %s' % (label, by), want_taken=True)
        st = pg.evaluate("""() => { const w = window.__loom.placed.filter(b => b.kind === 'word');
          return { rated: w.filter(b => b.score != null).length, unrated: w.filter(b => b.score == null).length,
                   whiteUnrated: w.every(b => b.score != null || b.colour === '#fff'),
                   cols: [...new Set(w.filter(b => b.score > 0).map(b => b.colour))] }; }""")
        note('%s meaning by %s: %d rated, %d unrated' % (label, by, st['rated'], st['unrated']))
        if not st['whiteUnrated']: fail('%s by %s: an unrated word took a colour' % (label, by))
        bad = [c for c in st['cols'] if c not in FAMILY]
        if bad: fail('%s by %s: colours outside the lens families: %s' % (label, by, bad))
        if st['rated'] == 0: fail('%s by %s: no word was rated' % (label, by))
        pg.screenshot(path='%s/%s-meaning-%s.png' % (out, label, by), full_page=True)
    # the folklore rungs read their glosses and titles through SEME-PRISM too
    pg.select_option('#by', 'drift')
    for r in ('motif', 'tale'):
        pg.click('#rungs button[data-rung="%s"]' % r)
        pg.wait_for_function("(() => { const f = window.__loom.field; return f && !f.loading; })()", timeout=30000)
        pg.wait_for_timeout(300)
        st = pg.evaluate("""() => { const w = window.__loom.placed.filter(b => b.kind === 'word');
          return { n: w.length, whiteUnrated: w.every(b => b.score != null || b.colour === '#fff'),
                   cols: [...new Set(w.filter(b => b.score > 0).map(b => b.colour))] }; }""")
        note('%s %s by drift: %d drawn, colours %s' % (label, r, st['n'], st['cols']))
        if not st['whiteUnrated']: fail('%s %s by drift: an unrated entry took a colour' % (label, r))
        bad = [c for c in st['cols'] if c not in FAMILY]
        if bad: fail('%s %s by drift: colours outside the lens families: %s' % (label, r, bad))
    pg.select_option('#by', 'lens')
    pg.click('#rungs button[data-rung="arc"]')
    pg.wait_for_function("(() => { const f = window.__loom.field; return f && !f.loading; })()", timeout=30000)
    pg.wait_for_timeout(300)
    shape = pg.inner_text('#detail').split('\n')[-1]
    note('%s arc: %s' % (label, shape))
    if 'Shape' not in shape: fail('%s arc: no shape line' % label)
    pg.click('#rungs button[data-rung="meaning"]'); pg.wait_for_timeout(300)
    for tr in ('contrast', 'drift'):
        pg.select_option('#trail', tr); pg.wait_for_timeout(300)
        t = pg.evaluate("() => [...document.querySelectorAll('#strip .t i')].map(e => e.textContent.trim()).filter(Boolean).length")
        note('%s %s trail: %d words carry a number' % (label, tr, t))
        if t < 3: fail('%s: the %s trail shows %d numbers' % (label, tr, t))


with sync_playwright() as p:
    b = p.chromium.launch()
    for name, kw in (('phone', dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)),
                     ('laptop', dict(viewport={'width': 1280, 'height': 800}))):
        c = b.new_context(**kw); pg = c.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:200]))
        pg.goto(URL, wait_until='load')
        pg.wait_for_function('window.__loom && window.__loom.placed.length > 5', timeout=20000)
        pg.wait_for_timeout(500)
        geom(pg, name + ' open')
        pg.screenshot(path='%s/%s-open.png' % (out, name), full_page=True)
        # read mode: pick a word that was not taken; it must stay picked on every rung
        pg.evaluate("() => { const w = window.__loom.placed.filter(b => b.kind === 'word' && !b.e.taken && /^[a-z]{3,}$/.test(b.e.word || '')); window.__loom.pick(w[0].e); }")
        pg.wait_for_function("document.getElementById('detail').textContent.includes('bits') && !document.getElementById('detail').textContent.includes('loading')", timeout=20000)
        note(name + ' picked: ' + pg.inner_text('#detail').replace('\n', ' | ')[:200])
        word = pg.evaluate('window.__loom.focus.word')
        for r in ('token', 'meaning', 'motif', 'tale', 'arc', 'word'):
            pg.click('#rungs button[data-rung="%s"]' % r)
            pg.wait_for_function("(() => { const f = window.__loom.field; return f && !f.loading; })()", timeout=30000)
            pg.wait_for_timeout(300)
            st = pg.evaluate("() => { const f = window.__loom.field; return { refused: f.refused || null, why: f.why || null, contract: !!(f.entries && f.scale && f.at != null && Math.abs(f.inPlay - 2 ** f.entropy) < 1e-9), focus: window.__loom.focus && window.__loom.focus.word }; }")
            if st['refused']: fail('%s %s: refused: %s' % (name, r, st['refused']))
            if not st['why'] and not st['contract']: fail('%s %s: the field breaks the contract' % (name, r))
            if st['focus'] != word: fail('%s %s: the picked word was lost' % (name, r))
            if r == 'arc':
                note('%s arc: drawn' % name)
            elif st['why']:
                note('%s %s: %s' % (name, r, st['why']))
            else:
                geom(pg, '%s %s' % (name, r), want_taken=r in ('token', 'meaning'))
            if r in ('meaning', 'tale', 'arc'):
                pg.screenshot(path='%s/%s-%s.png' % (out, name, r), full_page=True)
        seme(pg, name)
        pg.select_option('#trail', 'bits'); pg.wait_for_timeout(100)
        if errs: fail(name + ': console errors: ' + ' | '.join(errs[:4]))
        c.close()

    if '--model' in sys.argv:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import lm_ref, tiktoken
        text = 'The old man looked out at the sea.'
        c = b.new_context(viewport={'width': 1280, 'height': 800}); pg = c.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:200]))
        pg.goto(URL, wait_until='load')
        pg.wait_for_function('window.__loom && window.__loom.placed.length > 5', timeout=20000)
        pg.click('#ownB'); pg.fill('#ownText', text); pg.click('#readOwn')
        pg.wait_for_selector('#begin.need', timeout=10000)
        note('begin button: ' + pg.inner_text('#begin'))
        pg.click('#begin')
        pg.wait_for_function("document.getElementById('status').textContent === '' && window.__loom.doc && window.__loom.doc.fields.every(f => f)", timeout=1800000, polling=2000)
        got = pg.evaluate("() => window.__loom.doc.fields.map(f => ({top: Array.from(f.top.slice(0, 10)), ps: Array.from(f.ps.slice(0, 10)), entropy: f.entropy, takenRank: f.takenRank}))")
        ids = [50256] + tiktoken.get_encoding('gpt2').encode(text)
        d = os.environ.get('LM_CACHE')
        ref = lm_ref.fields(lm_ref.GPT2(os.path.join(d, 'model.safetensors'), 12), ids, 10)
        worst = 0
        for t, (a, r) in enumerate(zip(got, ref)):
            if a['top'] != r['top']: fail('browser field %d: top ids %s vs numpy %s' % (t, a['top'][:5], r['top'][:5]))
            worst = max([worst] + [abs(x - y) for x, y in zip(a['ps'], r['ps'])])
            if r.get('takenRank') and a['takenRank'] != r['takenRank']: fail('browser field %d: taken rank %s vs %s' % (t, a['takenRank'], r['takenRank']))
        if len(got) != len(ref): fail('browser gave %d fields, numpy %d' % (len(got), len(ref)))
        note('browser fields against numpy: %d slots, chances agree to %.1e' % (len(got), worst))
        if worst > 1e-4: fail('browser chances differ by %.2g' % worst)
        geom(pg, 'own text')
        pg.screenshot(path='%s/model-read.png' % out, full_page=True)
        seme(pg, 'model')
        tree = pg.evaluate("() => { const t = window.__loom.treeOf(); return Object.values(t.nodes).filter(n => n.loom && n.loom.rank).length; }")
        note('saved tree: %d nodes carry their rank and chance' % tree)
        if tree < 5: fail('saved tree: only %d nodes carry rank and chance' % tree)
        pg.click('#rungs button[data-rung="word"]'); pg.wait_for_timeout(300)
        # branch: pick the second word of the current field that is not the taken one
        pg.click('#mWrite')
        pg.evaluate("() => { const w = window.__loom.placed.filter(b => b.kind === 'word' && !b.e.taken); window.__loom.pick(w[0].e); }")
        pg.wait_for_function("document.getElementById('path').textContent.length > 0 && document.getElementById('status').textContent === ''", timeout=600000, polling=1000)
        pg.wait_for_timeout(300)
        note('branch: ' + pg.inner_text('#path'))
        geom(pg, 'branch', want_taken=False)
        pg.screenshot(path='%s/model-branch.png' % out, full_page=True)
        if errs: fail('model run: console errors: ' + ' | '.join(errs[:4]))
        c.close()
    b.close()

note('loom page check: ' + ('FAILED' if fails else 'passed'))
open(os.path.join(out, 'report.md'), 'w').write('\n'.join('- ' + l for l in lines) + '\n')
srv.shutdown()
sys.exit(1 if fails else 0)
