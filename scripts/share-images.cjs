// Make one link-preview image per piece: a 1200x630 picture of the piece
// while it is working, saved to og/<slug>.png.
//
//   python3 -m http.server 8000                    # repo root, another shell
//   NODE_PATH=$(npm root -g) node scripts/share-images.cjs [slug ...]
//
// No slugs: every published piece plus the unlisted pages named in
// scripts/share-recipes.json. Each piece's steps (type a word, press a
// button, wait) live in that file, so the picture shows the piece doing its
// thing rather than its front door. A piece with no recipe gets one tap in
// the middle and a wait. Pages are drawn at 800x420 and saved at 1.5x, so the
// words in them can still be read when a card is shown small.
// Runs on GitHub by .github/workflows/share-images.yml on any branch but main.
// Locally it needs Playwright with Chromium (npm i -g playwright; npx playwright install
// chromium) and Pillow (pip install pillow) for the final squeeze.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const R = path.dirname(__dirname);
const BASE = process.env.SHARE_BASE || 'http://localhost:8000';
const recipes = JSON.parse(fs.readFileSync(path.join(R, 'scripts/share-recipes.json'), 'utf8'));
const pub = JSON.parse(fs.readFileSync(path.join(R, 'surfaces.json'), 'utf8')).surfaces
  .map(s => [s.slug, s.url.replace('https://opposite.city', '')]);
const extra = Object.entries(recipes.pages).filter(([s, r]) => r.path).map(([s, r]) => [s, r.path]);
let all = [...pub, ...extra.filter(([s]) => !pub.some(p => p[0] === s))];
const want = process.argv.slice(2);
if (want.length) all = all.filter(([s]) => want.includes(s));
const DEF = [{wait: 2500}, {tap: [0.5, 0.52]}, {wait: 3000}];

(async () => {
  const b = await chromium.launch({channel: 'chromium', args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']});
  const made = [];
  for (const [slug, p] of all) {
    const r = recipes.pages[slug] || {};
    if (r.skip) continue;
    const [w, h] = r.viewport || [800, 420];
    const ctx = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 1200 / w,
      reducedMotion: 'no-preference', hasTouch: !!r.touch, isMobile: false});
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    try {
      await pg.goto(BASE + p, {waitUntil: 'load', timeout: 30000});
      for (const st of (r.steps || DEF)) {
        if (st.wait) await pg.waitForTimeout(st.wait);
        if (st.tap) await pg.mouse.click(st.tap[0] * w, st.tap[1] * h);
        if (st.drag) { const [a, c, d, e] = st.drag; await pg.mouse.move(a * w, c * h); await pg.mouse.down();
          for (let i = 1; i <= 12; i++) await pg.mouse.move((a + (d - a) * i / 12) * w, (c + (e - c) * i / 12) * h);
          await pg.mouse.up(); }
        if (st.click) await pg.locator(st.click).first().click({timeout: 8000});
        if (st.fill) await pg.locator(st.fill[0]).first().fill(st.fill[1], {timeout: 8000});
        if (st.type) await pg.keyboard.type(st.type, {delay: 40});
        if (st.press) await pg.keyboard.press(st.press);
        if (st.file) await pg.locator(st.file[0]).first().setInputFiles(st.file[1]);
        if (st.until) await pg.waitForFunction(st.until, null, {timeout: st.timeout || 20000, polling: 1000});
        if (st.waitFor) await pg.locator(st.waitFor).first().waitFor({timeout: st.timeout || 20000});
        if (st.eval) await pg.evaluate(st.eval);
        if (st.scroll) await pg.mouse.wheel(0, st.scroll);
      }
      if (slug.startsWith('wc')) fs.writeFileSync(path.join(R, 'og', slug + '.json'), JSON.stringify({errs, miss: await pg.evaluate(() => window.__miss || ''), state: await pg.evaluate(() => window.CITY ? window.CITY.state() : null).catch(e => String(e))}, null, 1));
      const out = path.join(R, 'og', slug + '.png');
      await pg.screenshot({path: out, clip: r.clip ? {x: r.clip[0], y: r.clip[1], width: w, height: h} : undefined});
      made.push(out);
      console.log(slug, 'ok', errs.length ? 'page errors: ' + errs.slice(0, 2).join(' | ').slice(0, 160) : '');
    } catch (e) {
      const said = await pg.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200)).catch(() => '');
      console.log(slug, 'FAILED', String(e.message).split('\n')[0].slice(0, 160), '| page says:', said, errs.length ? '| errors: ' + errs.slice(0, 2).join(' | ').slice(0, 200) : '');
    }
    await ctx.close();
  }
  await b.close();
  // Squeeze: 256-colour PNG when that keeps it small, else leave it full colour.
  if (made.length) execFileSync('python3', ['-P', '-E', '-c', `
import sys, os
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB')
    if im.size != (1200, 630) and not os.path.basename(f).startswith('wc'): im = im.resize((1200, 630), Image.LANCZOS)
    q = im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(f, optimize=True)
    if os.path.getsize(f) > 700_000: im.save(f, optimize=True)
    print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB')
`, ...made], {stdio: 'inherit'});
})();
