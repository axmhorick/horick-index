# Dynasty (Dec 10): an elite season makes you a hot name on the coaching market.
# Idempotent. Run after sim_patch_carconn2.py, on sim.html and on the DECRYPTED private sim (then re-encrypt).
#  - carHot(): 0..1 from your unit's national rank (coordinators), your players' honors (position coaches)
#    and the team's season (11+ wins, playoff, title game, title, conference title).
#  - Hot coordinators get Power 4 coordinator calls at their own level or above (shown with 🔥), head coaching
#    calls sooner, and no "step down" fallback offers when they're out of work.
#  - Reputation: +up to 8 for a hot season. A new head coach is far likelier to keep a hot coordinator,
#    a departing boss far likelier to bring him along, and the interview odds rise.
#  - A save sitting in the December review gets its hot offers added once (rv.car.hv).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function carHot(' in s: print('already', p); sys.exit()
assert 'function carConnW(' in s, 'run sim_patch_carconn2.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function carConnLog() {", r"""  function carHot() { // how hot a name you are after this season, 0..1
    const C = S.car, T = TM(S.team) || { w: 0, l: 0 }, P = S.post || {}; let u = 0;
    if (C.role !== 'POS' && C.role !== 'ST') { const r = sideRank(carSide()); if (r) u = clamp((r.n * 0.12 - (r.rk - 1)) / (r.n * 0.12), 0, 1); }
    else { const hon = S.roster.filter((p) => careerOwns(p.pos) && (p.hon || []).some((x) => x.startsWith(String(S.year)))).length; u = clamp(hon / 3, 0, 1) * 0.8; }
    const inF = (P.field || []).includes(S.team), tg = !!((P.rounds || [])[3] && P.rounds[3].games.some((g) => g.a === S.team || g.h === S.team));
    const team = clamp((T.w - 8) / 5, 0, 1) * 0.35 + (inF ? 0.2 : 0) + (tg ? 0.25 : 0) + (P.champion === S.team ? 0.2 : 0) + ((P.champs || []).includes(S.team) ? 0.1 : 0);
    return Math.round(clamp(0.55 * u + 0.6 * team, 0, 1) * 100) / 100;
  }
  function carHotList(H, skip) { // the calls a hot name gets: same level or up, and head jobs sooner
    const C = S.car, L = []; if (!(H >= 0.35) || C.role === 'ST') return L;
    const myP = prestige(), big = (t) => P4.has(confOf(t)) || t === 'Notre Dame', T = Object.keys(S.teams).filter((t) => t !== S.team && !(skip && skip.has(t)));
    const near = (lo, hi, f) => T.filter((t) => { const p = prestigeOf(t); return p >= lo && p <= hi && !L.some((o) => o.team === t) && (!f || f(t)); });
    const take = (A, mk) => { if (A.length) L.push(mk(pickOne(A))); };
    const side = C.role === 'POS' ? PGRP[C.grp].toLowerCase() + ' room' : C.role === 'OC' ? 'offense' : 'defense', sr = C.role !== 'POS' ? sideRank(carSide()) : null;
    const why = sr ? `hot name: your ${side} ranked No. ${sr.rk} in the country` : `hot name: your ${side} was one of the best around`;
    const lvlOk = (t) => big(t) || !big(S.team), n = H >= 0.75 ? 3 : H >= 0.55 ? 2 : 1;
    for (let i = 0; i < n; i++) { let A = near(myP - 6, myP + 18, lvlOk); if (!A.length) A = near(myP - 15, myP + 25, lvlOk); take(A, (t) => C.role === 'POS' ? { team: t, role: 'POS', grp: C.grp, hot: why } : { team: t, role: C.role, hot: why }); }
    if (C.role === 'OC' || C.role === 'DC') { const rH = C.rep + H * 14;
      if (H >= 0.55 && rH >= 66) take(near(45, 74, (t) => !big(t)), (t) => ({ team: t, role: 'HC', hot: why }));
      if (H >= 0.75 && rH >= 76) take(near(40, 25 + rH * 0.6, big), (t) => ({ team: t, role: 'HC', hot: why })); }
    return L;
  }
  function carHotTop(cr) { // a save already sitting in December: add the hot calls once
    cr.hv = 1; if (S.phase !== 'review' || !S.post) return; const C = S.car; if (C.hot == null) C.hot = carHot();
    const H = C.hot, L = carHotList(H, new Set(cr.offers.map((o) => o.team))); if (!L.length) return;
    const myP = prestige(); let rest = cr.offers.filter((o) => o.inv || o.why || o.role === 'HC' || !(H >= 0.55) || prestigeOf(o.team) >= myP - 20);
    const inv = rest.filter((o) => o.inv); rest = rest.filter((o) => !o.inv);
    cr.offers = [...inv, ...L, ...rest].slice(0, H >= 0.55 ? 6 : 5); save();
  }
  function carConnLog() {""")

rep("    const rv = S.review; if (rv.car) return rv.car;\n    const C = S.car, T = TM(S.team), P = S.post, lines = []; let d = 0;",
    "    const rv = S.review; if (rv.car) { try { if (!rv.car.hv && isCareer()) carHotTop(rv.car); } catch (e) { console.error(e); } return rv.car; }\n    const C = S.car, T = TM(S.team), P = S.post, lines = []; let d = 0;")
rep("    add(1.5, 'another year of experience');\n    const rep0 = C.rep;",
    "    try { C.hot = carHot(); if (C.hot >= 0.35) add(Math.round(C.hot * 80) / 10, 'a hot name in coaching after this season'); } catch (e) { C.hot = 0; }\n    add(1.5, 'another year of experience');\n    const rep0 = C.rep;")
rep("const pInv = clamp(0.95 * Math.pow(Math.max(0, (trust0 - 45) / 55), 1.25), 0, 0.95);",
    "const pInv = clamp(0.95 * Math.pow(Math.max(0, (trust0 - 45) / 55), 1.25) + (C.hot || 0) * (trust0 >= 40 ? 0.55 : 0.2), 0, 0.95);")
rep("const keep = R() < clamp(0.25 + C.rep / 140 - (C.role === 'POS' ? 0 : 0.08), 0.1, 0.9);",
    "const keep = R() < clamp(0.25 + C.rep / 140 - (C.role === 'POS' ? 0 : 0.08) + (C.hot || 0) * 0.45, 0.1, 0.92);")
rep("offers.unshift(C._inv); C._inv = null; offers.splice(4); }\n    rv.car = { rep0, rep: C.rep, lines, hcNews, out, offers };",
    "offers.unshift(C._inv); C._inv = null; offers.splice((C.hot || 0) >= 0.55 ? 6 : 5); }\n    rv.car = { rep0, rep: C.rep, lines, hcNews, out, offers, hv: 1 };")
rep("""    if (out && !out2.length) out2.push({ team: pickOne(T.filter((t) => !P4.has(confOf(t)))), role: C.role, grp: C.grp });
    return out2.slice(0, 4);""", """    if (out && !out2.length) out2.push({ team: pickOne(T.filter((t) => !P4.has(confOf(t)))), role: C.role, grp: C.grp });
    { const H = C.hot || 0, hot = carHotList(H); if (hot.length) { // a hot name: the big calls come first, no stepping down
        const rest = out2.filter((o) => !hot.some((h) => h.team === o.team) && (o.why || o.role === 'HC' || !(H >= 0.55) || prestigeOf(o.team) >= myP - 20));
        return [...hot, ...rest].slice(0, H >= 0.55 ? 5 : 4); } }
    return out2.slice(0, 4);""")
rep("""${o.why ? ` <span class="hint">· 🤝 ${esc(o.why)}</span>` : ''}""",
    """${o.why ? ` <span class="hint">· 🤝 ${esc(o.why)}</span>` : ''}${o.hot ? ` <span class="hint">· 🔥 ${esc(o.hot)}</span>` : ''}""")
rep("- up, 0.08, 0.95);", "- up + (S.car.hot || 0) * 0.15, 0.08, 0.95);")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
