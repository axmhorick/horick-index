# Dynasty balance (Dec 14): the program bonus (staff ratings, practice plan) was measured against a fixed average
# (staff 70, no prep), so powerhouses got +2 to +5 points on top of ratings that already include their real staff.
# Now it is measured against what a program of that prestige normally has, so only coaching better than expected counts.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*BAL1*/' in s: print('balance already in', p); sys.exit(0)
def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new, 1)
rep("const P = S.prog, prep = { full: 1.0, balanced: 0.5, walk: 0 }[P.prac.int] + (P.prac.focus === 'scout' ? 0.6 : P.prac.focus === 'young' ? -0.3 : 0);",
    "const P = S.prog, prep = { full: 1.0, balanced: 0.5, walk: 0 }[P.prac.int] + (P.prac.focus === 'scout' ? 0.6 : P.prac.focus === 'young' ? -0.3 : 0) - 0.8; /*BAL1*/ const T0 = TM(S.team), pr0 = clamp(50 + (T0.off - T0.def) * 0.6 + T0.base * 0.5 + T0.w * 1.5 + (P4.has(confOf(S.team)) ? 8 : 0) + clamp((nilOf(S.team) - 20) * 0.3, -6, 9), 15, 100), sl0 = 66 + (pr0 - 50) * 0.35; // what this program's staff normally rates")
rep("return { off: (sr('OC') - 70) / 8 + common + t.off - lp + ca.off, def: -(sr('DC') - 70) / 8 - common + t.def + lp - ca.def };",
    "return { off: (sr('OC') - sl0) / 8 + common + t.off - lp + ca.off, def: -(sr('DC') - sl0) / 8 - common + t.def + lp - ca.def };")
# what winning costs YOUR program too (AI programs already pay it): after a big season, other schools poach
# underclassmen through the portal, and Group of 5 winners lose their best young players to power programs
rep("function startOffseason() {\n    try { const gone = S.roster.filter((p) => p.portalEarly === S.year);",
    """function startOffseason() {
    try { const T = TM(S.team), g5 = !P4.has(confOf(S.team)), w = T ? T.w : 0; let n = w >= 13 ? 2 : w >= 11 ? 1 : 0; if (g5 && w >= 10) n += 1; if (isAcad(S.team)) n = Math.max(0, n - 1);
      if (n && !(S.poachY === S.year)) { S.poachY = S.year; const pool = S.roster.filter((p) => p.cls <= 3 && !p.inj && p.pos !== 'K' && p.pos !== 'P' && p.ovr >= 70).sort((a, b) => b.ovr - a.ovr).slice(0, 8), out = [];
        for (let i = 0; i < n && pool.length; i++) { const p = pool.splice(Math.floor(R() * Math.min(4, pool.length)), 1)[0]; S.roster = S.roster.filter((q) => q !== p); out.push(`${p.pos} ${p.n} (${p.ovr})`); }
        if (out.length) S.news.unshift(`🛫 Winning has a price: ${g5 ? 'power-conference programs' : 'other contenders'} lured ${out.join(', ')} away in the portal.`); } } catch (e) { console.error(e); }
    try { const gone = S.roster.filter((p) => p.portalEarly === S.year);""")
# your program follows the same long-run rules as everyone else: great seasons cost a little, and it can't run more
# than ~10 points past its historical level without strong diminishing returns (it can still rise and stay good)
rep("me.off -= ex / 2; me.def += ex / 2; } /* diminishing returns at the extremes, for you too */",
    "me.off -= ex / 2; me.def += ex / 2; } /* diminishing returns at the extremes, for you too */\n"
    "    { if (me.b0 == null) me.b0 = me.base; const yrs = clamp((S.year - Y.year) / 8, 0, 1), s2 = (x) => x > 24 ? 24 + (x - 24) * 0.35 : x < -21 ? -21 + (x - 21 * -1) * 0.35 : x, anc = me.b0 + (s2(me.b0) - me.b0) * yrs;\n"
    "      let d = me.w >= 13 ? -1.6 : me.w >= 11 ? -0.8 : me.w <= 2 && me.w + me.l ? 0.8 : 0; const rr = me.off - me.def + d, hi = anc + 8; if (rr > hi) d -= (rr - hi) * 0.5; me.off += d / 2; me.def -= d / 2;\n"
    "      me.base = clamp(me.base + 0.14 * (me.off - me.def - me.base) + 0.10 * (anc - me.base), anc - 10, anc + 10); } /*BAL2*/")
open(p, 'w', encoding='utf-8').write(s); print('balance patched', p)
