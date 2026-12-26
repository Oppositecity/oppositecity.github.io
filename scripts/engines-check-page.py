#!/usr/bin/env python3
"""Headless check of the pieces on the shared engines: the one language model
(/shared/lm.js) and the shared word lists (/shared/words.js).

  python3 scripts/engines-check-page.py OUT_DIR [--model] [--medium] [--tjs]

At phone and laptop sizes, with no console errors anywhere:
  quick, kith, lineage   open on the common list, swap to the full list (the
                         control reads its size), sow, run generations, and
                         lineage rebuilds its page from the address with the
                         full list.
  pentimento             the model row shows every GPT-2 with its size, one on.
With --model, real models from Hugging Face:
  pentimento             GPT-2 small: begin, the ladder has 13 rungs, a tap
                         writes a word. --medium does the same with 25 rungs.
  apophasis              transformers.js 3.8.1 reads its sentence.
With --tjs, the transformers.js path of the shared engine (SmolLM2 360M,
wasm): fields are whole and sum below 1, and the likeliest next word is sane.

Writes OUT_DIR/engines-report.md and screenshots. Exit 1 on any failure."""
import functools, http.server, os, sys, threading, time
from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8767), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8767/'
lines, fails = [], 0
SIZES = (('phone', dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)),
         ('laptop', dict(viewport={'width': 1280, 'height': 800})))


def note(s):
    print(s, flush=True); lines.append(s)


def fail(s):
    global fails
    fails += 1; note('FAIL: ' + s)


def page(b, kw, url, label):
    ctx = b.new_context(**kw)
    pg = ctx.new_page()
    errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + url, wait_until='load')
    return ctx, pg, errs


def clean(errs, label):
    real = [e for e in errs if 'favicon' not in e]
    if real: fail('%s: console errors: %s' % (label, ' | '.join(real[:4])))


def overflow(pg, label):
    x = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
    if x > 0: fail('%s: the page scrolls sideways by %dpx' % (label, x))


def words_button(pg, label):
    t = pg.text_content('#words')
    if '20,989' not in t: fail('%s: the words control reads %r, not the common list' % (label, t))
    pg.click('#words')
    pg.wait_for_function("document.getElementById('words').textContent.includes('57,957')", timeout=60000)
    if 'on' not in (pg.get_attribute('#words', 'class') or ''): fail('%s: the words control is not filled when the full list is in' % label)
    note('%s: words control %r then %r' % (label, t, pg.text_content('#words')))


def quick(b, kw, name, slug):
    lab = slug + ' ' + name
    ctx, pg, errs = page(b, kw, slug + '/', lab)
    pg.fill('#seed', 'bone river light'); pg.click('#typer button')
    for _ in range(3): pg.click('#next')
    a = pg.text_content('#stat')
    words_button(pg, lab)
    if '57,957' not in pg.text_content('#lexn'): fail('%s: the note still counts the old list' % lab)
    t0 = time.time()
    for _ in range(8): pg.click('#next')
    note('%s: 8 generations on the full list in %.1fs; %s' % (lab, time.time() - t0, pg.text_content('#stat')[:120]))
    overflow(pg, lab); pg.screenshot(path=os.path.join(out, '%s-%s.png' % (slug, name))); clean(errs, lab); ctx.close()


def word_pieces(b):
    for name, kw in SIZES:
        # QUICK and its preview
        for slug in ('quick', 'quick-next'):
            quick(b, kw, name, slug)
        # KITH
        lab = 'kith ' + name
        ctx, pg, errs = page(b, kw, 'kith/', lab)
        pg.fill('#line', 'salt and stone'); pg.click('#typer button')
        for _ in range(3): pg.click('#next')
        words_button(pg, lab)
        for _ in range(8): pg.click('#next')
        note('%s: %s' % (lab, pg.text_content('#stat')[:120]))
        overflow(pg, lab); pg.screenshot(path=os.path.join(out, 'kith-%s.png' % name)); clean(errs, lab); ctx.close()
        # LINEAGE: the address carries the list
        lab = 'lineage ' + name
        ctx, pg, errs = page(b, kw, 'lineage/', lab)
        pg.fill('#seed', 'bone'); pg.click('#begin button')
        pg.click('#ten')
        words_button(pg, lab)
        url = pg.evaluate("location.href")
        if 'words=full' not in url: fail('%s: the address does not carry the full list: %s' % (lab, url))
        pg.screenshot(path=os.path.join(out, 'lineage-%s.png' % name)); clean(errs, lab); ctx.close()
        # the full-list link rebuilds the same page in a fresh tab
        ctx, pg2, errs = page(b, kw, url.replace(BASE, ''), lab + ' link')
        pg2.wait_for_function("document.getElementById('words').textContent.includes('57,957')", timeout=60000)
        r = pg2.text_content('#recipe')
        if 'rule 90' not in r: fail('%s: the full-list link did not rebuild the page (%r)' % (lab, r))
        note('%s: %s; link rebuilds: %s' % (lab, url.split('/lineage/')[1][:60], r))
        clean(errs, lab + ' link'); ctx.close()


def pentimento(b, model):
    for name, kw in SIZES:
        lab = 'pentimento ' + name
        ctx, pg, errs = page(b, kw, 'pentimento/', lab)
        rows = pg.eval_on_selector_all('#models button', 'bs => bs.map(b => [b.textContent, b.classList.contains("on")])')
        note('%s: model row %s' % (lab, rows))
        if len(rows) != 3 or sum(o for _, o in rows) != 1: fail('%s: the model row should hold three GPT-2s, one on' % lab)
        overflow(pg, lab)
        runs = [('gpt2', 13)] + ([('gpt2-medium', 25)] if '--medium' in sys.argv and name == 'laptop' else [])
        if model:
            for mid, rungs in runs:
                if mid != 'gpt2':
                    ctx.close(); ctx, pg, errs = page(b, kw, 'pentimento/?model=' + mid, lab + ' ' + mid)
                t0 = time.time()
                pg.click('#go')
                try:
                    pg.wait_for_function('document.querySelectorAll("#lad .r").length === %d && !document.getElementById("read").textContent.includes("reading")' % rungs, timeout=900000)
                except Exception as e:
                    fail('%s %s: the ladder never showed %d rungs (%s)' % (lab, mid, rungs, pg.text_content('#status'))); continue
                note('%s %s: ready with %d rungs in %.0fs' % (lab, mid, rungs, time.time() - t0))
                before = pg.text_content('#lineInner')
                w, h = kw['viewport']['width'], kw['viewport']['height']
                done = False
                for y in range(int(h * .3), int(h * .7), 24):
                    for x in range(40, w - 120, 30):
                        pg.mouse.click(x, y)
                        try:
                            pg.wait_for_function('document.getElementById("lineInner").textContent !== %r' % before, timeout=1500); done = True; break
                        except Exception: pass
                    if done: break
                if not done: fail('%s %s: no tap wrote a word' % (lab, mid))
                else:
                    pg.wait_for_function('!document.getElementById("read").textContent.includes("reading")', timeout=300000)
                    note('%s %s: wrote, the line reads %r' % (lab, mid, pg.text_content('#lineInner')[-80:]))
                pg.screenshot(path=os.path.join(out, 'pentimento-%s-%s.png' % (name, mid)))
        clean(errs, lab); ctx.close()


def apophasis(b):
    runs = [(n, kw, '') for n, kw in SIZES] + [('laptop', SIZES[1][1], 'gpt2-medium')]
    for name, kw, mid in runs:
        lab = 'apophasis ' + name + (' ' + mid if mid else '')
        ctx, pg, errs = page(b, kw, 'apophasis/' + ('?model=' + mid if mid else ''), lab)
        rows = pg.eval_on_selector_all('#models button', 'bs => bs.map(b => [b.textContent, b.classList.contains("on")])')
        note('%s: model row %s' % (lab, rows))
        if len(rows) != 6 or sum(o for _, o in rows) != 1: fail('%s: the model row should hold six models, one on' % lab)
        pg.click('#go')
        try:
            pg.wait_for_function('!document.getElementById("controls").classList.contains("hidden")', timeout=600000)
            note('%s: read its sentence on transformers.js 3.8.1; %s' % (lab, pg.text_content('#sheet')[:100]))
        except Exception:
            fail('%s: the sentence was never read (%s)' % (lab, pg.text_content('#status')))
        overflow(pg, lab); pg.screenshot(path=os.path.join(out, 'apophasis-%s%s.png' % (name, '-' + mid if mid else ''))); clean(errs, lab); ctx.close()


def shed(b, model):
    for name, kw in SIZES:
        lab = 'shed ' + name
        mid = 'gpt2-medium' if model and '--medium' in sys.argv and name == 'laptop' else ''
        ctx, pg, errs = page(b, kw, 'shed/' + ('?model=' + mid if mid else ''), lab)
        pg.wait_for_function('window.__shed && window.__shed.doc', timeout=30000)
        rows = pg.eval_on_selector_all('#models .w', 'bs => bs.map(b => [b.textContent, b.classList.contains("on")])')
        note('%s: model row %s; hint names %r' % (lab, rows, pg.text_content('.mname')))
        if len(rows) != 3 or sum(o for _, o in rows) != 1: fail('%s: the model row should hold three GPT-2s, one on' % lab)
        if mid:
            pg.click('#begin')
            try:
                pg.wait_for_function('window.__shed.doc.model === %r && window.__shed.doc.fields.every(f => f)' % mid, timeout=900000)
                note('%s: GPT-2 medium re-read the text; hint names %r' % (lab, pg.text_content('.mname')))
                if 'medium' not in pg.text_content('.mname'): fail('%s: the hint still names %r' % (lab, pg.text_content('.mname')))
            except Exception:
                fail('%s: GPT-2 medium never re-read the text (%s)' % (lab, pg.text_content('#status')))
        overflow(pg, lab); pg.screenshot(path=os.path.join(out, 'shed-%s.png' % name)); clean(errs, lab); ctx.close()


def three_indexes(b):
    for name, kw in SIZES:
        lab = 'three-indexes ' + name
        ctx, pg, errs = page(b, kw, 'three-indexes/', lab)
        rows = pg.eval_on_selector_all('#models button', 'bs => bs.map(b => [b.textContent, b.classList.contains("on")])')
        pg.click('#models button[data-model="claude-sonnet-5-6"]')
        on = pg.eval_on_selector_all('#models button.on', 'bs => bs.map(b => b.dataset.model)')
        note('%s: model row %s; after a tap %s' % (lab, rows, on))
        if len(rows) != 3 or on != ['claude-sonnet-5-6']: fail('%s: the model row does not pick one model' % lab)
        overflow(pg, lab); clean(errs, lab); ctx.close()


TJS = """async () => {
  await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/shared/lm.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const e = lm.create({ model: 'smollm2-360m', device: 'wasm' });
  const info = await e.load();
  const ids = await e.encode('The capital of France is');
  const fs = await e.fields(ids, 0);
  const last = fs[fs.length - 1];
  let sum = 0; for (const p of last.ps) sum += p;
  return { V: info.V, device: info.device, dtype: info.dtype, n: fs.length, ids: ids.length, entropy: last.entropy,
           sum, top: Array.from(last.top.slice(0, 5)).map(i => info.names[i]), rank: fs[0].takenRank };
}"""


def tjs(b):
    ctx, pg, errs = page(b, SIZES[1][1], 'pentimento/', 'tjs')
    try:
        r = pg.evaluate(TJS)
        note('tjs: SmolLM2 360M on %s (%s), V %d, %d fields for %d tokens, last entropy %.2f bits, top %s' % (r['device'], r['dtype'], r['V'], r['n'], r['ids'], r['entropy'], r['top']))
        if r['n'] != r['ids']: fail('tjs: %d fields for %d tokens' % (r['n'], r['ids']))
        if not (0 < r['sum'] <= 1.0001): fail('tjs: the top chances sum to %s' % r['sum'])
        if not any('Paris' in t for t in r['top']): fail('tjs: Paris is not among the five likeliest: %s' % r['top'])
    except Exception as e:
        fail('tjs: %s' % str(e)[:300])
    clean(errs, 'tjs'); ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch(args=['--js-flags=--max-old-space-size=8192'])
    word_pieces(b)
    three_indexes(b)
    shed(b, '--model' in sys.argv)
    pentimento(b, '--model' in sys.argv)
    if '--model' in sys.argv: apophasis(b)
    if '--tjs' in sys.argv: tjs(b)
    b.close()

open(os.path.join(out, 'engines-report.md'), 'w').write('# engines check\n\n' + '\n'.join('- ' + l for l in lines) + '\n\n' + ('FAILED: %d' % fails if fails else 'passed') + '\n')
print('engines check:', 'FAILED %d' % fails if fails else 'passed')
sys.exit(1 if fails else 0)
