# Dynasty legacy: your head-coaching record counts only seasons as head coach (Dec 17).
# Career mode seasons as a position coach or coordinator were added to the career record, the Legacy box, the Hall
# of Fame check and the "Career in review" screen. Each season now records your role; older seasons are matched to
# the career log (which records role by year and team). Assistant seasons stay in the history table, marked with the
# role, and the totals at the top are your record as a head coach. Older saves are recounted once.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function isHCSeason' in s: print('hcrec already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("  function legacy() {\n    const H = S.hist || [],",
    "  function asstRole(h) { if (h.role) return h.role === 'HC' ? '' : (h.roleTxt || 'assistant'); const c = ((S.car && S.car.hist) || []).find((x) => x.year === h.year && x.team === h.team); return c && !/head coach/i.test(c.role || '') ? c.role : ''; }\n"
    "  function isHCSeason(h) { return !asstRole(h); }\n"
    "  function hcRecount() { // the career totals at the top count head-coaching seasons only\n"
    "    if (!S || !S.hist || !S.career || S.career.hcOnly) return; const H = S.hist.filter(isHCSeason), A = S.hist.filter((h) => !isHCSeason(h));\n"
    "    S.career.w = H.reduce((a, h) => a + (h.w || 0), 0); S.career.l = H.reduce((a, h) => a + (h.l || 0), 0); S.career.titles = H.filter((h) => /National champions/.test(h.result || '')).length; S.career.conf = H.filter((h) => h.conf).length;\n"
    "    S.career.playoffs = Math.max(0, (S.career.playoffs || 0) - A.filter((h) => /playoff|CFP|quarterfinal|semifinal|National/i.test(h.result || '')).length); S.career.hcOnly = 1;\n"
    "  }\n"
    "  function legacy() {\n    const H = (S.hist || []).filter(isHCSeason),")
rep("function legacyWeek() { const C = cl(), L = legacy(), H = (S.hist || []).filter((h) => h.team === S.team),",
    "function legacyWeek() { const C = cl(), L = legacy(), H = (S.hist || []).filter((h) => h.team === S.team && isHCSeason(h)),")
rep("S.hist.unshift({ year: S.year, team: S.team, w: T.w,",
    "S.hist.unshift({ role: isCareer() ? S.car.role : 'HC', roleTxt: isCareer() ? roleTxt() : '', year: S.year, team: S.team, w: T.w,")
rep("    S.career.w += T.w; S.career.l += T.l; if (champ) S.career.titles++; if (conf) S.career.conf++; if (inField) S.career.playoffs++;",
    "    if (!isCareer()) { S.career.w += T.w; S.career.l += T.l; if (champ) S.career.titles++; if (conf) S.career.conf++; if (inField) S.career.playoffs++; }")
rep("return `<p><b>Career:</b> ${S.career.w}-${S.career.l}",
    "return `<p><b>${(S.hist || []).some((h) => !isHCSeason(h)) ? 'As head coach' : 'Career'}:</b> ${S.career.w}-${S.career.l}")
rep("<td>${x.year}</td><td>${esc(x.team)}</td>",
    "<td>${x.year}</td><td>${esc(x.team)}${asstRole(x) ? ` <span class=\"hint\">(${esc(asstRole(x))})</span>` : ''}</td>")
rep("function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st;",
    "function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st; try { hcRecount(); } catch (e) { console.error(e); }")
open(p, 'w', encoding='utf-8').write(s); print('hcrec patched', p)
