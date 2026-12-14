# Dynasty (Dec 14): 💼 the coach's life (head coaches). Apply for open jobs from the coaching carousel, answer real
# interview questions, negotiate salary/years/buyout/staff pool, take or turn down your AD's counteroffer, hire an
# agent; staff loyalty, raises, titles, bidding wars and midseason firings; family, burnout and health; NCAA
# compliance trouble (self-report, act or cover it up, with show-cause orders), viral moments and coaching feuds;
# legacy (record, titles, coaching tree, a field named for you, Hall of Fame) and a career-in-review screen.
# Needs sim_patch_gameweek.py first. Idempotent. Usage: python3 sim_patch_coachlife.py <sim.html> [coachlife.js]
import sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
js = open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, 'coachlife.js'), encoding='utf-8').read()
s = open(p, encoding='utf-8').read()
if 'function coachLifeCard(' in s: print('already', p); sys.exit()
assert 'function planUI(' in s, 'run sim_patch_gameweek.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a)); s = s.replace(a, b)

rep("  function homeTab() {", js.rstrip('\n') + "\n  function homeTab() {")
rep("bossCard() + `<div><div class=\"hint\">🎯", "bossCard() + coachLifeCard() + staffRelUI() + `<div><div class=\"hint\">🎯")
rep("      h += carouselUI(); if (rv.offers && rv.offers.length)", "      h += carouselUI() + jobMarketUI(); if (rv.offers && rv.offers.length)")
rep("      const offers = rv.offers || (rv.offers = jobOffers(false)); save();\n", "      const offers = rv.offers || (rv.offers = jobOffers(false)); save();\n      h += jobMarketUI();\n")
rep("    if (P.event) resolveEvent(1);", "    if (P.event) resolveEvent(1);\n    try { lifeWeek(mg, res); legacyWeek(); } catch (e) { console.error(e); }")
rep("    const P = S.prog, ev = P.event, p = byId(ev.pid); P.event = null;",
    "    const P = S.prog, ev = P.event; if (ev && ['health', 'family', 'ncaa', 'media'].includes(ev.type)) { P.event = null; lifeEvent(ev, i); return; }\n    const p = byId(ev.pid); P.event = null;")
rep("${P.event.type === 'tamper' ? '🕵️ Tampering alert' :",
    "${P.event.type === 'ncaa' ? '⚖️ Compliance problem' : P.event.type === 'family' ? '🏡 Home' : P.event.type === 'media' ? '📺 Viral moment' : P.event.type === 'health' ? '🩺 Your health' : P.event.type === 'tamper' ? '🕵️ Tampering alert' :")
rep("    return (film * (1 - W.burn / 160) - burn) / 2;", "    return (film * (1 - W.burn / 160) - burn) / 2 - (S.cl && S.cl.medLeave > 0 ? 0.75 : 0);")
rep("    if (C.ncaa.scYr !== S.year)", "    if (C.medLeave > 0) C.medLeave--;\n    if (C.ncaa.scYr !== S.year)")
rep("  const buyout = () => +(S.contract.sal * Math.max(1, S.contract.yrs) * 0.6).toFixed(1);",
    "  const buyout = () => +(S.contract.sal * Math.max(1, S.contract.yrs) * (S.contract.buyM || 0.6)).toFixed(1);")
rep("  const staffPool = () => +(6 + nilOf(S.team) * 0.2).toFixed(1);",
    "  const staffPool = () => +((6 + nilOf(S.team) * 0.2) * ((S.contract && S.contract.poolM) || 1)).toFixed(1);")
rep("      if (R() < pr) { const job = pickOne(Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${STAFF_ROLES[k]}",
    "      if (R() < pr * loyF(c)) { const job = pickOne(Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${STAFF_ROLES[k]}")
rep("      if (R() < lat) {", "      if (R() < lat * loyF(c)) {")
rep("  function hireCoach(c) {", r"""  function hireCoach(c) { // bidding wars for top coordinators; hiring one away from a school can start a feud
    if (!c.grp && c.r >= 78 && !c.bid && R() < 0.3) { c.bid = 1; const rival = pickOne(Object.keys(S.teams).filter((t) => t !== S.team && prestigeOf(t) >= prestige() - 5)) || 'Another program', up = +(c.sal * 0.2).toFixed(2); c.sal = +(c.sal + up).toFixed(2);
      const m = hireCoach0(c); if (S.prog.staff[c.role] === c) return `🥊 ${rival} wanted ${c.n} too. You won the bidding war with ${money(up)} more a year. ${m || ''}`;
      c.sal = +(c.sal - up).toFixed(2); return `🥊 ${rival} offered ${c.n} more than your staff pool allows. He's still out there at his old price if you make room.`; }
    const m = hireCoach0(c);
    if (S.prog.staff[c.role] === c && c.from && c.from !== S.team && c.r >= 74 && R() < 0.35) { cl().feud[c.from] = { why: `you hired away ${c.n}`, yr: S.year }; S.news.unshift(`🔥 ${c.from}'s head coach is not happy that you poached ${c.n}.`); }
    return m;
  }
  function hireCoach0(c) {""")
CSS = """<style>/*COACHLIFE*/
.cl-job{display:flex;flex-direction:column;gap:6px;padding:8px 0;border-top:1px solid rgba(130,160,230,.18)}
.cl-job>.btn small{display:block;font-size:11px;opacity:.8}
.cl-iv{display:flex;flex-direction:column;gap:5px;padding:8px;border-radius:10px;background:rgba(62,224,255,.06);border:1px solid rgba(62,224,255,.25)}
.cl-iv .btn{text-align:left}.cl-iv select{width:100%}
.cl-ctr{margin-top:8px;padding:8px;border-radius:10px;background:rgba(255,212,0,.08);border:1px solid rgba(255,212,0,.45);display:flex;flex-direction:column;gap:6px}
.cl-st{display:flex;flex-direction:column;gap:4px;padding:8px 0;border-top:1px solid rgba(130,160,230,.18)}
.cl-btns{display:flex;gap:6px}.cl-btns .btn{flex:1;padding:5px 6px;font-size:13px}
/*/COACHLIFE*/</style>
"""
j = s.find('</head>'); assert j > 0
s = s[:j] + CSS + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('coachlife patched', p)
