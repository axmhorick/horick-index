# Dynasty: steadier player development based on real outcomes (Dec 15).
# Each newly signed recruit's ceiling (potential) is drawn from his star rating, calibrated so the share who end their
# careers at a draftable level matches real NFL draft rates by recruiting stars (On3 Draft by Stars, 2021-25: 5-star 65%,
# 4-star 24%, 3-star ~6%, 2-star ~2%). Growth each offseason closes a share of the gap to his ceiling, biggest after year
# one and smaller every year after (45% / 42% / 38% / 30%), with small effects from your staff, facilities, his work
# ethic and steady +/-1 noise. Players already rated 90+ grow at 60% speed, so 95+ stays rare.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*DEVREAL*/' in s: print('devreal already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("const gain = (p.fresh ? 3 : { 1: 6, 2: 5, 3: 3, 4: 1 }[p.cls]) + (p.stars >= 4 ? 1 : 0) + (sr('PD') - 70) / 15 + profDev() + philDev(p) + (S.prog ? (S.prog.fac.weight - 3) * 0.25 : 0) + Math.round(gauss() * 2); p.ovr = devOvr(p, gain);",
    "const gain = (sr('PD') - 70) / 15 + profDev() + philDev(p) + (S.prog ? (S.prog.fac.weight - 3) * 0.25 : 0); /*DEVREAL*/ p.ovr = devOvr(p, gain);")
OLD = s[s.index('  function devOvr(p, gain) {'):s.index('  // ---- player types:')]
NEW = """  function devOvr(p, mods) { // offseason growth: closes a share of the gap to his ceiling (most after year one), steadier than before
    const pro = p.per ? p.per.pro : 11, room = (p.pa ?? 99) - p.ovr; const push = p.push ? 1 : 0; p.push = 0;
    if (room <= 0) return clamp(p.ovr + (R() < 0.2 ? 1 : 0), 40, 99);
    const k = p.fresh ? 0.3 : ({ 1: 0.45, 2: 0.42, 3: 0.38, 4: 0.3 })[p.cls] || 0.3;
    let g = room * k * (0.85 + pro / 60) * (1 + clamp(mods || 0, -3, 4) / 10) + push + (S && S.prog ? (posTeach(grpOf(p.pos)) - 65) / 36 : 0) + gauss();
    if (p.ovr >= 90) g *= 0.6; g = clamp(g, -1, room + 1);
    return clamp(p.ovr + Math.floor(g + R()), 40, 99);
  }
"""
s = s.replace(OLD, NEW)
# ceilings for new signees come from their star rating (real draft rates); everyone else keeps the old rule, trimmed
rep("if (p.pa == null) p.pa = clamp(Math.round(p.ovr + ({ 1: 14, 2: 10, 3: 6, 4: 2 })[p.cls] + gauss() * 5 + (p.stars >= 4 ? 2 : 0)), p.ovr, 99);",
    "if (p.pa == null) p.pa = p.stars && p.cls === 1 && !p.tr ? clamp(Math.round(({ 5: 91.5, 4: 85.5, 3: 82.5, 2: 80 })[p.stars] + gauss() * 6 + (p.pos === 'K' || p.pos === 'P' ? -6 : 0)), p.ovr + 2, 99) : clamp(Math.round(p.ovr + ({ 1: 13, 2: 9, 3: 5, 4: 2 })[p.cls] + gauss() * 4 + (p.stars >= 4 ? 1 : 0) + (p.pos === 'K' || p.pos === 'P' ? -4 : 0)), p.ovr, 99);")
# the draft: a deep draft class at one school costs each player less (real programs send 6-14 a year)
rep("const g = draftGrade(p) + draftNoise(p) - 0.75 * draftDepth(p);", "const g = draftGrade(p) + draftNoise(p) - 0.2 * draftDepth(p);")
# starting real rosters: elite programs no longer start with 15-20 players rated 95+. A softer team curve above a +10
# rating, and NFL big-board players are set to the level of their draft projection (top 32 ~94, top 100 ~91,
# top 200 ~88, ranked ~86) instead of getting +11 on top of an already high team base.
rep("let ovr = base + (({ S: 2, R: -1, B: -4 })[role] ?? (-11 + cls * 1.5)) + gauss() * 1.5 + bbBonus(bb) + (age && role ? cls - cls0 : 0) + (tr || 0) * 2.5;",
    "const sb = realBase(rt ?? T.rating); let ovr = sb + (({ S: 2, R: -1, B: -4 })[role] ?? (-11 + cls * 1.5)) + gauss() * 1.5 + (age && role ? cls - cls0 : 0) + (tr || 0) * 2.5; if (bb) ovr = Math.max(ovr + 1, bbLevel(bb) + gauss());")
rep("const pf = pffOf(team, g, num); if (pf) ovr = pffOvr(pf, ovr, base, bb);\n        out.push(mkPlayer(n, g, cls, ovr,",
    "const pf = pffOf(team, g, num); if (pf) ovr = pffOvr(pf, ovr, sb, bb);\n        out.push(mkPlayer(n, g, cls, ovr,")
rep("function realRoster(team, rt) {",
    "const realBase = (r) => (r <= 10 ? teamBaseOvr(r) : Math.min(90, 79 + (r - 10) * 0.3)); // softer at the top: elite talent shows up through the big board instead\n"
    "  const bbLevel = (bb) => (bb <= 32 ? 94 : bb <= 100 ? 91 : bb <= 200 ? 88 : 86);\n  function realRoster(team, rt) {")
rep("const T = TM(rp.t), b = teamBaseOvr(T ? T.off - T.def : (D.teams[rp.t] ? D.teams[rp.t].rating : 0));\n    let o = b + (({ S: 2, R: -1, B: -4 })[rp.role] ?? (-11 + rp.c * 1.5)) + bbBonus(rp.bb) + (rp.tier || 0) * 2.5 + (rp.role ? (rp.c - rp.cls0) * 1.5 : 0) + gauss() * 2 + (R() < 0.15 ? 4 : 0);",
    "const T = TM(rp.t), b = realBase(T ? T.off - T.def : (D.teams[rp.t] ? D.teams[rp.t].rating : 0));\n    let o = b + (({ S: 2, R: -1, B: -4 })[rp.role] ?? (-11 + rp.c * 1.5)) + (rp.tier || 0) * 2.5 + (rp.role ? (rp.c - rp.cls0) * 1.5 : 0) + gauss() * 2 + (R() < 0.15 ? 4 : 0); if (rp.bb) o = Math.max(o + 1, bbLevel(rp.bb) + gauss());")
# walk-ons who fill out the roster are walk-on quality with a walk-on ceiling (they were growing into 90+ starters at
# elite programs because they were rated off the team's level)
rep("while (have < NEED[g] && list.length < ROSTER_MAX) { const cls = fresh ? 1 : 1 + Math.floor(R() * 4); list.push(mkPlayer(fakeName(), g, cls, base - 9 + cls * 2 + gauss() * 4, { rs: !fresh && R() < 0.3, fresh: fresh ? 1 : 0 })); have++; }",
    "while (have < NEED[g] && list.length < ROSTER_MAX) { const cls = fresh ? 1 : 1 + Math.floor(R() * 4), o = fresh ? Math.min(base, 80) - 13 + gauss() * 4 : base - 9 + cls * 2 + gauss() * 4; list.push(mkPlayer(fakeName(), g, cls, o, Object.assign({ rs: !fresh && R() < 0.3, fresh: fresh ? 1 : 0 }, fresh ? { pa: clamp(Math.round(o + 7 + gauss() * 4), Math.round(o) + 1, 88) } : {}))); have++; }")
# test hook: the balance test lets your staff work the recruiting board each week, like a coach who recruits
rep("newDynasty: (t, c, r) =>", "staffRec: () => { if (S && S.rec && S.phase === 'regular') { STAFFREC = true; try { recAuto(); } catch (e) { console.error(e); } STAFFREC = false; } }, newDynasty: (t, c, r) =>")
open(p, 'w', encoding='utf-8').write(s); print('devreal patched', p)
