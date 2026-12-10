# Dynasty career mode (Dec 9): coordinator jobs come through connections, the way the real carousel works.
# Idempotent. Run on sim.html and on the DECRYPTED private sim (then re-encrypt with the same salt).
#  - Before: a position coach with reputation 62+ got coordinator calls from any program within 10 prestige points,
#    so a Sun Belt tight ends coach could land a Big Ten OC job out of nowhere.
#  - Now a position coach gets a coordinator offer only:
#      * at a smaller program (8+ prestige points below yours, never a jump from Group of 5 to Power 4), or
#      * through a connection: the school's head coach was your head coach somewhere, or coached on a staff with you;
#        it's your alma mater; or you coached there before (up to 25 prestige points above yours), or
#      * as a promotion from within: your own head coach moves you up (trust 65+, about 1 year in 4).
#    The offer says what the connection is ("🤝 Ryan Walters was your head coach at Purdue").
#  - Connections are logged every season from here on: each head coach you work for and the coordinators beside you.
#  - A promotion keeps you at your school (same roster, same head coach) instead of starting over.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function carConn(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("    // the head coach: fired, hired away or staying",
    "    try { carConnLog(); } catch (e) {} // remember who you worked with (connections for future jobs)\n    // the head coach: fired, hired away or staying")
rep("  function careerOffers(out) {", r"""  function carConnLog() {
    const C = S.car; C.bossLog = C.bossLog || []; C.mates = C.mates || [];
    if (C.hc && !C.bossLog.some((x) => x.n === C.hc && x.team === S.team)) C.bossLog.push({ n: C.hc, team: S.team, yr: S.year });
    for (const x of Object.values((S.prog && S.prog.staff) || {})) if (x && x.n && !C.mates.some((m) => m.n === x.n)) C.mates.push({ n: x.n, team: S.team, yr: S.year });
    if (C.mates.length > 300) C.mates.splice(0, C.mates.length - 300);
  }
  function carConn(t) { // why this school would call you: someone there knows you
    const C = S.car; if (!C) return ''; const hc = hcOf(t);
    const b = hc && (C.bossLog || []).find((x) => x.n === hc); if (b) return `${hc} was your head coach at ${b.team}`;
    if (hc && hc === C.hc) return `${hc} is your head coach now`;
    const m = hc && (C.mates || []).find((x) => x.n === hc); if (m) return `${hc} coached with you at ${m.team}`;
    if (S.prof && S.prof.alma === t) return 'your alma mater';
    const h = (C.hist || []).find((x) => x.team === t); if (h) return `you coached there in ${h.year}`;
    return '';
  }
  function careerOffers(out) {""")
rep("      if (rep >= 50) take(near(myP - 30, myP - 2), (t) => ({ team: t, role: sideK }));\n      if (rep >= 62) take(near(myP - 10, myP + 10), (t) => ({ team: t, role: sideK }));",
    "      const lvl = (t) => (P4.has(confOf(t)) || t === 'Notre Dame' ? 2 : 1);\n"
    "      if (rep >= 50) take(near(myP - 30, myP - 8, (t) => lvl(t) <= lvl(S.team)), (t) => ({ team: t, role: sideK })); // a smaller program\n"
    "      if (rep >= 55 && R() < 0.55) take(T.filter((t) => prestigeOf(t) > myP - 8 && prestigeOf(t) <= myP + 25 && carConn(t)), (t) => ({ team: t, role: sideK, why: carConn(t) })); // same level or up: someone there knows you\n"
    "      if (rep >= 60 && (C.trust ?? 50) >= 65 && R() < 0.25 && !out) out2.push({ team: S.team, role: sideK, why: `promotion from within: ${C.hc} trusts you` });")
rep("${esc(offerTxt(o))} · ${money(jobSal", "${esc(offerTxt(o))}${o.why ? ` <span class=\"hint\">· 🤝 ${esc(o.why)}</span>` : ''} · ${money(jobSal")
rep("    const C = S.car, from = S.team;\n    takeJob(o.team);",
    "    const C = S.car, from = S.team;\n    if (o.team !== from) takeJob(o.team); // a promotion keeps your school and roster")
rep("C.hc = hcOf(o.team) || fakeName(); C.yrs = 0;", "C.hc = o.team === from ? C.hc : (hcOf(o.team) || fakeName()); C.yrs = 0;")
rep("    S.news[0] = `✍️ ${S.coach} leaves ${from} to become ${roleTxt()} at ${o.team} under ${C.hc}.`;",
    "    if (o.team === from) S.news.unshift(`⬆️ ${C.hc} promotes ${S.coach} to ${roleTxt()} at ${o.team}${/\\.$/.test(o.team) ? '' : '.'}`); else S.news[0] = `✍️ ${S.coach} leaves ${from} to become ${roleTxt()} at ${o.team} under ${C.hc}.`;")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
