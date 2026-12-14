# Match engine depth: player-vs-player matchups from ratings, penalties (accept/decline), win probability,
# 4th-down model. Patches the SimEngine block; the code lives in fm_engine.js next to this file.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*FMENG*/' in s: print('fm engine already in', p); sys.exit(0)
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fm_engine.js'), encoding='utf-8').read()
a = s.index('const SimEngine = (() => {'); b = s.index("if (typeof module !== 'undefined') module.exports = SimEngine;", a)
E = s[a:b]
def rep(old, new):
    global E
    assert E.count(old) == 1, ('not unique', old[:60], E.count(old))
    E = E.replace(old, new)
rep("  function snap(g, play, defCall) {\n    if (g.over) return null;", "  function snap0(g, play, defCall) {\n    if (g.over) return null;")
rep("    const offRole = onField(g, side, pickRole(r, roles));", "    let offRole = onField(g, side, pickRole(r, roles));")
rep("    let defRole = onField(g, dside, pickRole(r, DEF_ROLES[grp]));\n",
    "    let defRole = onField(g, dside, pickRole(r, DEF_ROLES[grp]));\n    [offRole, defRole] = retarget(g, side, dside, roles, offRole, defRole, kind, r); g._rushm = kind === 'pass' ? rushMult(g, dside) : 1; // /*FMENG*/ matchups\n")
rep("    g._mod = 1 + 0.06 * (star(g[side], offRole) - star(g[dside], defRole)) - subPen(offRole) + subPen(defRole)",
    "    g._mod = 1 + mu(g, side, dside, offRole, defRole, kind) - subPen(offRole) + subPen(defRole)")
rep("    g._mod = 1;\n    if (res.kind === 'sack')", "    g._mod = 1; g._rushm = 1;\n    if (res.kind === 'sack')")
rep("    const A = g._adv; if (A) { ym *= A.ym; cadd += A.cadd; sackm *= A.sackm; intm *= A.intm; bigm *= A.bigm; } // advanced mode: concept vs. coverage/pressure",
    "    const A = g._adv; if (A) { ym *= A.ym; cadd += A.cadd; sackm *= A.sackm; intm *= A.intm; bigm *= A.bigm; } // advanced mode: concept vs. coverage/pressure\n    if (g._rushm) sackm *= g._rushm; // the pass rush vs. the protection")
rep("  const K = { sexp: 0.3, mexp: 0.32, runMult: 1.32, compAdd: 0.05, ydsMult: 1.37 };", "  const K = { sexp: 0.3, mexp: 0.32, runMult: 1.22, compAdd: 0.085, ydsMult: 1.37 }; // re-tuned Dec 14 to 2025 FBS (comp %, yards per carry) with penalties in")
rep("    return Math.max(0.03, Math.min(0.99, 1.02 - Math.max(0, dist - 22) * 0.019 + st * 0.03 - (dist > 50 ? (dist - 50) * 0.03 : 0)));",
    "    const W = g._wx, wf = W ? (W.fg || 1) * (dist > 40 ? (W.fgLong || 1) : 1) : 1; // weather: wet ball, wind\n    return Math.max(0.03, Math.min(0.99, (1.02 - Math.max(0, dist - 22) * 0.019 + st * 0.03 - (dist > 50 ? (dist - 50) * 0.03 : 0)) * wf));")
rep("    const fumble = r() < 0.018;", "    const fumble = r() < 0.018 * ((g._wx && g._wx.fum) || 1);")
rep("return { kind: 'comp', yards: Math.round(y), fumble: r() < 0.011 };", "return { kind: 'comp', yards: Math.round(y), fumble: r() < 0.011 * ((g._wx && g._wx.fum) || 1) };")
rep("  function simToEnd(g) {", code + "\n  function simToEnd(g) {")
rep("  return { tick, changePoss,", "  return { wp, fourth, prt, unitAvg, flipPen, PEN, epv, disc, tick, changePoss,")
s = s[:a] + E + s[b:]
# play-by-play: style flags
o = "return `<div class=\"${e.type === 'turnover' ? 'to' : ''}\">"
if o in s: s = s.replace(o, "return `<div class=\"${e.type === 'turnover' ? 'to' : e.type === 'penalty' ? 'pen' : ''}\">", 1)
else: print('WARN: log class hook not found')
open(p, 'w', encoding='utf-8').write(s); print('fm engine patched', p)
