"""Builds ../dictionary.js, every single word in WordNet 3.1, each made of something.

A noun WordNet knows the parts or substance of is made of those (BRICK of CLAY, BRIDGE of PILOTHOUSE).
Every other word is made of the words of its definition, in order. Words outside WordNet that the
definitions need (OF, THE, TO...) are made of themselves. sandbox/word-world/matter.js still wins wherever it has an entry.

  python3 build.py /path/to/wordnet31     (the folder with data.noun, index.noun, noun.exc ...)

WordNet 3.1 Copyright 2011 by Princeton University. All rights reserved. Used under the WordNet
license, which is repeated in full at the top of dictionary.js."""
import re, sys, os, collections

WN = sys.argv[1]
LEX = {}  # lexname number -> kind
for l in open(os.path.join(WN, 'lexnames')):
    n, name, _ = l.split()
    LEX[int(n)] = name
KIND = {'noun.artifact': 'built', 'noun.substance': 'stuff', 'noun.food': 'stuff', 'noun.plant': 'living', 'noun.animal': 'living',
        'noun.body': 'living', 'noun.person': 'living', 'noun.location': 'place', 'noun.object': 'place'}
ALPHA = re.compile(r'^[a-z]{1,24}$')

syn = {}  # (pos, offset) -> (lexname, lemmas, pointers, gloss)
for pos, f in [('n', 'noun'), ('v', 'verb'), ('a', 'adj'), ('r', 'adv')]:
    for l in open(os.path.join(WN, 'data.' + f), encoding='utf-8', errors='replace'):
        if l.startswith(' '): continue
        head, _, gloss = l.partition('|')
        p = head.split()
        off, lex, wc = p[0], int(p[1]), int(p[3], 16)
        lemmas = [re.sub(r'\(.*\)$', '', p[4 + 2 * i]).lower() for i in range(wc)]
        i = 4 + 2 * wc; pc = int(p[i]); i += 1; ptrs = []
        for _ in range(pc):
            ptrs.append((p[i], p[i + 1], p[i + 2])); i += 4
        syn[(pos, off)] = (LEX[lex], lemmas, ptrs, gloss.strip())

order = collections.OrderedDict()  # word -> primary synset, nouns first
for pos, f in [('n', 'noun'), ('v', 'verb'), ('a', 'adj'), ('r', 'adv')]:
    for l in open(os.path.join(WN, 'index.' + f), encoding='utf-8'):
        if l.startswith(' '): continue
        p = l.split(); w = p[0]
        if not ALPHA.match(w) or w in order: continue
        n_syn = int(p[2]); offs = p[-n_syn:]
        order[w] = (pos, offs[0])
WORDS = set(order)

EXC = {}
for f in ['noun.exc', 'verb.exc', 'adj.exc', 'adv.exc']:
    for l in open(os.path.join(WN, f)):
        a = l.split()
        if len(a) >= 2: EXC.setdefault(a[0], a[1])
def base(t):
    if t in WORDS: return t
    if t in EXC and EXC[t] in WORDS: return EXC[t]
    for suf, rep in [('ies', 'y'), ('es', ''), ('s', ''), ('ied', 'y'), ('ed', ''), ('ed', 'e'), ('ing', ''), ('ing', 'e'), ('er', ''), ('est', ''), ('ly', '')]:
        if t.endswith(suf) and len(t) > len(suf) + 1:
            b = t[:-len(suf)] + rep
            if b in WORDS: return b
    return None

first_alpha = lambda key: next((x for x in syn[key][1] if ALPHA.match(x)), None)
extra = collections.Counter()  # words definitions need that WordNet lacks
out = {}
for w, key in order.items():
    lexname, lemmas, ptrs, gloss = syn[key]
    parts = []
    if key[0] == 'n':
        for sym, off, pos in ptrs:
            if sym in ('%s', '%p', '%m'):
                t = first_alpha((pos, off))
                if t and t != w and t not in parts: parts.append(t)
    g = gloss.split(';')[0].split('"')[0]
    toks = []
    for t in re.findall(r"[a-z]+", g.lower()):
        b = base(t) if (t in WORDS or len(t) > 3) else None   # short function words (its, was, has) stay as they are
        if b: toks.append(t if b == t else t + ':' + b)   # the word as written, and the entry it is a form of
        elif len(t) > 1 or t in ('a', 'i'): toks.append(t); extra[t] += 1
        if len(toks) >= 16: break
    out[w] = (KIND.get(lexname, 'idea'), 'm', parts[:9], toks) if parts else (KIND.get(lexname, 'idea'), 'd', toks or [w], [])
for t in extra:
    if t not in out: out[t] = ('idea', 'd', [t], [])

lic = open(os.path.join(WN, 'LICENSE')).read().replace('*/', '* /')
lines = ['%s|%s|%s|%s' % (w.upper(), k, m, ' '.join(x.upper() for x in parts)) + ('|' + ' '.join(x.upper() for x in also) if also else '') for w, (k, m, parts, also) in sorted(out.items())]
here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, '..', 'dictionary.js'), 'w') as f:
    f.write('/* Every word in WordNet 3.1, each made of its parts or of its definition. Built by dictionary/build.py; do not edit by hand.\n   One line per word: WORD|kind|m (made of) or d (definition)|the words it is made of, then for m words |the words of its definition.\n\n' + lic + '\n*/\n')
    f.write('window.ALLWORDS = ' + repr('\n'.join(lines)).replace("'", '"') + ';\n')
print(len(lines), 'words;', sum(1 for v in out.values() if v[1] == 'm'), 'made of parts;', len([t for t in extra if t not in order]), 'outside WordNet')
