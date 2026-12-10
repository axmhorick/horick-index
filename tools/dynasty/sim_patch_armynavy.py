# Dynasty (Dec 9): the Army–Navy Game is played every season, in its own week after championship week (the
# second Saturday of December, like the real one). Idempotent. Run on sim.html and on the DECRYPTED private sim
# (then re-encrypt with the same salt).
#  - The real 2026 schedule the dynasty starts from ends before Army–Navy, so the game never happened. Now, once the
#    playoff field and bowls are set, "Army–Navy week" comes first: a neutral-site, non-conference game (home side
#    alternates by year), played or simmed like any other week, with a box score when you're in it.
#  - Later seasons: the schedule generator no longer drops the two academies into each other in the regular season (a
#    freed slot is filled like any other), so they meet once, in December. If an existing dynasty already has them
#    meeting during this regular season, the December game is skipped that year.
#  - If you coach Army or Navy and the win makes you bowl eligible (6 wins), you get a bowl invitation afterward.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function armyNavySet(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# generator: keep Army–Navy out of the regular season (it's played in December)
rep("      const push = (g, pref) => { used.add(key(g.a, g.h)); games.push(Object.assign(g, { pref })); };",
    "      const push = (g, pref) => { used.add(key(g.a, g.h)); games.push(Object.assign(g, { pref })); };\n"
    "      used.add(key('Army', 'Navy')); // Army–Navy is its own week in December (armyNavySet), not a regular-season game")

# set the game up once the field and bowls are set
rep("    S.news.unshift(`🎟️ Playoff field set: ${field.map((t, i) => `(${i + 1}) ${t}`).join(', ')}.`);\n    if (S.inbox) selectionMail(); bowlSeason();",
    "    S.news.unshift(`🎟️ Playoff field set: ${field.map((t, i) => `(${i + 1}) ${t}`).join(', ')}.`);\n    if (S.inbox) selectionMail(); bowlSeason(); try { armyNavySet(); } catch (e) { console.error(e); }")
rep("  function nextRound() {", r"""  function armyNavySet() { // ⚔️ Army–Navy week, between championship week and the playoff
    if (!S.teams.Army || !S.teams.Navy || !S.post || S.post.an) return;
    const met = (S.sched || []).some((wk) => wk.some((g) => (g.a === 'Army' && g.h === 'Navy') || (g.a === 'Navy' && g.h === 'Army'))) || (S.post.ccg || []).some((g) => [g.a, g.h].includes('Army') && [g.a, g.h].includes('Navy'));
    if (met) return;
    const odd = S.year % 2 === 1; S.post.an = { a: odd ? 'Army' : 'Navy', h: odd ? 'Navy' : 'Army', n: true, conf: false, res: null, label: '⚔️ Army–Navy Game' };
    S.news.unshift(`⚔️ Army–Navy week: ${S.post.an.a} vs. ${S.post.an.h} before the playoff begins.`);
  }
  function armyNavyAfter() { // the win can make Army or Navy bowl eligible
    const P = S.post, T = TM(S.team); if (!P || P.bowl || !['Army', 'Navy'].includes(S.team) || P.field.includes(S.team) || T.w < 6) return;
    const order = committee(), pool = order.filter((t) => !P.field.includes(t) && t !== S.team && TM(t) && TM(t).w >= 6);
    const opp = pickOne(pool.slice(-25, -10).length ? pool.slice(-25, -10) : pool.slice(-10)) || pickOne(order.filter((t) => t !== S.team).slice(40, 60));
    P.bowl = { a: opp, h: S.team, n: true, res: null, label: '🏈 ' + pickOne(['Armed Forces Bowl', 'Military Bowl', 'Liberty Bowl', 'Independence Bowl']) };
    try { realBowl(); } catch (e) {} S.news.unshift(`🏈 Bowl eligible! ${S.team} accepts a bid to the ${P.bowl.label.replace('🏈 ', '')}.`);
  }
  function nextRound() {""")
# the step
rep("    if (S.phase === 'playoff') { const r = S.post.rounds[S.post.rounds.length - 1]; const g = r.games.slice();",
    "    if (S.phase === 'playoff' && S.post.an && !S.post.an.res) return [S.post.an]; // Army–Navy week comes first\n"
    "    if (S.phase === 'playoff') { const r = S.post.rounds[S.post.rounds.length - 1]; const g = r.games.slice();")
rep("    if (S.phase === 'playoff') return S.post.rounds[S.post.rounds.length - 1].name",
    "    if (S.phase === 'playoff' && S.post.an && !S.post.an.res) return 'Army–Navy week';\n"
    "    if (S.phase === 'playoff') return S.post.rounds[S.post.rounds.length - 1].name")
rep("    else if (S.phase === 'playoff') { if (!nextRound()) endSeason(); }\n    save();\n  }",
    "    else if (S.phase === 'playoff' && S.post.an && S.post.an.res && !S.post.anDone) { S.post.anDone = 1; armyNavyAfter(); } // Army–Navy week done: the playoff is next\n"
    "    else if (S.phase === 'playoff') { if (!nextRound()) endSeason(); }\n    save();\n  }")
# schedule table and bracket list it
rep("...(S.post.ccg || []), ...((S.post.rounds || []).flatMap((r) => r.games)), ...(S.post.bowl ? [S.post.bowl] : [])]) if (g.a === S.team || g.h === S.team)",
    "...(S.post.ccg || []), ...(S.post.an ? [S.post.an] : []), ...((S.post.rounds || []).flatMap((r) => r.games)), ...(S.post.bowl ? [S.post.bowl] : [])]) if (g.a === S.team || g.h === S.team)")
rep("    if (P.bowl) h += `<div class=\"grp\"><b>${esc(P.bowl.label)}</b>",
    "    if (P.an) h += `<div class=\"grp\"><b>${esc(P.an.label)}</b><div class=\"pl\">${esc(P.an.a)} vs ${esc(P.an.h)}<span class=\"o\">${P.an.res ? `${P.an.res[0]}-${P.an.res[1]}` : ''}</span></div></div>`;\n"
    "    if (P.bowl) h += `<div class=\"grp\"><b>${esc(P.bowl.label)}</b>")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
