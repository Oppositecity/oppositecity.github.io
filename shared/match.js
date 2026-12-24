/* The deterministic folklore matcher, copied verbatim from three-indexes/index.html
   by scripts/loom-folk.py. Do not edit here: change it there and rerun the script.
   Used by loom/ (motif and tale rungs). */
(function (root) {
  "use strict";

  const STOP = new Set("a an the of to in on by for with from at as is are was were be been being his her its their our your my he she it they them him who whom which that this these those and or but not no nor so if then than there here when while into onto over under out up down off other others one two three another same own such each any all some more most very can will just also do does did done doing get gets got make makes made take takes cause causes upon usually etc".split(" "));

  const IRREG = { spun: "spin", spoke: "speak", spoken: "speak", told: "tell", sold: "sell", took: "take", taken: "take", gave: "give", given: "give", knew: "know", known: "know", ran: "run", fled: "flee", hid: "hide", hidden: "hide", bore: "bear", born: "bear", sang: "sing", sung: "sing", saw: "see", seen: "see", went: "go", gone: "go", came: "come", ate: "eat", eaten: "eat", drank: "drink", fell: "fall", fallen: "fall", held: "hold", kept: "keep", left: "leave", lost: "lose", met: "meet", paid: "pay", said: "say", sat: "sit", slept: "sleep", stole: "steal", stolen: "steal", swore: "swear", sworn: "swear", wore: "wear", worn: "wear", won: "win", wrote: "write", written: "write", thought: "think", brought: "bring", caught: "catch", taught: "teach", sought: "seek", threw: "throw", thrown: "throw", grew: "grow", grown: "grow", blew: "blow", drew: "draw", flew: "fly", flown: "fly", froze: "freeze", rode: "ride", rose: "rise", shot: "shoot", struck: "strike", wove: "weave", woven: "weave", chose: "choose", children: "child", wives: "wife", feet: "foot", teeth: "tooth", men: "man", women: "woman", mice: "mouse", geese: "goose", oxen: "ox" };

  function stem(w) {
    if (IRREG[w]) return IRREG[w];
    if (w.length < 4) return w;
    let s = w.replace(/'s$/, "");
    if (/ies$/.test(s)) s = s.slice(0, -3) + "y";
    else if (/(ing|ed)$/.test(s)) {
      s = s.replace(/(ing|ed)$/, "");
      if (/([bdfglmnprt])\1$/.test(s)) s = s.slice(0, -1);
      if (s.length < 3) return w;
    }
    else if (/sses$/.test(s)) s = s.slice(0, -2);
    else if (/s$/.test(s) && !/ss$/.test(s)) s = s.slice(0, -1);
    return s;
  }
  const wordsOf = s => s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const contentOf = s => wordsOf(s).filter(w => w.length > 2 && !STOP.has(w)).map(stem);

  const SYN = {
    stepmother: ["stepmother", "step mother", "stepmom"],
    tabu: ["tabu", "taboo", "forbidden", "forbid", "forbade", "warned", "told not to", "must not"],
    forbidden: ["forbidden", "forbid", "forbade", "not allowed", "warned against", "told not to"],
    ogre: ["ogre", "giant", "monster", "troll", "beast", "fiend"],
    witch: ["witch", "hag", "sorceress", "crone", "enchantress"],
    devil: ["devil", "demon", "satan", "fiend"],
    princess: ["princess", "maiden", "damsel"],
    maiden: ["maiden", "girl", "young woman", "damsel", "princess"],
    impostor: ["impostor", "imposter", "false", "fake", "fraud", "pretender", "faked", "falsified"],
    "false": ["false", "fake", "fraud", "faked", "falsified", "counterfeit"],
    disenchant: ["disenchant", "broke the spell", "spell was broken", "restored", "turned back"],
    transformation: ["transformation", "transformed", "turned into", "became a", "changed into"],
    transform: ["transform", "transformed", "turned into", "became a", "changed into"],
    quest: ["quest", "search", "sought", "searched", "went looking", "set out to find"],
    promise: ["promise", "pledge", "swear", "vow", "bargain", "agreed to give"],
    recognition: ["recognition", "recognize", "recognized", "knew him", "knew her", "identified"],
    recognize: ["recognize", "recognized", "knew him", "knew her", "identified"],
    magic: ["magic", "magical", "enchanted", "spell", "charm", "supernatural"],
    dead: ["dead", "corpse", "died", "death", "deceased", "body"],
    marry: ["marry", "married", "wedding", "wed", "betrothed"],
    tower: ["tower", "turret"],
    water: ["water", "river", "pond", "lake", "stream", "sea", "flood"],
    soul: ["soul", "spirit"],
    task: ["task", "chore", "set him to", "set her to", "ordered him to", "ordered her to"],
    reward: ["reward", "rewarded", "prize", "boon", "payment"],
    punish: ["punish", "punished", "punishment", "sentenced", "charged", "convicted", "prosecuted"],
    gold: ["gold", "golden"],
    name: ["name", "named", "called"],
    child: ["child", "baby", "infant", "son", "daughter", "firstborn"],
    overheard: ["overheard", "overhearing", "heard him", "heard her", "heard them", "eavesdrop"],
    secret: ["secret", "secretly", "hidden", "concealed"],
    spin: ["spin", "spun", "spinning", "spinner"],
    abandon: ["abandon", "abandoned", "left behind", "cast out", "deserted"],
    boast: ["boast", "boasted", "bragged", "claimed"],
    reflection: ["reflection", "reflected", "mirror"],
    escape: ["escape", "escaped", "fled", "got away"],
    flight: ["flight", "fled", "fleeing", "ran away", "escaped"],
    pursuit: ["pursuit", "pursued", "chased", "followed"],
    bird: ["bird", "raven", "crow", "swan", "dove", "goose"],
    wolf: ["wolf", "wolves"],
    forest: ["forest", "woods", "wood"],
    sky: ["sky", "heaven", "clouds"]
  };
  const SYNSTEM = {}; Object.keys(SYN).forEach(k => (SYNSTEM[stem(k)] = SYN[k]));

  const CUES = [
    [1, /(left home|went away|set off|departed|was absent)/],
    [2, /(warned|forbade|forbidden|told (him|her|them) not|must not|never open)/],
    [3, /(anyway|opened it|disobeyed|broke the|ignored the)/],
    [6, /(disguis|pretend|tricked|deceiv|posing as|lured)/],
    [8, /(stole|kidnapp|abducted|killed|cursed|charged with|destroyed|took (her|him) away)/],
    [9, /(learned that|was told|news reached|discovered that)/],
    [11, /(set out|journey|travell?ed|left in search|went looking)/],
    [12, /(three (nights|days)|tested|a test|challenge)/],
    [14, /(gave (him|her)|received|was given|acquired)/],
    [16, /(fought|battle|struggled|confronted|wrestl)/],
    [18, /(defeated|slew|killed the|overcame|won)/],
    [19, /(was restored|got (her|him) back|rescued|returned home with)/],
    [21, /(chased|pursued|ran after|followed (him|her))/],
    [22, /(escaped|was saved|got away|was rescued)/],
    [23, /(no one knew|unrecognized|did not recognize|in disguise)/],
    [24, /(took credit|claimed credit|blamed)/],
    [25, /(task|must (spin|guess|bring)|three days to|if (she|he) could)/],
    [26, /(accomplished|managed to|succeeded)/],
    [27, /(recognized|revealed|identified|knew (him|her) by)/],
    [28, /(exposed|unmasked|the truth came out|testified)/],
    [30, /(punished|sentenced|convicted|charged)/],
    [31, /(married|wedding|became king|became queen)/]
  ];

  /* ---------------------------------------------------------------------------------------
     createMatcher(data, opts)
       data = { MOTIFS: {code: gloss}, ALT: {code: altGloss}?, TYPES: [{n,t,m,titles?,aliases?,v?}] }
       opts = tunables (see DEFAULTS); the shipped values are chosen by eval, not by taste.
  --------------------------------------------------------------------------------------- */
  const DEFAULTS = {
    minWords: 2, minCov: 0.42, shortCov: 0.55,    // v1's acceptance rule
    shortLen: 2, shortMinN: 1,                    // v1 let a single rare word carry a 2-word gloss
    minMass: 0,                                   // minimum summed IDF of matched words
    maxMotifs: 14, maxTypes: 3, typePool: 40,
    span: 160,                                    // characters: gloss words must sit within about a sentence
    carriedBoost: 1.6,                            // motifs that tale types carry are the ones that classify
    rareTitle: 3,                                 // a title word is rare if it occurs in ≤ this many titles
    dedupeAncestors: true,
    wMotif: 1, wTitle: 0.8, wVocab: 0.6
  };

  function createMatcher(data, options) {
    const o0 = Object.assign({}, DEFAULTS, options || {});
    const o = o0;
    const MOTIFS = data.MOTIFS, ALT = data.ALT || {}, TYPES = data.TYPES;

    const CODES = Object.keys(MOTIFS).filter(c => MOTIFS[c]);
    const WORDS = {};                 // code -> unique stems (gloss + alt)
    const DF = {};                    // stem -> number of glosses containing it
    const INV = {};                   // stem -> [codes]
    CODES.forEach(c => {
      const ws = [...new Set(contentOf(MOTIFS[c] + (ALT[c] ? " " + ALT[c] : "")))];
      WORDS[c] = ws;
      ws.forEach(w => { DF[w] = (DF[w] || 0) + 1; (INV[w] = INV[w] || []).push(c); });
    });
    const N = CODES.length;
    const IDF = w => Math.log((N + 1) / ((DF[w] || 0) + 1)) + 1;

    const CARRIERS = {};              // code -> number of types carrying it
    TYPES.forEach(t => (t.m || []).forEach(c => (CARRIERS[c] = (CARRIERS[c] || 0) + 1)));

    // type title words, IDF'd over titles
    const TDF = {}, TWORDS = {};
    TYPES.forEach(t => {
      const s = [t.t].concat(t.titles || [], t.aliases || []).filter(Boolean).join(" ");
      const ws = [...new Set(contentOf(s))].filter(w => w.length > 2);
      TWORDS[t.n] = ws;
      ws.forEach(w => (TDF[w] = (TDF[w] || 0) + 1));
    });
    const TIDF = w => Math.log((TYPES.length + 1) / ((TDF[w] || 0) + 1)) + 1;

    const isAncestor = (a, d) => d.length > a.length && d.startsWith(a) && d[a.length] === ".";

    /* positions: where (character offset in the normalised text) each stem occurs, including
       synonym phrases. Gloss words must co-occur inside a window of about one sentence. */
    function positions(low) {
      const pos = {};
      const re = /[a-z']+/g; let m;
      while ((m = re.exec(low))) {
        const w = m[0];
        if (w.length < 3 || STOP.has(w)) continue;
        const s = stem(w);
        (pos[s] = pos[s] || []).push(m.index);
      }
      Object.keys(SYNSTEM).forEach(k => {
        if (!INV[k] && !TDF[k]) return;
        SYNSTEM[k].forEach(ph => {
          let i = low.indexOf(" " + ph);
          while (i >= 0) { (pos[k] = pos[k] || []).push(i + 1); i = low.indexOf(" " + ph, i + 1); }
        });
      });
      Object.keys(pos).forEach(k => pos[k].sort((a, b) => a - b));
      return pos;
    }

    /* best window: the largest summed IDF of distinct gloss words that fall within `span` characters */
    function bestWindow(ws, pos, span) {
      const ev = [];
      for (let i = 0; i < ws.length; i++) { const p = pos[ws[i]]; if (p) for (let j = 0; j < p.length; j++) ev.push([p[j], i]); }
      if (!ev.length) return null;
      ev.sort((a, b) => a[0] - b[0]);
      const cnt = new Array(ws.length).fill(0);
      let mass = 0, n = 0, best = null, l = 0;
      for (let r = 0; r < ev.length; r++) {
        if (cnt[ev[r][1]]++ === 0) { mass += IDF(ws[ev[r][1]]); n++; }
        while (ev[r][0] - ev[l][0] > span) { if (--cnt[ev[l][1]] === 0) { mass -= IDF(ws[ev[l][1]]); n--; } l++; }
        if (!best || mass > best.mass) best = { mass, n, at: ev[l][0] };
      }
      return best;
    }

    function mechanical(text, override) {
      const o = override ? Object.assign({}, o0, override) : o0;
      const low = " " + text.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ") + " ";
      const pos = positions(low);

      const cand = new Set();
      Object.keys(pos).forEach(w => { if (INV[w]) INV[w].forEach(c => cand.add(c)); });

      let hits = [];
      cand.forEach(code => {
        const ws = WORDS[code];
        let tot = 0; ws.forEach(w => (tot += IDF(w)));
        const win = bestWindow(ws, pos, o.span);
        if (!win) return;
        const cov = win.mass / tot, n = win.n;
        const ok = (n >= o.minWords && cov >= o.minCov) || (ws.length <= o.shortLen && n >= o.shortMinN && cov >= o.shortCov);
        if (!ok || win.mass < o.minMass) return;
        const carried = (CARRIERS[code] || 0) > 0;
        hits.push({ code, cov, mass: win.mass, carried, rank: cov * win.mass * (carried ? o.carriedBoost : 1), which: ws.filter(w => pos[w]) });
      });
      hits.sort((a, b) => b.rank - a.rank || (a.code < b.code ? -1 : 1));

      if (o.dedupeAncestors) {
        const codes = hits.map(h => h.code);
        hits = hits.filter(h => !codes.some(d => isAncestor(h.code, d)));
      }
      const motifs = hits.slice(0, o.maxMotifs);
      const found = new Set(hits.slice(0, o.typePool).map(m => m.code));       // typing looks deeper than the display list
      const bag = new Set(Object.keys(pos));
      const matched = bag;

      // ---- types: motif overlap + title words + derived vocabulary ----
      const scored = TYPES.map(t => {
        const m = t.m || [];
        const sh = m.filter(c => found.has(c));
        let sMotif = 0;
        if (sh.length) { let w = 0; sh.forEach(c => (w += 1 / (CARRIERS[c] || 1))); sMotif = w * sh.length / Math.sqrt(m.length); }

        let sTitle = 0;
        const tw = TWORDS[t.n] || [];
        if (tw.length) {
          let hit = 0, tot = 0, rare = false;
          tw.forEach(w => { const g = TIDF(w); tot += g; if (bag.has(w)) { hit += g; if (TDF[w] <= o.rareTitle) rare = true; } });
          sTitle = rare ? hit / tot : 0;                  // a title counts only if it names something rare
        }

        let sVocab = 0, vHit = 0;
        if (t.v) {
          for (let i = 0; i < t.v.length; i++) { const [w, wt] = t.v[i]; if (bag.has(w)) { sVocab += wt; vHit++; } }
          if (vHit < 3) sVocab = 0;                     // a type's vocabulary must agree in several words
        }
        const score = o.wMotif * sMotif + o.wTitle * sTitle + o.wVocab * sVocab;
        return score > 0 ? { t, sh, score, sMotif, sTitle, sVocab, vHit } : null;
      }).filter(Boolean).sort((a, b) => b.score - a.score || (a.t.n < b.t.n ? -1 : 1)).slice(0, o.maxTypes);
      const top = scored.length ? scored[0].score : 1;

      const fns = [];
      CUES.forEach(([n, re]) => {
        const m = low.match(re);
        if (m) fns.push({ n, at: low.indexOf(m[0]), evidence: "cue: " + m[0].trim() });
      });
      fns.sort((a, b) => a.n - b.n);

      return {
        motifs: motifs.map(m => ({ code: m.code, evidence: "matched on " + m.which.join(", ") })),
        unindexed: [],
        functions: fns.slice(0, 12),
        types: scored.map(x => {
          const why = [];
          if (x.sh.length) why.push(x.sh.length + (x.sh.length === 1 ? " motif" : " motifs") + " shared");
          if (x.sTitle) why.push("title words in the text");
          if (x.sVocab) why.push(x.vHit + " words typical of tales of this type");
          return { n: x.t.n, confidence: Math.min(0.95, x.score / top * 0.85), parts: { motif: x.sMotif, title: x.sTitle, vocab: x.sVocab },
                   reason: "Ranked on " + why.join(", ") + ". No model judged it." };
        }),
        outside: "",
        verdict: motifs.length || scored.length
          ? "Matched mechanically: " + motifs.length + " motifs, " + fns.length + " functions, no inference used."
          : "Nothing in this text uses the index's vocabulary. Mechanical matching found no purchase."
      };
    }

    /* shortlist for READ mode: relaxed thresholds, more motifs, more types */
    function candidates(text, nM, nT) {
      const r = mechanical(text, { minCov: 0.3, shortMinN: 1, maxMotifs: nM || 150, maxTypes: nT || 60 });
      return { motifs: r.motifs.map(x => x.code), types: r.types.map(x => x.n) };
    }

    return { mechanical, candidates, stats: { motifs: N, vocab: Object.keys(DF).length, types: TYPES.length } };
  }

  const api = { createMatcher, DEFAULTS, stem, contentOf, wordsOf, STOP, SYN, CUES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Matcher = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
