# Dynasty: let your position coaches recruit for you (Dec 15).
# Head coaches (and coordinators in career mode) can hand recruiting to the position coaches. Each week, when you
# advance, every position coach works the open prospects at his position with the hours you didn't spend yourself:
# offers where you're thin, visits, NIL pitches and calls, locking up commits. How much each call or visit moves a
# prospect depends on that coach's recruiting rating, and weaker recruiters pick their targets less well.
# A weekly report shows who each coach worked. Position coaches (career mode) recruit their own room already.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function posDeleg' in s: print('deleg already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)

CODE = r"""  // ==== 🧑‍🏫 position coaches recruit for you ====
  const canDeleg = () => !isCareer() || S.car.role === 'OC' || S.car.role === 'DC';
  const delegOn = () => !!(S.rec && S.rec.deleg && canDeleg());
  const coachFor = (g) => { const L = ((S.prog && S.prog.pos) || []).filter((c) => c.grp === g && !c.me).sort((a, b) => (b.rec || 0) - (a.rec || 0)); return L[0] || null; };
  const delegK = (c) => clamp(0.75 + (((c && c.rec) || 55) - 60) / 80, 0.6, 1.2); // a 60 recruiter = 75% as effective as you, an 88 = 110%
  function posDeleg() {
    if (!delegOn() || S.phase !== 'regular' || !S.rec) return;
    const B = S.rec.board, need = Math.max(0, S.rec.spots - recCommits().length), N = (() => { try { return recNeeds(); } catch (e) { return {}; } })();
    const mine = (p) => !isCareer() || careerOwnsP(p);
    const left = () => isCareer() ? myHours() - (S.rec.my || 0) : hours() - S.rec.used;
    const log = {}, did = (c, g, p, kind, d) => { const k = g; const L = log[k] || (log[k] = { g, n: c ? c.n : 'Graduate assistant', rec: c ? c.rec : 50, acts: 0, best: null }); L.acts++; if (d > 0 && (!L.best || d > L.best.d)) L.best = { n: p.n, pos: p.pos, st: p.stars, d }; };
    const work = (p, kind) => { const c = coachFor(grpOf(p.pos)), m0 = p.mi, r = recAct(p.id, kind); if (r) return false; // recAct charges your hours and checks the rules
      const d = p.mi - m0; if (d > 0) p.mi = Math.round(m0 + d * delegK(c)); did(c, grpOf(p.pos), p, kind, p.mi - m0); return true; };
    const noise = (p) => { const c = coachFor(grpOf(p.pos)); return gauss() * (100 - ((c && c.rec) || 55)) / 6; }; // weaker recruiters misjudge who to chase
    const val = (p) => p.stars * 6 + (p.mi - p.ci) + ((N[p.pos] && N[p.pos].need > 0) ? 10 : 0) - (p.db && !dbMet(p) ? 18 : 0) + noise(p);
    // commits first: keep them locked
    for (const p of B.filter((x) => x.st === 'me' && !x.signed && mine(x) && !isHard(x))) { if (left() < COST.lock) break; work(p, 'lock'); }
    // offers where you're thin
    const open = B.filter((p) => p.st === 'open' && !p.full && mine(p) && p.mi - p.ci > -35).map((p) => [p, val(p)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    for (const p of open) { if (B.filter((x) => x.off && x.st === 'open' && mine(x)).length >= need + 6) break; if (!p.off) work(p, 'offer'); }
    // then the best offered prospects, spread across the position rooms
    const focus = B.filter((p) => p.st === 'open' && p.off && !p.full && mine(p)).map((p) => [p, val(p)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]).slice(0, Math.max(6, Math.ceil(need * 0.7)));
    for (const kind of ['visit', 'nil', 'call']) for (const p of focus) { if (left() < COST[kind]) continue; work(p, kind); }
    const rows = Object.values(log).sort((a, b) => b.acts - a.acts);
    S.rec.dlog = { y: S.year, wi: S.wi, rows };
    if (rows.length) { const b = rows.filter((r) => r.best).sort((a, c) => c.best.d - a.best.d)[0];
      S.news.unshift(`🧑‍🏫 Your position coaches made ${rows.reduce((t, r) => t + r.acts, 0)} recruiting contacts this week${b ? `. Best: ${b.n} (${PGRP[b.g] ? PGRP[b.g].toLowerCase() : b.g}) moved ${'★'.repeat(b.best.st)} ${b.best.pos} ${b.best.n} +${Math.round(b.best.d)}` : ''}.`); }
  }
  function delegUI() {
    if (!S.rec || !canDeleg() || S.phase !== 'regular') return '';
    const on = delegOn(), side = isCareer() ? (S.car.role === 'OC' ? Object.keys(PGRP).filter((g) => OFFG.includes(g)) : Object.keys(PGRP).filter((g) => !OFFG.includes(g))) : Object.keys(PGRP), D = S.rec.dlog && S.rec.dlog.y === S.year ? S.rec.dlog : null;
    const coaches = side.map((g) => { const c = coachFor(g); return `<div class="pl" style="display:flex;justify-content:space-between"><span>${esc(PGRP[g])}: ${c ? esc(c.n) : '<i>vacant</i>'}</span><span class="hint">recruiting ${c ? c.rec : '—'}${D ? (() => { const r = D.rows.find((x) => x.g === g); return r ? ` · ${r.acts} contacts last week` : ''; })() : ''}</span></div>`; }).join('');
    return `<details class="sec" id="recDeleg"${on ? ' open' : ''}><summary class="h3">🧑‍🏫 Position coaches recruit for you ${on ? '<span class="hint">· on</span>' : ''}</summary>
      <p class="hint">When you advance, each position coach works the prospects at his position with the hours you didn't use${isCareer() ? ` (your ${S.car.role === 'OC' ? 'offensive' : 'defensive'} positions)` : ''}: keeping commits locked, offering where you're thin, then visits, NIL pitches and calls. A great recruiter gets more out of every contact than you would; a weak one gets less and picks the wrong kids more often. Anything you do yourself first still counts.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0"><button class="btn${on ? '' : ' primary'}" data-deleg="0">🙋 I'll recruit myself</button><button class="btn${on ? ' primary' : ''}" data-deleg="1">🧑‍🏫 Let them recruit</button></div>${coaches}</details>`;
  }
"""
rep("  function recAuto() {", CODE + "  function recAuto() {")
rep("function advance() { try { deskAuto(); } catch (e) { console.error(e); } if (isCareer() && S.rec && S.phase === 'regular') {",
    "function advance() { try { deskAuto(); } catch (e) { console.error(e); } try { posDeleg(); } catch (e) { console.error(e); } if (isCareer() && S.rec && S.phase === 'regular') {")
rep("${isCareer() ? '' : `<button class=\"btn\" id=\"recAuto\" style=\"width:100%;margin:6px 0\">🧑‍💼 Let my staff spend the rest of this week's hours</button>`}${needBox}",
    "${isCareer() ? '' : `<button class=\"btn\" id=\"recAuto\" style=\"width:100%;margin:6px 0\">🧑‍💼 Let my staff spend the rest of this week's hours</button>`}${delegUI()}${needBox}")
rep("    on('recAuto', () => { recAuto(); render(); openSec('Recruiting'); });",
    "    on('recAuto', () => { recAuto(); render(); openSec('Recruiting'); });\n    box.querySelectorAll('[data-deleg]').forEach((b) => b.onclick = () => { S.rec.deleg = b.dataset.deleg === '1'; S.news.unshift(S.rec.deleg ? '🧑‍🏫 Your position coaches are running recruiting at their positions.' : '🙋 You took recruiting back from your position coaches.'); save(); render(); openSec('Recruiting'); });")
open(p, 'w', encoding='utf-8').write(s); print('deleg patched', p)
