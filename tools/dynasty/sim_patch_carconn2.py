# Dynasty career mode (Dec 9): staff relationships and trust carry real weight. Idempotent. Run after
# sim_patch_carconn.py, on sim.html and on the DECRYPTED private sim (then re-encrypt with the same salt).
#  - When your head coach leaves for a bigger job, he becomes head coach at a bigger program (8-35 prestige points
#    up), and he may ask you to come with him. The chance follows your trust with him: about 95% at trust 100,
#    ~75% at 90, ~45% at 75, ~20% at 60, almost never below 50. With trust 85+ a position coach is sometimes brought
#    along as coordinator. A boss's invitation needs no interview: tap it and you're on his staff.
#  - Connection offers weigh the relationship: a former boss's school calls with a chance that rises with the trust
#    you had with him (15% to 95%); a former staff-mate who's now a head coach about 35%; your alma mater 30%; a
#    school you coached at 25%. Coordinators get these lateral calls too.
#  - Trust belongs to a boss: it's saved with each head coach you work for, starts over (45-50) with a new boss, and
#    comes back if you work for an old boss again.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function carConnW(' in s: print('already', p); sys.exit()
assert 'function carConn(' in s, 'run sim_patch_carconn.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# trust is saved with each boss
rep("    if (C.hc && !C.bossLog.some((x) => x.n === C.hc && x.team === S.team)) C.bossLog.push({ n: C.hc, team: S.team, yr: S.year });",
    "    { const e0 = C.bossLog.find((x) => x.n === C.hc && x.team === S.team); if (e0) { e0.tr = C.trust ?? 50; e0.yr2 = S.year; } else if (C.hc) C.bossLog.push({ n: C.hc, team: S.team, yr: S.year, tr: C.trust ?? 50 }); }")
rep("  function careerOffers(out) {", r"""  function carConnW(t) { // how likely someone there calls you, and why
    const C = S.car, hc = hcOf(t), why = carConn(t); if (!why) return { p: 0, why: '' };
    const b = hc && (C.bossLog || []).filter((x) => x.n === hc).sort((a, c) => (c.tr ?? 50) - (a.tr ?? 50))[0];
    if (b) return { p: clamp(0.15 + (b.tr ?? 60) / 115, 0.15, 0.95), why: `${why} (trust ${Math.round(b.tr ?? 60)})`, tr: b.tr ?? 60 };
    if (/coached with you/.test(why)) return { p: 0.35, why }; if (/alma mater/.test(why)) return { p: 0.3, why }; return { p: 0.25, why };
  }
  function careerOffers(out) {""")
rep("      if (rep >= 55 && R() < 0.55) take(T.filter((t) => prestigeOf(t) > myP - 8 && prestigeOf(t) <= myP + 25 && carConn(t)), (t) => ({ team: t, role: sideK, why: carConn(t) })); // same level or up: someone there knows you",
    "      for (const t of T) { const W = carConnW(t); if (!W.p || rep < 45 || prestigeOf(t) <= myP - 8 || prestigeOf(t) > myP + 25 + ((W.tr || 0) >= 90 ? 10 : 0)) continue; if (R() < W.p && !out2.some((o) => o.team === t)) out2.push({ team: t, role: sideK, why: W.why }); } // same level or up: someone there knows you")
rep("      if (rep >= 64) take(near(20, 62, (t) => !P4.has(confOf(t))), (t) => ({ team: t, role: 'HC' }));",
    "      for (const t of T) { const W = carConnW(t); if (!W.p || prestigeOf(t) <= myP - 5 || prestigeOf(t) > myP + 30) continue; if (R() < W.p * 0.8 && !out2.some((o) => o.team === t)) out2.push({ team: t, role: C.role, why: W.why }); } // a coordinator's connections\n"
    "      if (rep >= 64) take(near(20, 62, (t) => !P4.has(confOf(t))), (t) => ({ team: t, role: 'HC' }));")
# the boss leaves for a bigger job: he lands somewhere, and may take you with him
rep("    if (leaves) {",
    "    let bossDest = null;\n"
    "    if (leaves) {\n"
    "      { const trust0 = C.trust ?? 50, boss0 = C.hc; if (leaves === 'hired' && boss0) { const myP0 = prestige(), L = Object.keys(S.teams).filter((t) => t !== S.team && prestigeOf(t) >= myP0 + 8 && prestigeOf(t) <= myP0 + 35); bossDest = L.length ? pickOne(L) : null;\n"
    "        if (bossDest) { S.hcx = S.hcx || {}; S.hcx[bossDest] = Object.assign({}, S.hcx[bossDest] || {}, { n: boss0, from: S.team, yr: S.year });\n"
    "          const pInv = clamp(0.95 * Math.pow(Math.max(0, (trust0 - 45) / 55), 1.25), 0, 0.95);\n"
    "          if (R() < pInv) { const up = C.role === 'POS' && trust0 >= 85 && C.rep >= 50 && R() < 0.5; C._inv = { team: bossDest, role: up ? (OFFG.includes(C.grp) ? 'OC' : 'DC') : C.role, grp: up ? null : C.grp, inv: 1, boss: boss0, why: `${boss0} wants you on his new staff at ${bossDest}${up ? ', as his coordinator' : ''}` }; } } } }")
rep("      C.hc = e ? e[0] : fakeName(); S.ad.sec = 60;", "      C.hc = e ? e[0] : fakeName(); S.ad.sec = 60; C.trust = 45; // a new boss doesn't know you yet")
rep("hcNews = `${old} ${leaves === 'fired' ? 'was fired' : 'left for a bigger job'}",
    "hcNews = `${old} ${leaves === 'fired' ? 'was fired' : bossDest ? 'left to become head coach at ' + bossDest : 'left for a bigger job'}")
rep("    const offers = careerOffers(out);", "    const offers = careerOffers(out); if (C._inv) { offers.unshift(C._inv); C._inv = null; offers.splice(4); }")
# a boss's invitation: no interview
rep("    const o = cr.offers[i]; const pick = (q) =>",
    "    const o0 = cr.offers[i]; if (o0 && o0.inv) { resNote(`🤝 Joined ${o0.boss}'s staff: ${offerTxt(o0)}`, o0.team); S.news.unshift(`🤝 ${S.coach} follows ${o0.boss} to ${o0.team}.`); careerMove(o0); startOffseason(); save(); render(); return; }\n"
    "    const o = cr.offers[i]; const pick = (q) =>")
# trust follows the boss
rep("C.role = o.role; C.grp = o.role === 'POS' ? o.grp : null; C.hc = o.team === from ? C.hc : (hcOf(o.team) || fakeName()); C.yrs = 0;",
    "const hc0 = C.hc; C.role = o.role; C.grp = o.role === 'POS' ? o.grp : null; C.hc = o.team === from ? C.hc : (hcOf(o.team) || fakeName()); C.yrs = 0;\n"
    "    if (C.hc !== hc0) { const bl = (C.bossLog || []).filter((x) => x.n === C.hc).sort((a, c) => (c.tr ?? 50) - (a.tr ?? 50))[0]; C.trust = bl ? Math.max(55, bl.tr ?? 60) : o.why ? 55 : 50; } // trust belongs to a boss")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
