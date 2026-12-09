# Dynasty (Dec 9): NFL draft credit only for players you coached. Idempotent. Run on sim.html and on the DECRYPTED
# private sim (then re-encrypt with the same salt).
# Rule: a draft pick counts for you if you coached him in his last college season (head coach: anyone on the roster;
# coordinator / position coach: your side or your room, as before).
#  - Changing jobs in December used to swap in the new school's roster before the spring draft, so you were credited
#    with the new school's draftees (players you never coached) and not with your old school's. takeJob() now saves
#    the old roster's draft-eligible players you coached (S.resPend), and the spring draft credits those (with the
#    round they actually go in when they're in the national draft list, else their projected round) instead of the
#    new school's picks. Recruiting-find credit on draft day follows the same list.
#  - Existing dynasties: draft credits that don't match a season you coached at that school (hist year + team) are
#    removed once from the résumé (R2.nfl). Reputation already earned is kept.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'S.resPend' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# remember who you coached before switching rosters
rep("  function takeJob(team) {\n    try { followCapture(team); } catch (e) { console.error(e); }",
    "  function takeJob(team) {\n    try { followCapture(team); } catch (e) { console.error(e); }\n"
    "    try { if (S.team !== team && S.phase !== 'offseason') { const asst = S.car && S.car.role && S.car.role !== 'HC'; // draft credit stays with the players you coached\n"
    "      const L = asst ? (S.car.coachedTeam === S.team ? (S.car.pendNfl || []) : []) : S.roster.filter((q) => q.cls >= 3 && !q.rsYr && projRound(q)).map((q) => ({ n: q.n, pos: q.pos, rd: projRound(q), cls: q.cls }));\n"
    "      S.resPend = { yr: S.year, team: S.team, list: L.filter((x) => (x.cls || 4) >= 4 || x.rd === 1), asst: !!asst }; } } catch (e) { console.error(e); }")

# head coach résumé: the spring after a move, credit your old players (not the new school's)
rep("    const O = S.offseason, R2 = ensureRes(); if (!O || O.resNfl || isCareer()) return; O.resNfl = 1;\n    for (const x of O.draft || []) R2.nfl.push({ n: x.n, pos: x.pos, rd: x.rd, yr: S.year, team: S.team });\n    const pp = pipeline(), n = (O.draft || []).length, r1 = (O.draft || []).filter((x) => x.rd === 1).length;\n    if (n) S.news.unshift(`🏈 ${n} of your players ${n === 1 ? 'was' : 'were'} drafted",
    "    const O = S.offseason, R2 = ensureRes(); if (!O || O.resNfl || isCareer()) return; O.resNfl = 1;\n"
    "    const PD = S.resPend && S.resPend.yr === S.year && S.resPend.team !== S.team ? S.resPend : null, L = PD ? draftOfPend(PD) : (O.draft || []), tm = PD ? PD.team : S.team;\n"
    "    for (const x of L) if (!R2.nfl.some((y) => y.n === x.n && y.yr === S.year)) R2.nfl.push({ n: x.n, pos: x.pos, rd: x.rd, yr: S.year, team: tm });\n"
    "    const pp = pipeline(), n = L.length, r1 = L.filter((x) => x.rd === 1).length;\n"
    "    if (n) S.news.unshift(`🏈 ${n} of your ${PD ? 'former ' + PD.team + ' ' : ''}players ${n === 1 ? 'was' : 'were'} drafted")
rep("  function findsDraft() { // spring: low-cost signees who got drafted\n    const O = S.offseason, R2 = ensureRes(); if (!O || O.findNfl) return; O.findNfl = 1; let tot = 0;\n    for (const x of O.draft || []) { const g = Object.values(R2.sg).find((v) => v.n === x.n && v.team === S.team);",
    "  function draftOfPend(PD) { // your old players who went in this spring's draft: their real round when the national list has them\n"
    "    const nat = (S.nfl || []).filter((y) => (y.y || S.year) === S.year + 1 || (y.y || S.year) === S.year);\n"
    "    return (PD.list || []).map((x) => { const r = nat.find((y) => y.n === x.n); return r ? Object.assign({}, x, { rd: r.rd }) : x; }).filter((x) => x.rd);\n"
    "  }\n"
    "  function findsDraft() { // spring: low-cost signees who got drafted\n    const O = S.offseason, R2 = ensureRes(); if (!O || O.findNfl) return; O.findNfl = 1; let tot = 0;\n"
    "    const PD = S.resPend && S.resPend.yr === S.year && S.resPend.team !== S.team ? S.resPend : null, FT = PD ? PD.team : S.team;\n"
    "    for (const x of PD ? draftOfPend(PD) : (O.draft || [])) { const g = Object.values(R2.sg).find((v) => v.n === x.n && v.team === FT);")

# one-time cleanup for existing dynasties: drop draft credits for schools you hadn't coached that season
rep("function ensureRes() { if (!S.res) S.res = { nfl: [], hon: [], notes: [], done: {} };",
    "function ensureRes() { if (!S.res) S.res = { nfl: [], hon: [], notes: [], done: {} };\n"
    "    if (!S.res.nflFix && S.hist) { S.res.nflFix = 1; const ok = new Set(S.hist.map((h) => h.year + '|' + h.team)); const n0 = S.res.nfl.length; S.res.nfl = S.res.nfl.filter((x) => !x.team || ok.has(x.yr + '|' + x.team) || (x.yr === S.year && x.team === S.team && S.phase !== 'offseason')); if (S.res.nfl.length < n0) S.news && S.news.unshift(`📄 Résumé fix: ${n0 - S.res.nfl.length} NFL draft pick${n0 - S.res.nfl.length > 1 ? 's' : ''} from a school you hadn't coached yet ${n0 - S.res.nfl.length > 1 ? 'were' : 'was'} removed. Draft credit now goes only to players you coached.`); }")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
