"""Hand-drawn style play diagrams from charted snaps: alignments, routes, motion, point of attack and rushers are charted.
Run blocking is the standard rule for the scheme (PFF's feed does not chart who blocked whom), and pages say so."""
import re, html
from label import BACK
esc = lambda x: html.escape(str('' if x is None else x))
GX = {'LE': -6.6, 'LT': -3.4, 'LG': -1.95, 'ML': -.65, 'MR': .65, 'RG': 1.95, 'RT': 3.4, 'RE': 6.6}
W, LOS = 300, 112
fx = lambda x: W / 2 + (1 if x > 0 else -1) * (abs(x) * 8.6 if abs(x) <= 2.8 else 24 + (min(abs(x), 27) - 2.8) * 4.85)
fy = lambda y: LOS - max(-8, min(y, 20)) * 5
def path(P, cls='', arrow=True):
    return f'<path class="{cls}" d="M' + ' L'.join(f'{fx(x):.0f} {fy(y):.0f}' for x, y in P) + f'"{' marker-end="url(#a)"' if arrow else ""}/>'
def route(lab, d, x, dep, side=0):
    """charted route name and depth -> points, in yards; o = toward the sideline"""
    o = side or (1 if x > 0 else -1); s = (x, -dep); d = max(d if d is not None else 6, 1)
    f = lambda *a: [s] + [(x + o * dx, y) for dx, y in a]
    if lab in ('go', 'go (stutter)', 'double move'): return f((0, 19))
    if lab == 'seam': return f((0, 19))
    if lab == 'fade': return f((1, 3), (3, 19))
    if lab == 'wheel': return f((4, 1), (6, 4), (6, 18))
    if lab in ('slant', 'slant-curl'): return f((0, 2), (-max(4, d), 2 + d))
    if lab in ('out', 'out-curl'): return f((0, d), (6, d))
    if lab == 'dig': return f((0, d), (-9, d))
    if lab in ('curl', 'cross-curl'): return f((0, d + 1.5), (-1.2, d - .3))
    if lab == 'comeback': return f((0, d + 2.5), (2.5, d - .3))
    if lab == 'corner': return f((0, max(4, d - 5)), (6, d + 3))
    if lab == 'post': return f((0, max(5, d - 4)), (-6, d + 4))
    if lab in ('drag', 'shallow cross'): return f((-2, 2), (-15, max(2, min(d, 4))))
    if lab in ('over', 'deep over'): return f((0, max(2, d * .4)), (-16, d))
    if lab in ('flat', 'check-flat'): return f((3, .5), (8, min(d, 3)))
    if lab in ('swing', 'jet screen'): return f((4, -dep), (10, -max(1, dep - 3)))
    if lab in ('screen', 'bubble screen'): return f((2.5, -dep - .8), (4, -dep - .3))
    if lab == 'tunnel screen': return f((-3.5, -1.5))
    if lab in ('check-down', 'check-release'): return f((1.5, .5), (1.5, 4))
    if lab == 'angle': return f((3, 1), (-2, 6))
    return f((0, d))
def blocks(s, st, d):
    """d = +1 play goes to the drawing's right"""
    c = s['call']; L = {-2: -2.6, -1: -1.3, 0: 0, 1: 1.3, 2: 2.6}; o = []
    if d == 0: return ''
    for k, x in L.items():
        if c in ('Inside Zone', 'Split Zone'): o.append(path([(x, 0), (x + .5 * d, 1.8)], 'bl', False))
        elif c == 'Outside Zone': o.append(path([(x, 0), (x + 1.2 * d, 1.5)], 'bl', False))
        elif c in ('Counter', 'Power', 'Trap') and k == -d: o.append(path([(x, -.2), (x + d, -1.8), ((1.2 if c == 'Trap' else 4.2) * d, -1.2), ((1.8 if c == 'Trap' else 4.9) * d, 1.6)], 'bl pull'))
        elif c == 'Pin-Pull' and k == d: o.append(path([(x, -.2), (x + d, -1.8), (5.8 * d, -1), (6.6 * d, 2)], 'bl pull'))
        elif c in ('Counter', 'Power', 'Trap', 'Pin-Pull'): o.append(path([(x, 0), (x - .7 * d, 1.8)], 'bl', False))
        else: o.append(path([(x, 0), (x, 1.8)], 'bl', False))
    return ''.join(o)
def spread(pts, fixed):
    """keep letters from sitting on top of each other"""
    put = list(fixed)
    for k in sorted(pts, key=lambda k: abs(pts[k][0] - W / 2)):
        q = pts[k]; s = 1 if q[0] >= W / 2 else -1
        for _ in range(40):
            if all((q[0] - a) ** 2 + (q[1] - b) ** 2 >= 13.4 ** 2 for a, b in put): break
            if q[1] > LOS + 14 and abs(q[0] - W / 2) < 6: q[1] += 1.5
            else: q[0] += 1.5 * s
        put.append(tuple(q))
def play(s, R, nums=False):
    """one real snap, turned so the strong side is on the right"""
    P, st = s['P'], s['st']; o = [f'<svg class="play" viewBox="0 {58 if s["run"] else 0} {W} {100 if s["run"] else 160}"><line x1="4" x2="{W - 4}" y1="{LOS - 6}" y2="{LOS - 6}" class="los"/>']; pts, at = {}, {}
    for n, lab, x, d, *_ in P['O']:
        if lab in ('LT', 'LG', 'C', 'RG', 'RT'): continue
        pts[n] = [fx(x * st), fy(-d)]; at[n] = (x * st, d)
    ol = {'LT': -2.6, 'LG': -1.3, 'C': 0, 'RG': 1.3, 'RT': 2.6}
    spread(pts, [(fx(v), LOS) for v in ol.values()])
    if s['run']:
        d = (s['dir'] or 0) * st; o.append(blocks(s, st, d)); bc = P.get('bc')
        if bc in at:
            g = GX.get(P.get('poa')); gx = g * st if g else 1.2 * d; x, y = at[bc]
            if s['call'] == 'Counter' and d: o.append(path([(x, -y), (x - 1.2 * d, -y + .6), (gx * .8, -1), (gx, 7)], 'ball'))
            else: o.append(path([(x, -y), (gx * .85, -1), (gx, 7)], 'ball'))
    else:
        for n, c in (P.get('rt') or {}).items():
            g = R.get(c)
            if n not in at or (not g and n != P.get('tg')): continue
            g = g or ['flat', 1, 0]; x, d = at[n]; side = 0
            if abs(x) < 3 and n == P.get('tg') and P.get('pw') is not None: side = 1 if (P['pw'] - {'L': 20, 'R': 33.33}.get(P.get('h'), 26.67)) * st > 0 else -1
            o.append(path(route(g[0], g[1], x, d, side), 'ball' if n == P.get('tg') else 'rt'))
    for m in P.get('mv') or []:
        v = re.match(r'([LR]):([LR])', str(m[2]).split('>')[-1])
        if m[0] in pts and v: sgn = (1 if v.group(1) == 'R' else -1) * st; x, y = pts[m[0]]; o.append(f'<path class="mo" d="M{x + sgn * 34:.0f} {y + 3:.0f} L{x + sgn * 7:.0f} {y + 3:.0f}"/>')
    for k, x in ol.items(): o.append(f'<rect x="{fx(x) - 4:.0f}" y="{LOS - 4}" width="8" height="8"/>' if k == 'C' else f'<circle cx="{fx(x):.0f}" cy="{LOS}" r="4.4"/>')
    for n, (x, y) in pts.items():
        t = (n.lstrip('0') or '0') if nums else ('Q' if n not in s['let'] else s['let'][n][:1]); o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6.4"/><text x="{x:.0f}" y="{y + 2.8:.0f}">{esc(t)}</text>')
    return ''.join(o) + '</svg>'
def dpos(l):
    return 'N' if l.startswith('SCB') else 'C' if 'CB' in l else 'F' if l.startswith('FS') else 'S' if l.startswith('SS') else 'E' if l in ('LEO', 'REO', 'LE', 'RE', 'LOLB', 'ROLB') else 'T' if l in ('DLT', 'DRT', 'NT', 'NLT', 'NRT') else 'B'
def look(s, nums=False):
    """one real defensive snap: rushers get arrows, blitzers from off the ball are filled in"""
    P, st = s['P'], s['st']; Y0 = 132; gy = lambda d: Y0 - 12 - min(d, 16) * 6.6; ru = set(P.get('ru') or []) if not s['run'] else set()
    o = [f'<svg class="play" viewBox="0 0 {W} 146">']; put = []
    for n, lab, x, d, *_ in P['O']:
        if lab in ('LT', 'LG', 'C', 'RG', 'RT'): o.append(f'<circle class="off" cx="{fx(x * st):.0f}" cy="{Y0}" r="4"/>')
        elif lab != 'QB': o.append(f'<circle class="off" cx="{fx(x * st):.0f}" cy="{Y0 + min(d, 5) * 1.8:.0f}" r="3.2"/>')
    for n, lab, x, d, *_ in sorted(P['D'], key=lambda q: q[3]):
        cx, cy = fx(x * st), gy(d); k = 0
        while any((cx - a) ** 2 + (cy - b) ** 2 < 14.5 ** 2 for a, b in put) and k < 30: cx += 1.5 if cx >= W / 2 else -1.5; k += 1
        put.append((cx, cy)); off = d > 1.6
        if n in ru: tx = W / 2 + (cx - W / 2) * (.45 if off else .75); o.append(f'<path class="{"ball" if off else "rt"}" marker-end="url(#a)" d="M{cx:.0f} {cy:.0f} L{tx:.0f} {Y0 + 9}"/>')
        t = (n.lstrip('D').lstrip('0') or '0') if nums else dpos(lab); f = off and n in ru
        o.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="6.6"{' class="fill"' if f else ""}/><text x="{cx:.0f}" y="{cy + 2.8:.0f}"{" class=w" if f else ""}>{esc(t)}</text>')
    return ''.join(o) + '</svg>'
