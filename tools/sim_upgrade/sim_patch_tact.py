# Real-life tactics and team identity in the Game Sim (Dec 14): motion & disguise, D-line wear & rotation, packages,
# fakes/FG blocks/icing/rugby punts, halftime take-away, real head-coach tendencies, stadium effects, rivalry trophies.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*TACT*/' in s: print('tact already in', p); sys.exit(0)
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tact')
js = open(os.path.join(here, 'tact.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'tact.css'), encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:80])
    s = s.replace(old, new, 1)
rep("const TEMPO = { fast: 0.75, normal: 1, slow: 1.3 };", "const TEMPO = { fast: 0.75, quick: 0.88, normal: 1, deliberate: 1.15, slow: 1.3 }; // quick/deliberate: real coaches' pace")
# engine: the rugby punt (rolls, short return)
rep("if (pu === 'directional') return gross - 3;", "if (pu === 'directional') return gross - 3;\n    if (pu === 'rugby') return gross - 1;")
rep("({ distance: 1.2, directional: 0.6, pin: 0.8 })[STP(g[side]).punt]", "({ distance: 1.2, directional: 0.6, pin: 0.8, rugby: 0.45 })[STP(g[side]).punt]")
# game day injuries: artificial turf adds a few lower-body injuries
rep("for (const [side, roleF, p] of [[e.side, e.offRole, 0.0042], [other(e.side), e.defRole, 0.0032]]) {",
    "for (const [side, roleF, p] of [[e.side, e.offRole, 0.0042 * (g._turfInj || 1)], [other(e.side), e.defRole, 0.0032 * (g._turfInj || 1)]]) {")
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
assert s.count('<script>/*SAVES*/') == 1
i = s.index('<script>/*SAVES*/')
s = s[:i] + '<script>' + js + '</script>\n' + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('tact patched', p)
