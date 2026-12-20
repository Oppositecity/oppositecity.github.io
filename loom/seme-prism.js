/* SEME-PRISM: how a word reads against the word that stood in its place and
   against the words before it, on the PRISM lenses (shared/lenses.js over
   /prism/lex.txt). A name for this page's own measures, not an outside method.

   Every measure is a mean of gaps on the 0-100 lens scale, taken only over the
   lenses both sides have ratings for. A word no study rated has no profile and
   gets no contrast or drift: null, never 0, and nothing is filled in.

     surprisal(p)        -log2 p, in bits (null for p <= 0)
     profile(word)       {lensKey: score or null}, cached
     meanProfile(words)  per lens, the mean over the words rated on it
     gap(p, q)           {mean, n, top:{key, d}, family} or null; family is the
                         lens family whose own mean gap is largest (null when
                         every gap is 0)
     families(p)         {family: mean score over its rated lenses, or null}
     phrase(text)        meanProfile of the words of a phrase (a motif's gloss,
                         a tale type's title), or null when none is rated
     read(word, stood, context)
                         {rated, contrast, drift}: contrast is the gap to the
                         word that stood there, drift the gap to the mean
                         profile of the context words; each null when it
                         cannot be measured

   Used by loom/. Classic script: sets window.semePrism. */
(function (root) {
  'use strict';
  function create(lenses, scoreOf) {
    var cache = new Map();
    function axes() { return lenses.axes; }
    function famOf(k) { var a = lenses.axis(k); return a ? a.family : null; }
    function profile(word) {
      if (!word) return null;
      var key = String(word).toLowerCase();
      if (cache.has(key)) return cache.get(key);
      var o = {}, any = false;
      axes().forEach(function (a) { var v = scoreOf(word, a.key); o[a.key] = v == null ? null : v; if (v != null) any = true; });
      var r = any ? o : null;
      cache.set(key, r);
      return r;
    }
    function meanProfile(words) {
      var o = {}, any = false;
      axes().forEach(function (a) {
        var s = 0, k = 0;
        words.forEach(function (w) { var p = profile(w); if (p && p[a.key] != null) { s += p[a.key]; k++; } });
        o[a.key] = k ? s / k : null; if (k) any = true;
      });
      return any ? o : null;
    }
    function gap(p, q) {
      if (!p || !q) return null;
      var s = 0, k = 0, top = null, fs = {};
      axes().forEach(function (a) {
        var x = p[a.key], y = q[a.key]; if (x == null || y == null) return;
        var d = x - y; s += Math.abs(d); k++;
        if (!top || Math.abs(d) > Math.abs(top.d)) top = { key: a.key, d: d };
        var f = fs[a.family] || (fs[a.family] = { s: 0, n: 0 }); f.s += Math.abs(d); f.n++;
      });
      if (!k) return null;
      var fam = null, best = -1;
      Object.keys(fs).forEach(function (f) { var m = fs[f].s / fs[f].n; if (m > best) { best = m; fam = f; } });
      if (!(best > 0)) fam = null;   // no gap anywhere: no family is apart
      return { mean: s / k, n: k, top: top, family: fam };
    }
    function families(p) {
      var o = {};
      axes().forEach(function (a) { o[a.family] = o[a.family] || { s: 0, n: 0 }; if (p && p[a.key] != null) { o[a.family].s += p[a.key]; o[a.family].n++; } });
      Object.keys(o).forEach(function (f) { o[f] = o[f].n ? o[f].s / o[f].n : null; });
      return o;
    }
    function phrase(text) {
      var ws = String(text || '').toLowerCase().match(/[a-z\u00e0-\u024f']{3,}/g) || [];
      return meanProfile(ws);
    }
    function read(word, stood, context) {
      var p = profile(word);
      if (!p) return { rated: false, contrast: null, drift: null };
      var ctx = Array.isArray(context) ? meanProfile(context) : context;
      return { rated: true, contrast: stood ? gap(p, profile(stood)) : null, drift: gap(p, ctx) };
    }
    return { profile: profile, meanProfile: meanProfile, phrase: phrase, gap: gap, families: families, read: read, famOf: famOf, clear: function () { cache.clear(); } };
  }
  function surprisal(p) { return p > 0 ? -Math.log2(p) : null; }
  root.semePrism = { create: create, surprisal: surprisal, name: 'SEME-PRISM' };
})(typeof window !== 'undefined' ? window : globalThis);
