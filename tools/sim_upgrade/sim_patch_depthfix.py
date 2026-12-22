# Depth chart fixes (Dec 22).
# 1) The ▲▼ depth chart lived only on the Tactics (Playbook) tab after the office redesign; it is now also on Squad,
#    under the formation (tap-to-swap still works there).
# 2) "I'd start him" mails that never stuck: the coach could recommend a player the depth chart skips (a redshirting
#    freshman who has used his 4 games, or a bowl opt-out), so agreeing changed nothing and he asked again every week.
#    Now he only recommends players who can actually start; agreeing lifts a redshirt hold, puts the player in the
#    spot (📌 your call for the rest of the season) and the coach stops re-asking. Saying no quiets him for 3 weeks.
# 3) Swapping on the formation reset the team's preseason baseline, so lineup changes didn't change team strength.
# 4) The depth list shows why someone isn't playing (opted out, redshirt hold) and which spots are your call.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*DFIX*/' in s: print('depthfix already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
# 1) squad tab gets the full depth chart
rep("squad: () => ofSafe(duForm) + ofSafe(bcLineup) + squadTab(),",
    "squad: () => ofSafe(duForm) + `<details class=\"sec\"${S.sqDepth ? ' open' : ''} data-sqdepth=\"1\"><summary>📋 Depth chart: move players up and down /*DFIX*/</summary>${ofSafe(depthUI)}</details>` + ofSafe(bcLineup) + squadTab(),")
# 2) recommendations: only players who can start; respect a recent no
rep("const bk = S.roster.filter((p) => p.pos === g && !sts.includes(p) && !p.inj && !p.susp && !p.inel).sort((a, b) => slotVal(b) - slotVal(a))[0]; if (bk && slotVal(bk) >= slotVal(worst) + 3 && bk.sugK !== key) {",
    "const nowK = S.year * 100 + S.wi; const bk = S.roster.filter((p) => p.pos === g && !sts.includes(p) && !p.inj && !p.susp && !p.inel && !p.oo && !(p.rsHold && p.cls === 1 && !p.rs && (p.gp || 0) >= 4) && !(p.sugNo && nowK - p.sugNo < 3) && !(worst.pin === S.year && slotVal(p) < slotVal(worst) + 6) && !(S.inbox || []).some((x) => x.act && x.act.type === 'promote' && x.act.pid === p.id && !x.done)).sort((a, b) => slotVal(b) - slotVal(a))[0]; if (bk && slotVal(bk) >= slotVal(worst) + 3 && bk.sugK !== key) {")
rep("if (i === 0) { const o = S.order[p.pos], ia = o.indexOf(p.id), ib = o.indexOf(a.over); if (ia > ib && ib >= 0) { o.splice(ia, 1); o.splice(ib, 0, p.id); } p.m = clamp(p.m + 8, 5, 100); const q = byId(a.over); if (q) q.m = clamp(q.m - 6, 5, 100); m.done = 'Promoted'; }\n      else { p.m = clamp(p.m - 4, 5, 100); m.done = 'Kept the depth chart'; }",
    "if (i === 0) { syncOrder(); const o = S.order[p.pos], q = byId(a.over); if (p.rsHold) { p.rsHold = 0; S.news.unshift(`🎽 ${p.n}'s redshirt hold is lifted so he can start.`); } if (p.oo) { m.done = 'He has opted out'; save(); return ''; } const ia = o.indexOf(p.id); if (ia >= 0) o.splice(ia, 1); const used = o.map(byId).filter((x) => x && !x.inj && !x.susp && !x.inel && !x.oo && !(x.rsHold && x.cls === 1 && !x.rs && (x.gp || 0) >= 4)); const n = SLOTS.filter((x) => GROUP[x] === p.pos).length; let ib = q && used.slice(0, n).includes(q) ? o.indexOf(q.id) : (used[n - 1] ? o.indexOf(used[n - 1].id) : o.length); if (ib < 0) ib = o.length; o.splice(ib, 0, p.id); p.pin = S.year; if (q && q.pin === S.year) delete q.pin; p.m = clamp(p.m + 8, 5, 100); if (q) q.m = clamp(q.m - 6, 5, 100); S.news.unshift(`📋 ${p.pos} ${p.n} is your starter now.`); for (const x of S.inbox || []) if (x !== m && x.act && x.act.type === 'promote' && x.act.pid === p.id && !x.done) x.done = 'Already starting'; m.done = 'Promoted'; }\n      else { p.m = clamp(p.m - 4, 5, 100); p.sugNo = S.year * 100 + S.wi; m.done = 'Kept the depth chart'; }")
# 3) formation swaps count toward team strength (and mark your call)
rep("duSel = null; try { S.base = rosterAvgs(); } catch (e) {} save(); render();", "if (p) p.pin = S.year; duSel = null; save(); render();")
# ▲▼ moves mark your call too
rep("[o[k], o[j]] = [o[j], o[k]]; save(); render(); openSec('Depth'); });", "[o[k], o[j]] = [o[j], o[k]]; const pm = byId(o[b.dataset.up ? j : j]); if (pm) pm.pin = S.year; save(); render(); openSec('Depth'); });")
# 4) tags in the depth list
rep("${p.inel ? '<span class=\"tag inj\">📕 ineligible</span>' : ''}",
    "${p.inel ? '<span class=\"tag inj\">📕 ineligible</span>' : ''}${p.oo ? '<span class=\"tag inj\">🧳 opted out</span>' : ''}${p.rsHold && p.cls === 1 && !p.rs && (p.gp || 0) >= 4 ? '<span class=\"tag\" title=\"You chose to redshirt him; lift the hold from his profile or agree when a coach recommends him\">🎽 redshirt hold</span>' : ''}${p.pin === S.year && starters.has(p.id) ? '<span class=\"tag\" title=\"You put him here; coaches won\\'t lobby to change it unless someone is clearly better\">📌 your call</span>' : ''}")
# remember the squad depth section open/closed
rep("const rm = $('recMore'); if (rm) rm.ontoggle = () => { S.rec.more = rm.open; };",
    "const rm = $('recMore'); if (rm) rm.ontoggle = () => { S.rec.more = rm.open; };\n    { const sd = box.querySelector('[data-sqdepth]'); if (sd) sd.ontoggle = () => { S.sqDepth = sd.open; }; }")
open(p, 'w', encoding='utf-8').write(s); print('depthfix patched', p)
