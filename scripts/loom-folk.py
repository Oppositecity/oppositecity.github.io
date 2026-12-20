#!/usr/bin/env python3
"""Builds what loom/'s motif, tale and arc rungs read, from the folklore index
already on the site, so both pages read the same data and the same matcher.

  python3 scripts/loom-folk.py

Writes:
  shared/match.js   the deterministic matcher, copied verbatim out of
                    three-indexes/index.html (it says it is one source for
                    several consumers); rerun this script after it changes.
  loom/folk.json    MOTIFS, ALT and TYPES as three-indexes/ has them.
Then run scripts/loom-motif-transitions.py, which counts which motif follows
which from these TYPES and from stories/data.json."""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(ROOT, 'three-indexes', 'index.html'), encoding='utf-8').read()

def grab(name, opener):
    m = re.search(r'^' + name + r' = (' + re.escape(opener) + r'.*?);?\s*$', src, re.M)
    if not m: sys.exit('could not find ' + name + ' in three-indexes/index.html')
    return json.loads(m.group(1).rstrip(';'))

MOTIFS = grab('MOTIFS', '{'); ALT = grab('ALT', '{'); TYPES = grab('TYPES', '[')

a = src.index('(function (root) {\n  "use strict";')
b = src.index('})(typeof globalThis !== "undefined" ? globalThis : this);', a) + len('})(typeof globalThis !== "undefined" ? globalThis : this);')
head = ('/* The deterministic folklore matcher, copied verbatim from three-indexes/index.html\n'
        '   by scripts/loom-folk.py. Do not edit here: change it there and rerun the script.\n'
        '   Used by loom/ (motif and tale rungs). */\n')
open(os.path.join(ROOT, 'shared', 'match.js'), 'w', encoding='utf-8').write(head + src[a:b] + '\n')

slim_types = [{k: t[k] for k in ('n', 't', 'm', 'titles', 'aliases', 'v') if k in t} for t in TYPES]
out = {'note': 'From three-indexes/ (merged Thompson motif index and ATU tale types). Motif transitions are in loom/motif-transitions.json.',
       'MOTIFS': MOTIFS, 'ALT': ALT, 'TYPES': slim_types}
p = os.path.join(ROOT, 'loom', 'folk.json')
json.dump(out, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('motifs', len(MOTIFS), 'types', len(TYPES), 'bytes', os.path.getsize(p))
