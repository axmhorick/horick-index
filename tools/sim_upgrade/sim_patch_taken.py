# Dynasty staff: don't offer coaches who are head coaches somewhere else (Dec 17).
# Real staff lists are the 2026 rosters (LSU's OC is Charlie Weis Jr.). If one of those coaches has since become a
# head coach in your dynasty (the carousel or your coaching tree), he no longer comes with that staff, isn't on the
# hiring market, and a former assistant who is now a head coach doesn't ask to "come home". Saves that already have
# such a coach on staff get him replaced once, with a note.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function takenNames' in s: print('taken already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("  function realStaffFor(team) { // the staff you inherit: real names wherever we have them\n    const L = (RS[team] && RS[team].st) || [],",
    "  function takenNames() { // head coaches in this dynasty (and you) can't be hired as assistants\n"
    "    const T = new Set(); if (!S) return T; if (S.coach) T.add(S.coach);\n"
    "    for (const t of Object.keys(S.hcx || {})) { const h = S.hcx[t] && S.hcx[t].n; if (h && t !== S.team) T.add(h); }\n"
    "    for (const x of S.tree || []) if (x.hc) T.add(x.n);\n"
    "    return T;\n  }\n"
    "  function realStaffFor(team) { // the staff you inherit: real names wherever we have them\n    const TK = takenNames(), L = ((RS[team] && RS[team].st) || []).filter((s) => !TK.has(s[0])),")
rep("const mine = new Set([...Object.values(S.prog.staff).filter(Boolean).map((c) => c.n), ...S.prog.pos.map((c) => c.n)]), out = [];",
    "const mine = new Set([...Object.values(S.prog.staff).filter(Boolean).map((c) => c.n), ...S.prog.pos.map((c) => c.n), ...takenNames()]), out = [];")
rep("for (const x of (S.tree || [])) { if (S.year - x.y < 2 || R() > 0.3) continue;",
    "for (const x of (S.tree || [])) { if (x.hc || S.year - x.y < 2 || R() > 0.3) continue;")
rep("function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st;",
    "function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st; try { fixTakenStaff(); } catch (e) { console.error(e); }")
rep("  function realStaffFor(team) {",
    "  function fixTakenStaff() { // a head coach elsewhere can't also be on your staff\n"
    "    if (!S.prog || !S.prog.staff) return; const TK = takenNames(), base = staffLvl(S.team);\n"
    "    for (const k of Object.keys(S.prog.staff)) { const c = S.prog.staff[k]; if (!c || c.me || !TK.has(c.n)) continue; const n = c.n, nc = mkCoach(k, c.r - 2); alumize(nc, S.team, k); S.prog.staff[k] = nc;\n"
    "      S.news.unshift(`🔧 Fixed: ${n} is the head coach at ${Object.keys(S.hcx || {}).find((t) => S.hcx[t] && S.hcx[t].n === n) || 'another school'}, so he couldn't also be your ${STAFF_ROLES[k].toLowerCase()}. ${nc.n} has the job.`); }\n"
    "    if (S.prog.pos) for (const c of S.prog.pos.slice()) { if (c.me || !TK.has(c.n)) continue; const i = S.prog.pos.indexOf(c), nc = alumize(mkPosCoach(c.grp, base - 4), S.team, c.grp) || mkPosCoach(c.grp, base - 4); S.prog.pos[i] = nc; S.news.unshift(`🔧 Fixed: ${c.n} is a head coach now, so ${nc.n} coaches ${PGRP[c.grp].toLowerCase()} instead.`); }\n"
    "    if (S.offseason && S.offseason.staff && S.offseason.staff.market) S.offseason.staff.market = S.offseason.staff.market.filter((c) => !TK.has(c.n));\n"
    "  }\n  function realStaffFor(team) {")
open(p, 'w', encoding='utf-8').write(s); print('taken patched', p)
