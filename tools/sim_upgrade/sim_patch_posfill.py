# No vacant position coaches (Dec 21). Departures, promotions to coordinator and old saves could leave a position
# group with nobody coaching it until the next offseason staff step. Now any empty chair is filled right away by an
# interim coach promoted from the support staff (a bit below your usual level, cheap), with a news item; hiring a
# permanent coach for that group replaces the interim with no buyout.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function fillPos(' in s: print('posfill already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
FN = r"""
  function fillPos() { // never leave a position group without a coach: promote an interim from the support staff
    if (!S || !S.prog || !S.prog.pos) return 0; let n = 0; const base = 52 + (prestige() - 50) * 0.25;
    for (const g of Object.keys(PGRP)) {
      while (S.prog.pos.filter((c) => c.grp === g).length < PWANT[g]) {
        const c = alumize(mkPosCoach(g, base), S.team, g) || mkPosCoach(g, base); c.interim = 1; c.sal = +Math.min(c.sal, 0.3).toFixed(2); c.title = `${PGRP[g]} (interim)`;
        S.prog.pos.push(c); n++;
        S.news.unshift(`🧑‍🏫 ${c.n} moves up from the support staff to coach ${PGRP[g].toLowerCase()} on an interim basis (teaching ${c.r}, recruiting ${c.rec}). Hire a permanent coach in the offseason staff step; the interim steps back with no buyout.`);
      }
    }
    return n;
  }
"""
rep("  function mkPosCoach(g, base, e, team) {", FN + "  function mkPosCoach(g, base, e, team) {")
rep("const P = S.prog, same = P.pos.filter((x) => x.grp === c.grp), out = same.length >= PWANT[c.grp] ? same.sort((a, b) => a.r - b.r)[0] : null, buy = out ? +(out.sal * 0.5).toFixed(2) : 0;",
    "const P = S.prog, same = P.pos.filter((x) => x.grp === c.grp), out = same.find((x) => x.interim) || (same.length >= PWANT[c.grp] ? same.sort((a, b) => a.r - b.r)[0] : null), buy = out && !out.interim ? +(out.sal * 0.5).toFixed(2) : 0;")
rep("if (S.prog && !S.prog.pos) { const rs = realStaffFor(S.team); S.prog.pos = rs.pos; save(); }",
    "if (S.prog && !S.prog.pos) { const rs = realStaffFor(S.team); S.prog.pos = rs.pos; save(); }\n    try { if (fillPos()) save(); } catch (e) { console.error(e); }")
rep("His old job is open.`); return '';", "His old job goes to an interim for now.`); fillPos(); return '';")
# interim tag in the staff lists
rep("${L.length ? L.map((c) => `${esc(c.n)} <span class=\"hint\">(teach ${c.r}, rec ${c.rec})</span>`).join(', ') : '<b>vacant</b>'}",
    "${L.length ? L.map((c) => `${esc(c.n)}${c.interim ? ' <span class=\"tag\">interim</span>' : ''} <span class=\"hint\">(teach ${c.r}, rec ${c.rec})</span>`).join(', ') : '<b>vacant</b>'}")
open(p, 'w', encoding='utf-8').write(s); print('posfill patched', p)
