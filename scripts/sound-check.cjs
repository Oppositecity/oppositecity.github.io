// Headless check of the shared recorder (/shared/sound.js) on the sound pages.
//
//   python3 -m http.server 8000                    # repo root, another shell
//   NODE_PATH=$(npm root -g) node scripts/sound-check.cjs [slug ...]
//
// For each page, at phone and laptop sizes: load it, make it sound, record a
// few seconds through the shared recorder, measure the take, hand it to
// XIMEREMIX and check XIMEREMIX opened it. Writes sound-check/report.md and a
// picture per page and size. Exits 1 if any page throws, records silence, or
// the hand-off fails. Runs on GitHub by .github/workflows/sound-check.yml.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.dirname(__dirname);
const BASE = process.env.SOUND_BASE || 'http://localhost:8000';
const OUT = path.join(R, 'sound-check');
fs.mkdirSync(OUT, {recursive: true});

const rec = '.oc-rec button[data-oc="rec"]';
const PAGES = {
  chip: {path: '/chip/', play: async pg => {
    const k = pg.locator('#keys > *').nth(4); const b = await k.boundingBox();
    await pg.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await pg.mouse.down();
    await pg.waitForTimeout(2500); await pg.mouse.up(); }},
  kelp: {path: '/kelp/', before: async pg => { await pg.click('#wake'); },
    play: async pg => { await pg.click("button:has-text('GUST')"); await pg.waitForTimeout(3500); }},
  polyrhythm: {path: '/polyrhythm/', play: async pg => {
    await pg.click("button:has-text('3+2+2')"); await pg.waitForTimeout(3500); }},
  'language-instrument': {path: '/language-instrument/', play: async pg => {
    await pg.click('#feed'); await pg.keyboard.type('every letter sounds', {delay: 90}); await pg.waitForTimeout(1200); }},
  alluvium: {path: '/alluvium/?standin', before: async pg => { await pg.click('#go'); await pg.waitForTimeout(3000); },
    play: async pg => { await pg.waitForTimeout(5000); }},
  idiophone: {path: '/idiophone/',
    // an object kept from an earlier visit, so the keys come up without the microphone
    init: () => localStorage.setItem('idiophone.archive.v1', JSON.stringify([{material:'test bell',
      struck:'2026-12-25T00:00:00.000Z', modes:[{hz:440,q:900,amp:1},{hz:1210,q:600,amp:.6},{hz:2370,q:400,amp:.4}]}])),
    before: async pg => {
      await pg.locator('#arc .arc').first().click();
      await pg.locator('#playblk:not(.hide)').waitFor({timeout: 8000}); },
    play: async pg => {
      const pads = pg.locator('#pads > *'); const n = await pads.count();
      for (let i = 0; i < Math.min(n, 6); i++){ await pads.nth(i).click(); await pg.waitForTimeout(350); }
      await pg.waitForTimeout(800); }},
};
const SIZES = [['phone', 390, 844, true], ['laptop', 1366, 800, false]];

(async () => {
  const want = process.argv.slice(2);
  const list = Object.entries(PAGES).filter(([s]) => !want.length || want.includes(s));
  const b = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']});
  const lines = ['# sound check', '', '| page | size | take | peak | rms | XIMEREMIX | errors |', '|---|---|---|---|---|---|---|'];
  let bad = 0;
  for (const [slug, P] of list) for (const [size, w, h, touch] of SIZES) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, hasTouch: touch, isMobile: touch,
      permissions: ['microphone']});
    const pg = await ctx.newPage();
    if (P.init) await pg.addInitScript(P.init);
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    let take = '-', peak = 0, rms = 0, xmx = '-';
    try {
      await pg.goto(BASE + P.path, {waitUntil: 'load', timeout: 30000});
      await pg.waitForTimeout(1200);
      if (P.before) await P.before(pg);
      await pg.locator(rec).scrollIntoViewIfNeeded();
      await pg.click(rec);
      await pg.waitForFunction(() => OCSound.recorders[0] && OCSound.recorders[0].recording, null, {timeout: 8000});
      await P.play(pg);
      const label = await pg.locator(rec).textContent();
      await pg.click(rec);
      await pg.waitForTimeout(600);
      const t = await pg.evaluate(() => {
        const k = OCSound.recorders[0].take; if (!k) return null;
        let p = 0, s = 0; for (let i = 0; i < k.L.length; i++){ const x = Math.max(Math.abs(k.L[i]), Math.abs(k.R[i])); if (x > p) p = x; s += k.L[i] * k.L[i]; }
        return {sec: k.L.length / k.sr, peak: p, rms: Math.sqrt(s / Math.max(1, k.L.length)), name: k.name};
      });
      if (!t) throw new Error('no take (the recording button read "' + label + '")');
      take = t.sec.toFixed(1) + ' s'; peak = t.peak; rms = t.rms;
      await pg.locator('.oc-rec').scrollIntoViewIfNeeded();
      await pg.screenshot({path: path.join(OUT, slug + '-' + size + '.png')});
      await pg.screenshot({path: path.join(OUT, slug + '-' + size + '.jpg'), type: 'jpeg', quality: 60});
      await pg.screenshot({path: path.join(OUT, slug + '-' + size + '-top.jpg'), type: 'jpeg', quality: 50, clip: {x: 0, y: 0, width: w, height: h}});
      if (size === 'phone') {
        const [pop] = await Promise.all([ctx.waitForEvent('page', {timeout: 10000}),
          pg.click('.oc-rec button[data-oc="xmx"]')]);
        await pop.waitForLoadState('load');
        await pop.waitForTimeout(6000);
        const txt = await pop.evaluate(() => document.body.innerText);
        xmx = /isn't on this device/.test(txt) ? 'not received' : (new URL(pop.url()).pathname + ' opened ' + (txt.includes(t.name) ? t.name : 'the clip'));
        await pop.screenshot({path: path.join(OUT, slug + '-ximeremix.png')});
        if (xmx === 'not received') throw new Error('XIMEREMIX did not receive the take');
      }
      if (!(peak > 0.01)) throw new Error('the take is silent');
    } catch (e) { errs.push(String(e.message || e).split('\n')[0]); }
    const real = errs.filter(e => !/favicon|net::ERR|Failed to load resource/.test(e));
    if (real.length) bad++;
    lines.push(`| ${slug} | ${size} | ${take} | ${peak.toFixed(3)} | ${rms.toFixed(4)} | ${xmx} | ${real.join('; ').replace(/\|/g, '/') || 'none'} |`);
    await ctx.close();
  }
  // shellac hands its clips over through the same shared hand-off; try it with a made-up clip
  {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}});
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    let xmx = '-';
    try {
      await pg.goto(BASE + '/shellac/', {waitUntil: 'load', timeout: 30000});
      await pg.waitForTimeout(1500);
      const [pop] = await Promise.all([ctx.waitForEvent('page', {timeout: 10000}), pg.evaluate(() => {
        const sr = 44100, n = sr * 2, x = new Float32Array(n);
        for (let i = 0; i < n; i++) x[i] = 0.4 * Math.sin(2 * Math.PI * 330 * i / sr) * Math.exp(-i / sr);
        OCSound.toXimeremix(new Promise(ok => setTimeout(() => ok(OCSound.wav([x], sr)), 300)), 'shellac-test');
      })]);
      await pop.waitForLoadState('load'); await pop.waitForTimeout(5000);
      const txt = await pop.evaluate(() => document.body.innerText);
      xmx = /isn't on this device/.test(txt) ? 'not received' : 'opened';
      if (xmx !== 'opened') throw new Error('XIMEREMIX did not receive the clip');
    } catch (e) { errs.push(String(e.message || e).split('\n')[0]); }
    if (errs.length) bad++;
    lines.push(`| shellac (hand-off only) | phone | - | - | - | ${xmx} | ${errs.join('; ') || 'none'} |`);
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'report.md'), lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(bad ? 1 : 0);
})();
