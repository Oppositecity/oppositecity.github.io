#!/usr/bin/env python3
"""Builds shared/words/full.js, the big word list behind QUICK, KITH and
LINEAGE, from WordNet 3.0 and the common list (shared/words/common.js).

  pip install nltk && python3 -c "import nltk; nltk.download('wordnet')"
  python3 scripts/words-build.py           writes shared/words/full.js
  python3 scripts/words-build.py --check   only measures the rule (below)

The common list keeps its own fields exactly, so the words the pieces already
knew still mean what they meant. Every other single word in WordNet (letters
only, as the pieces read text; no names of people, places or groups, which
WordNet writes with a capital, as the common list has none) gets fields by the same kind of rule, from the
same field names, so a new word can be kin to an old one:

  its first two senses; for an adjective or adverb, the nouns it names
  (attributes, related nouns, the word it comes from); then up the
  hypernyms, five steps at most; keep the names that are already fields;
  the nearest six, nearer senses first on a tie, then the commoner field.
  A word with fewer than two gets its verb group (v:motion, ...), as the
  common list does.

The common list's own maker is not in this repo. Measured against it, this
rule agrees on about 62% of each word's fields (Jaccard, --check), so the
new words are close kin to the old method, not a copy of it.

Forms that point to a lexicon word (were -> be) grow too: WordNet's own
lists of irregular forms, where the base is in the full list."""
import collections, json, os, random, re, sys

from nltk.corpus import wordnet as wn

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
COMMON = os.path.join(ROOT, 'shared', 'words', 'common.js')
FULL = os.path.join(ROOT, 'shared', 'words', 'full.js')
SENSES, DEPTH, CAP = 2, 5, 6


def read_common():
    s = open(COMMON, encoding='utf-8').read()
    return json.loads(re.search(r'OC_WORDS_COMMON=(\{.*\});', s, re.S).group(1))


P = read_common()
T = P['t']
TS = set(T)
OLD = {e.split(':')[0]: [T[int(x)] for x in e.split(':')[1].split('.')] for e in P['w'].split('|')}
POP = collections.Counter(t for v in OLD.values() for t in v)


def name(s):
    return s.lemmas()[0].name()


def nouns(s):
    """The nouns an adjective or adverb sense stands for."""
    out = []
    if s.pos() in 'as':
        out += s.attributes()
        for l in s.lemmas():
            out += [r.synset() for r in l.derivationally_related_forms() if r.synset().pos() == 'n']
            out += [p.synset() for p in l.pertainyms()]
    elif s.pos() == 'r':
        for l in s.lemmas():
            for p in l.pertainyms():
                q = p.synset()
                out += [q] if q.pos() == 'n' else nouns(q)
    # nltk keeps some of these links in sets, whose order changes from run to
    # run; sort them so the build is the same everywhere
    return sorted(set(out), key=lambda x: x.name())


def is_name(w):
    """Every sense of it is written with a capital: a person, place or group."""
    ls = [l for s in wn.synsets(w) for l in s.lemmas() if l.name().lower() == w]
    return bool(ls) and all(l.name()[0].isupper() for l in ls)


def fields(w):
    syn = wn.synsets(w)[:SENSES]
    near = {}
    for si, s in enumerate(syn):
        starts = [(s, 0)] if s.pos() in 'nv' else [(x, 1) for x in nouns(s)]
        for st, d0 in starts:
            todo, seen = [(st, d0)], {st}
            while todo:
                x, d = todo.pop(0)
                if x is not s:
                    n = name(x)
                    if n in TS and n != w:
                        near.setdefault(n, (d, si))
                if d < DEPTH:
                    for h in sorted(x.hypernyms() + x.instance_hypernyms(), key=lambda y: y.name()):
                        if h not in seen:
                            seen.add(h); todo.append((h, d + 1))
    best = sorted(near, key=lambda n: (near[n][0], near[n][1], -POP[n], n))[:CAP]
    if len(best) < 2:
        for s in syn:
            g = s.lexname().replace('verb.', 'v:')
            if g in TS and g not in best:
                best.append(g)
    return sorted(best)


def check():
    random.seed(1)
    sample = random.sample(sorted(OLD), 2000)
    j = 0.0
    for w in sample:
        a, b = set(fields(w)), set(OLD[w])
        j += len(a & b) / len(a | b) if a | b else 1
    print('agrees with the common list on %.1f%% of fields (mean Jaccard, %d words)' % (100 * j / len(sample), len(sample)))


def build():
    words = dict(OLD)
    for lem in wn.all_lemma_names():
        if lem in words or not re.fullmatch(r'[a-z]{2,}', lem) or is_name(lem):
            continue
        f = fields(lem)
        if len(f) >= 2:
            words[lem] = f
    alias = dict(e.split(':') for e in P['a'].split('|') if ':' in e)
    for pos in 'nvar':
        for form, bases in wn._exception_map[pos].items():
            if form in words or form in alias or not re.fullmatch(r'[a-z]{2,}', form):
                continue
            b = next((b for b in sorted(bases) if b in words), None)
            if b:
                alias[form] = b
    idx = {t: i for i, t in enumerate(T)}
    w = '|'.join(k + ':' + '.'.join(str(idx[t]) for t in v) for k, v in sorted(words.items()))
    a = '|'.join(k + ':' + v for k, v in sorted(alias.items()))
    data = json.dumps({'t': T, 'w': w, 'a': a}, separators=(',', ':'))
    head = ('/* The full word list for Opposite City\'s word pieces: every single word in\n'
            '   WordNet 3.0 but names (%s words), each with its fields of meaning, and %s forms\n'
            '   that point to a lexicon word. The common list\'s %s words keep their\n'
            '   own fields. Built by scripts/words-build.py; do not edit by hand.\n'
            '   WordNet 3.0 is Princeton University\'s, under its own free licence:\n'
            '   https://wordnet.princeton.edu/license-and-commercial-use */\n'
            % (format(len(words), ','), format(len(alias), ','), format(len(OLD), ',')))
    open(FULL, 'w', encoding='utf-8').write(head + 'self.OC_WORDS_FULL=' + data + ';\n')
    print('wrote', FULL, len(words), 'words,', len(alias), 'forms,', os.path.getsize(FULL), 'bytes')


if __name__ == '__main__':
    check() if '--check' in sys.argv else build()
