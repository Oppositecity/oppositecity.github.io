// The "on a shirt" panel. A page calls OCShirt.open({recipe, art, label}):
// it shows the print on a black tee and close up, then offers to buy it from
// the Opposite City store or, if nobody has made it yet, to make it. The shirt
// maker (maker/ in the private shop repo, on Netlify) rebuilds the print from
// the recipe before it makes anything, and Printify takes the payment.
// Pages that use it allow connect-src https://opposite-city-shirts.netlify.app.
const OCShirt = (() => {
  const MAKER = "https://opposite-city-shirts.netlify.app/api/shirt";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = c => "$" + (c / 100).toFixed(2);
  const isStoreLink = u => /^https:\/\/[a-z0-9-]+\.printify\.me\/product\/\d+$/.test(u || "");
  const TERMS = "Printed to order. Printify prints it, ships it and takes the payment.";
  const TEE = "M385 40 C420 92 580 92 615 40 L735 78 C790 100 822 140 842 200 L930 420 L806 474 L752 352 L752 1010 L248 1010 L248 352 L194 474 L70 420 L158 200 C178 140 210 100 265 78 Z";
  let css = false, open = null;

  function style() {
    if (css) return; css = true;
    const s = document.createElement("style");
    s.textContent = `
.ocs{position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;font:16px/1.5 "Courier Prime","Courier New",monospace;overflow:auto;-webkit-overflow-scrolling:touch}
.ocs *{box-sizing:border-box}
.ocs .in{max-width:1100px;margin:0 auto;padding:16px 16px 40px}
.ocs .top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}
.ocs h2{font-size:18px;font-weight:700;margin:0;overflow-wrap:anywhere}
.ocs button,.ocs a.b{font:inherit;color:#fff;background:#000;border:1px solid #fff;border-radius:0;padding:.45em .8em;min-height:44px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ocs button:focus-visible,.ocs a.b:focus-visible{outline:2px solid #fff;outline-offset:3px}
.ocs a.b.main,.ocs button.main{background:#fff;color:#000}
.ocs .pics{display:grid;gap:16px;align-items:center}
.ocs svg{display:block;width:100%;height:auto}
.ocs .tee{max-height:70vh}
.ocs .print{max-height:60vh;background:#111}
.ocs .line{margin-top:14px;max-width:52ch}
.ocs .line p{margin:0 0 12px}
.ocs .row{display:flex;flex-wrap:wrap;gap:10px}
@media(min-width:760px){.ocs .pics{grid-template-columns:1.1fr 1fr}}`;
    document.head.appendChild(s);
  }
  function picture(art, label, ground) {
    const w = 400, h = w * art.h / art.w, room = 640, k = (h > room ? room * art.w / art.h : w) / art.w, ww = art.w * k;
    return `<svg class="tee" viewBox="50 20 900 1010" role="img" aria-label="${esc(label)} on a black shirt">
      <path d="${TEE}" fill="#000" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <path d="M385 40 C408 118 592 118 615 40" fill="none" stroke="#fff" stroke-width="3"/>
      <g transform="translate(${500 - ww / 2} 190) scale(${k})">${art.body}</g></svg>
      <svg class="print" viewBox="0 0 ${art.w} ${art.h}" role="img" aria-label="The print, close up"${ground ? ` style="background:${ground}"` : ""}>${art.body}</svg>`;
  }
  async function ask(opts, q) {
    const r = await fetch(MAKER + (q || ""), Object.assign({ cache: "no-store" }, opts || {}));
    const d = await r.json();
    if (!d || typeof d.status !== "string") throw new Error("no answer");
    return d;
  }
  function buy(box, d) {
    box.innerHTML = `<p>${d.cents ? "From " + money(d.cents) + ". " : ""}${d.sizes ? "Black, " + esc(d.sizes) + ". " : ""}${TERMS}</p>` +
      `<div class="row"><a class="b main" href="${esc(d.link)}" target="_blank" rel="noopener">buy this shirt</a></div>`;
  }
  function notYet(box, why) {
    box.innerHTML = `<p>${esc(why || "This one isn't in the store yet, and the shirt maker isn't taking new shirts right now.")}</p>` +
      `<div class="row"><a class="b" href="/shop/">see what's in the store</a></div>`;
  }
  async function offer(box, recipe, key) {
    let d;
    try { d = await ask(null, "?key=" + encodeURIComponent(key)); } catch (e) { return notYet(box); }
    if (d.status === "ready" && isStoreLink(d.link)) return buy(box, d);
    if (d.status === "making") return wait(box, key, 0);
    if (d.status === "full") return notYet(box, "Today's new shirts have all been made. Come back tomorrow for this one.");
    if (d.status !== "none") return notYet(box);
    box.innerHTML = `<p>${d.cents ? "About " + money(d.cents) + ". " : ""}Nobody has made this one yet. Making it puts it in the store, and then you can buy it.</p>` +
      `<div class="row"><button class="main make">make this shirt</button></div>`;
    box.querySelector(".make").addEventListener("click", async () => {
      box.innerHTML = `<p>Making it. This takes up to a minute.</p>`;
      try {
        const r = await ask({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(recipe) });
        if (r.status === "full") return notYet(box, "Today's new shirts have all been made. Come back tomorrow for this one.");
        if (r.status === "ready" && isStoreLink(r.link)) return buy(box, r);
        if (r.status !== "making") throw new Error(r.status);
        wait(box, key, 0);
      } catch (e) {
        box.innerHTML = `<p>That didn't go through. Nothing was charged.</p><div class="row"><button class="again">try again</button></div>`;
        box.querySelector(".again").addEventListener("click", () => offer(box, recipe, key));
      }
    });
  }
  async function wait(box, key, n) {
    if (!box.isConnected) return;
    if (!n) box.innerHTML = `<p>Making it. This takes up to a minute.</p>`;
    if (n > 30) { box.innerHTML = `<p>It's made, but the store is slow to list it. Open this again in a few minutes.</p>`; return; }
    await new Promise(r => setTimeout(r, 4000));
    let d = null;
    try { d = await ask(null, "?key=" + encodeURIComponent(key)); } catch (e) { }
    if (d && d.status === "ready" && isStoreLink(d.link)) return buy(box, d);
    if (d && d.status === "none") { box.innerHTML = `<p>That didn't go through. Nothing was charged. Close this and try again.</p>`; return; }
    wait(box, key, n + 1);
  }
  function close() {
    if (!open) return;
    const o = open; open = null; o.el.remove();
    document.removeEventListener("keydown", o.key);
    if (o.back && o.back.focus) o.back.focus();
    if (o.onClose) o.onClose();
  }
  // opts: {recipe, key, art, label, ground, onClose}
  function show(opts) {
    style(); close();
    const el = document.createElement("div");
    el.className = "ocs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", opts.label + " on a shirt");
    el.innerHTML = `<div class="in"><div class="top"><h2>${esc(opts.label)}</h2><button class="x">close</button></div>
      <div class="pics">${picture(opts.art, opts.label, opts.ground)}</div><div class="line" aria-live="polite"><p>Checking the store…</p></div></div>`;
    document.body.appendChild(el);
    const key = e => { if (e.key === "Escape") close(); };
    open = { el, key, back: document.activeElement, onClose: opts.onClose };
    document.addEventListener("keydown", key);
    el.querySelector(".x").addEventListener("click", close);
    el.querySelector(".x").focus();
    offer(el.querySelector(".line"), opts.recipe, opts.key);
  }
  return { open: show, close };
})();
