#!/usr/bin/env python3
"""Builds loom/motif-transitions.json: which motif follows which, counted from
the ordered motif lists of the tale-type entries in two indexes already on the
site, with each source counted on its own.

  python3 scripts/loom-motif-transitions.py      (after scripts/loom-folk.py)

Sources:
  three-indexes  the TYPES entries in three-indexes/index.html (as copied into
                 loom/folk.json by scripts/loom-folk.py), field `m`
  stories        the type entries in stories/data.json, field t[i][3], which
                 are indexes into its motif list m (code first)

A pair is two motifs side by side in one entry's list, in the order the entry
gives them; a motif repeated next to itself is not a pair. Codes that the
merged motif index does not know are dropped. These are counts from indexes,
not probabilities from a model, and the page labels them so.

The stories/tellings/ texts are not used: they carry no motif tags, and the
deterministic matcher, run over them, mostly finds motifs other than the ones
their own tale types list, so counts from them would be counts of its guesses."""
import json, os
from collections import Counter, defaultdict

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
folk = json.load(open(os.path.join(ROOT, 'loom', 'folk.json'), encoding='utf-8'))
MOTIFS = folk['MOTIFS']
data = json.load(open(os.path.join(ROOT, 'stories', 'data.json'), encoding='utf-8'))

lists = {
    'three-indexes': [(t['n'], t.get('m') or []) for t in folk['TYPES']],
    'stories': [(t[0], [data['m'][i][0] for i in t[3]]) for t in data['t']],
}
per = {}; dropped = {}; kept_lists = {}
for src, ls in lists.items():
    c = defaultdict(Counter); pairs = 0; drop = 0; keep = {}
    for n, codes in ls:
        drop += sum(1 for x in codes if x not in MOTIFS)
        s = [x for x in codes if x in MOTIFS]
        if s: keep[n] = s
        for x, y in zip(s, s[1:]):
            if x != y: c[x][y] += 1; pairs += 1
    per[src] = c; dropped[src] = drop; kept_lists[src] = keep
    print(src, 'entries', len(ls), 'pairs', pairs, 'motifs with a successor', len(c), 'unknown codes dropped', drop)

srcs = list(lists)
nxt = {}
for x in sorted(set().union(*[set(per[s]) for s in srcs])):
    tot = Counter()
    for s in srcs: tot.update(per[s].get(x, {}))
    rows = sorted(tot.items(), key=lambda kv: (-kv[1], kv[0]))[:24]
    nxt[x] = [[y, n] + [per[s].get(x, {}).get(y, 0) for s in srcs] for y, n in rows]

out = {
    'note': 'Which motif follows which in the ordered motif lists of tale-type entries. Counts from the indexes, not model probabilities. Each row: [motif, total, then one count per source in the order of `sources`].',
    'sources': [{'name': s, 'entries': len(lists[s]), 'pairs': sum(sum(v.values()) for v in per[s].values()),
                 'motifs': len(per[s]), 'dropped': dropped[s]} for s in srcs],
    'next': nxt,
    # the stories/ lists, for the fallback that counts motifs sharing a tale type (three-indexes lists are in folk.json)
    'lists': {'stories': kept_lists['stories']},
}
p = os.path.join(ROOT, 'loom', 'motif-transitions.json')
json.dump(out, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('motifs with a successor in either', len(nxt), 'bytes', os.path.getsize(p))
