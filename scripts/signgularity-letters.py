"""Draws the letters of signgularity/ and writes signgularity/letters.js.

    pip install shapely numpy
    python3 scripts/signgularity-letters.py

Every sign is built from slabs, rings and strokes of one weight, joined as exact
shapes (no pixels), so no outline crosses or touches itself. That was the cause
of the hole in the old Q and the pinch in the old B. Height 3, stem .42."""
import json, math, os
import numpy as np
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union as U
from shapely.affinity import scale, rotate, translate
S, B = .42, .39                                   # stem, bar
P = lambda *p: Polygon(p)
def el(cx, cy, rx, ry, n=2.25, k=72):              # a slightly squared ellipse
    t = np.linspace(0, 2 * math.pi, k, endpoint=False); c, s = np.cos(t), np.sin(t)
    return Polygon(np.c_[cx + rx * np.sign(c) * abs(c) ** (2 / n), cy + ry * np.sign(s) * abs(s) ** (2 / n)])
def ring(cx, cy, rx, ry, s=S, b=B): return el(cx, cy, rx, ry) - el(cx, cy, rx - s, ry - b)
def bowl(x1, y0, y1, rx):                          # a stem's bowl: flat at the left, round at the right
    def half(x0, xr, a, b, r): return U([box(x0, a, xr - r, b), el(xr - r, (a + b) / 2, r, (b - a) / 2) & box(xr - r, a - 1, xr + 1, b + 1)])
    return half(0, x1, y0, y1, rx) - half(S, x1 - S, y0 + B, y1 - B, rx - S)
def bez(*segs):
    o = []
    for p in segs:
        p = np.array(p, float)
        for i in range(0 if not o else 1, 15):
            t = i / 14; o.append(tuple((1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]))
    return LineString(o)
def pen(line, w=S): return line.buffer(w / 2, cap_style=2, join_style=1, quad_segs=10)
def mir(g, x): return scale(g, -1, 1, origin=(x, 0))
def pair(g, x): return U([g, mir(g, x)])
stem = lambda x=0, a=0, b=3: box(x, a, x + S, b)
G = {}
legs = P((0, 0), (.74, 3), (1.3, 3), (2.04, 0)); G['A'] = U([legs - P((.46, -1e-3), (1.58, -1e-3), (1.02, 2.27)), legs & box(0, .66, 3, 1.03)])
G['B'] = U([bowl(1.92, 1.36, 3, .8), bowl(2.1, 0, 1.36 + B, .86)])
O = ring(1.06, 1.5, 1.06, 1.5)
G['O'] = O
G['C'] = O - box(1.06, .98, 3, 2.02)
G['G'] = U([O - box(1.06, 1.2, 3, 2.02), box(1.1, 1.2, 2.12, 1.58)])
G['D'] = bowl(2.18, 0, 3, 1.15)
G['E'] = U([stem(), box(0, 0, 1.9, B), box(0, 3 - B, 1.9, 3), box(0, 1.34, 1.66, 1.34 + B)])
G['F'] = U([stem(), box(0, 3 - B, 1.9, 3), box(0, 1.3, 1.62, 1.3 + B)])
G['H'] = U([stem(), stem(1.68), box(0, 1.33, 2.1, 1.33 + B)])
G['I'] = stem()
G['J'] = U([stem(1.26, .9), ring(.84, .92, .84, .92) & box(-1, -1, 3, .92)])
G['K'] = U([stem(), P((.3, .83), (.3, 1.44), (1.5, 3), (2.04, 3)), P((.66, 1.5), (1.02, 1.8), (2.12, 0), (1.58, 0))])
G['L'] = U([stem(), box(0, 0, 1.86, B)])
G['M'] = U([stem(), stem(2.08), pair(P((0, 3), (.5, 3), (1.5, .7), (1.0, .7)), 1.25)])
G['N'] = U([stem(), stem(1.72), P((0, 3), (.5, 3), (2.14, 0), (1.64, 0))])
G['P'] = U([stem(), bowl(2.06, 1.12, 3, .95)])
G['R'] = U([stem(), bowl(2.06, 1.24, 3, .9), P((.78, 1.4), (1.28, 1.4), (2.16, 0), (1.64, 0))])
G['Q'] = U([O, P((1.02, .78), (1.36, 1.06), (2.3, -.06), (1.96, -.34))])
G['S'] = pen(bez([(1.79, 2.2), (1.72, 2.62), (1.42, 2.8), (1.0, 2.8)], [(1.0, 2.8), (.5, 2.8), (.22, 2.58), (.22, 2.2)], [(.22, 2.2), (.22, 1.76), (.6, 1.64), (1.0, 1.54)], [(1.0, 1.54), (1.45, 1.43), (1.82, 1.28), (1.82, .82)], [(1.82, .82), (1.82, .42), (1.48, .2), (1.02, .2)], [(1.02, .2), (.56, .2), (.24, .4), (.19, .84)]), .41)
G['T'] = U([box(0, 3 - B, 2.1, 3), stem(.84)])
G['U'] = U([stem(0, 1.05), stem(1.68, 1.05), ring(1.05, 1.06, 1.05, 1.06) & box(-1, -1, 3, 1.06)])
G['V'] = P((0, 3), (.45, 3), (1.02, .72), (1.59, 3), (2.04, 3), (1.29, 0), (.75, 0))
G['W'] = pair(U([P((0, 3), (.43, 3), (1.0, 0), (.57, 0)), P((.57, 0), (1.0, 0), (1.605, 2.7), (1.175, 2.7))]), 1.39)
G['X'] = pair(P((0, 0), (.5, 0), (2.06, 3), (1.56, 3)), 1.03)
G['Y'] = U([pair(P((0, 3), (.48, 3), (1.25, 1.2), (.83, 1.2)), 1.04), stem(.83, 0, 1.3)])
G['Z'] = U([box(0, 0, 2, B), box(0, 3 - B, 2, 3), P((0, B), (.52, B), (2, 3 - B), (1.48, 3 - B))])
# digits
G['0'] = ring(.96, 1.5, .96, 1.5)
G['1'] = U([stem(.68), P((.75, 3), (.75, 2.5), (.06, 2.02), (.06, 2.5), (.7, 3))])
G['2'] = U([pen(bez([(.21, 2.05), (.21, 2.55), (.5, 2.8), (.95, 2.8)], [(.95, 2.8), (1.42, 2.8), (1.68, 2.52), (1.68, 2.12)], [(1.68, 2.12), (1.68, 1.45), (.85, 1.15), (.28, .2)])) & box(-1, .0, 3, 4), box(0, 0, 1.92, B)])
G['3'] = U([pen(bez([(.2, 2.18), (.24, 2.6), (.52, 2.8), (.92, 2.8)], [(.92, 2.8), (1.36, 2.8), (1.62, 2.56), (1.62, 2.2)], [(1.62, 2.2), (1.62, 1.82), (1.36, 1.6), (.92, 1.6)], ), .41), pen(bez([(.92, 1.6), (1.42, 1.6), (1.74, 1.34), (1.74, .9)], [(1.74, .9), (1.74, .46), (1.42, .2), (.95, .2)], [(.95, .2), (.5, .2), (.22, .42), (.18, .88)]), .41), box(.62, 1.405, .96, 1.79)])
G['4'] = U([stem(1.2), box(0, .62, 2.02, .62 + B), P((0, .9), (.48, .9), (1.3, 3), (1.2, 3), (.94, 3))])
G['5'] = U([box(.2, 3 - B, 1.78, 3), P((.2, 3), (.62, 3), (.56, 1.45), (.14, 1.45)), pen(bez([(.3, 1.52), (.5, 1.76), (.72, 1.8), (.95, 1.8)], [(.95, 1.8), (1.45, 1.8), (1.73, 1.5), (1.73, 1.0)], [(1.73, 1.0), (1.73, .5), (1.42, .2), (.94, .2)], [(.94, .2), (.5, .2), (.24, .42), (.18, .8)]), .41)])
six = U([ring(.98, .98, .98, .98), pen(bez([(.21, 1.0), (.21, 2.3), (.5, 2.8), (1.02, 2.8)], [(1.02, 2.8), (1.4, 2.8), (1.62, 2.62), (1.7, 2.3)]), .42)])
G['6'] = six; G['9'] = rotate(six, 180, origin=(.98, 1.5))
G['7'] = U([box(0, 3 - B, 1.9, 3), P((1.44, 3 - B), (1.9, 3 - B), (.96, 0), (.5, 0))])
G['8'] = U([ring(.98, 2.2, .86, .8), ring(.98, .88, .98, .88)])
# marks
dot = lambda x=0, y=0: box(x, y, x + .5, y + .5)
G['.'] = dot(); G[':'] = U([dot(), dot(0, 1.4)]); G['!'] = U([dot(), P((.02, 3), (.48, 3), (.4, .85), (.1, .85))])
tail = P((0, 0), (.5, 0), (.5, .5), (0, .5)); comma = U([tail, P((.1, 0), (.5, 0), (.24, -.55), (-.06, -.55))])
G[','] = comma; G["'"] = translate(comma, 0, 2.5); G['"'] = U([translate(comma, 0, 2.5), translate(comma, .8, 2.5)]); G[';'] = U([comma, dot(0, 1.4)])
G['-'] = box(0, 1.25, 1.1, 1.25 + B); G['+'] = U([box(0, 1.3, 1.7, 1.3 + B), box(.64, .64, 1.06, 2.34)]); G['='] = U([box(0, .9, 1.7, .9 + B), box(0, 1.7, 1.7, 1.7 + B)])
G['/'] = P((0, -.2), (.44, -.2), (1.6, 3.2), (1.16, 3.2))
G['?'] = U([pen(bez([(.2, 2.08), (.2, 2.56), (.5, 2.8), (.92, 2.8)], [(.92, 2.8), (1.36, 2.8), (1.62, 2.55), (1.62, 2.16)], [(1.62, 2.16), (1.62, 1.55), (.9, 1.6), (.9, .85)])), dot(.65, 0)])
G['&'] = pen(bez([(2.14, .12), (1.5, .8), (.48, 1.86), (.48, 2.3)], [(.48, 2.3), (.48, 2.62), (.68, 2.8), (.96, 2.8)], [(.96, 2.8), (1.26, 2.8), (1.44, 2.62), (1.44, 2.34)], [(1.44, 2.34), (1.44, 1.72), (.21, 1.6), (.21, .84)], [(.21, .84), (.21, .42), (.5, .2), (.88, .2)], [(.88, .2), (1.4, .2), (1.78, .7), (1.9, 1.44)]), .4)
G['#'] = U([P((.28, 0), (.66, 0), (1.02, 3), (.64, 3)), P((1.12, 0), (1.5, 0), (1.86, 3), (1.48, 3)), box(.1, .8, 2.02, 1.16), box(.1, 1.84, 2.02, 2.2)])
G['*'] = U([rotate(box(.66, 1.6, 1.0, 3.0), a, origin=(.83, 2.3)) for a in (0, 60, 120)])

def rnd(r):
    r = list(r.coords)[:-1]; o = []
    for x, y in r:
        q = (round(x * 1000), round(y * 1000))
        if not o or q != o[-1]: o.append(q)
    return o
out, rep = {}, []
for ch, g in G.items():
    g = g.buffer(0).simplify(.0015); parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    for p in parts:
        assert p.is_valid, ch
        rings = [p.exterior, *p.interiors]
        for i, a in enumerate(rings):
            for b in rings[i + 1:]: assert a.distance(b) > .1, (ch, a.distance(b))
        assert p.buffer(-.1).geom_type == 'Polygon', (ch, 'a joint thinner than .2')
    out[ch] = [[[c for pt in rnd(r) for c in pt] for r in (p.exterior, *p.interiors)] for p in parts]
    rep.append(f"{ch}:{sum(len(p.interiors) for p in parts)}")
f = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'signgularity', 'letters.js')
open(f, 'w').write('/* The letters of SIGNGULARITY: outline, then counters, in thousandths, height 3000.\n   Written by scripts/signgularity-letters.py; change them there. */\nwindow.SIGNS=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(os.path.getsize(f), 'bytes; counters', ' '.join(rep))
