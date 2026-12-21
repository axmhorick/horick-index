# Broadcast package (Dec 21), after studying EA's College Football 27 dynasty screens: original team badges, a
# header bar on every Dynasty tab, a matchup hero card with a storyline and scouting report, a weekly checklist with
# "Advance to", a Coach tab (XP, levels, Motivator/Recruiter/Tactician perks with real effects, AD goals, contract,
# record by season, coaching tree), an ESPN-style league desk, starting-lineup cards, a Stats & Records tab, a cap
# sheet with raise requests, and after-game win-probability charts with why you won or lost.
# Needs office2 + office3 first. Code: bcast/bcast.js, bcast/bcast.css.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*BCAST*/' in s: print('bcast already in', p); sys.exit(0)
assert '/*OFFICE3*/' in s, 'office3 first'
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bcast')
JS = open(os.path.join(d, 'bcast.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'bcast.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
rep("function hubHeader() {\n", "function hubHeaderOld() {\n")
rep("function ofWeek(mg) {", "function ofWeek(mg) { return mg ? bcHero(mg) : ofWeekOld(mg); }\n  function ofWeekOld(mg) {")
rep("function ofTodo() {", "function ofTodo() { return bcActions(); }\n  function ofTodoOld() {")
rep("    let h = (tab === 'home' && view == null && !cview) ? '' : hubHeader() + tabBar(careerTabs(), view != null ? '' : tab, 'tab');",
    "    let h = '<div class=\"bc-shell\">' + hubHeader() + tabBar(careerTabs(), view != null ? '' : tab, 'tab') + '</div>';")
rep("h += ({ home: homeTab, inbox: inboxTab, squad: squadTab, tactics: tacticsTab, recruit: recTab, staff: () => staffUI(), money: () => budgetUI() +",
    "h += ({ home: homeTab, coach: coachTab, stats: statsTab, inbox: inboxTab, squad: () => ofSafe(bcLineup) + squadTab(), tactics: tacticsTab, recruit: recTab, staff: () => staffUI(), money: () => ofSafe(bcCap) + budgetUI() +")
rep("awards: awardsTab, league: leagueTab, hist: histTab })[tab]();", "awards: awardsTab, league: () => ofSafe(bcEspn) + leagueTab(), hist: histTab })[tab]();")
rep("[['home', '🏠', 'Home'], ['inbox', '📥', 'Inbox']", "[['home', '🏠', 'Home'], ['coach', '🧢', 'Coach'], ['inbox', '📥', 'Inbox']")
rep("['league', '🏆', 'League'], ['hist', '📜', 'History']];", "['league', '🏆', 'League'], ['stats', '📊', 'Stats'], ['hist', '📜', 'History']];")
# perk hooks
rep("const profHours = () => (S && S.prof && S.prof.type === 'rec' ? 12 : 0);", "const profHours = () => (S && S.prof && S.prof.type === 'rec' ? 12 : 0) + cxHours();")
rep("const profDev = () => (S && S.prof && S.prof.type === 'dev' ? 0.6 : 0);", "const profDev = () => (S && S.prof && S.prof.type === 'dev' ? 0.6 : 0) + cxDev();")
rep("  function profAdj() {\n", "  function profAdj() { const a = profAdj0(), c = cxAdj(); return { off: a.off + c.off, def: a.def + c.def }; }\n  function profAdj0() {\n")
rep("  function profWeek(mg, res) {\n", "  function profWeek(mg, res) { try { cxWeek(mg, res); } catch (e) { console.error(e); } profWeek0(mg, res); }\n  function profWeek0(mg, res) {\n")
rep("  function profInterest(board) {\n", "  function profInterest(board) { try { cxInterest(board); } catch (e) { console.error(e); } profInterest0(board); }\n  function profInterest0(board) {\n")
rep("    rivalryResult(gm, w); gameDayAfter(gm);\n", "    rivalryResult(gm, w); gameDayAfter(gm); try { cxGame(gm); } catch (e) { console.error(e); }\n")
rep("  function startOffseason0() {\n", "  function startOffseason0() { try { cxSeason(); } catch (e) { console.error(e); }\n")
rep("record(gm, g.score.away, g.score.home); saveBox(gm, bx); }", "record(gm, g.score.away, g.score.home); saveBox(gm, bx); bcKeep(g, gm); }")
# code goes right before office v2's homeTab (same scope)
rep("  function homeTab() {\n    const mg = ofMyGame();", JS + "\n  function homeTab() {\n    const mg = ofMyGame();")
s = s.replace("<style>/*OFFICE3*/", "<style>" + CSS + "</style>\n<style>/*OFFICE3*/", 1)
open(p, 'w', encoding='utf-8').write(s); print('bcast patched', p)
