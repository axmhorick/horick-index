# Dec 14 batch: postgame film room + Dynasty season self-scout (film/), Scouting Lab pop-up quiz, Dynasty weekly prep
# quiz with a game-plan edge, and coaching trees that grow (assistants become head coaches, their records and titles).
import sys, os, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*FILMX*/' in s: print('dyn5 already in', p); sys.exit(0)
W = os.path.dirname(os.path.abspath(__file__))
rd = lambda *a: open(os.path.join(W, *a), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
# engine: export the call-vs-defense table
rep("OFF_PLAYS, DEF_CALLS, fgProb, matchupMult,", "OFF_PLAYS, DEF_CALLS, MATCH, fgProb, matchupMult,")
# scouting lab v3 (pop-up quiz) + film module + css
a = s.index('/*SCOUT*/'); b = s.index('/*/SCOUT*/', a) + len('/*/SCOUT*/\n'); s = s[:a] + rd('scout', 'scout.js') + s[b:]
a = s.index('/*SCOUTCSS*/'); b = s.index('/*/SCOUTCSS*/', a) + len('/*/SCOUTCSS*/\n'); s = s[:a] + rd('scout', 'scout.css') + s[b:]
assert s.count('/*/THEME*/') == 1; s = s.replace('/*/THEME*/', '/*/THEME*/\n' + rd('film', 'film.css'), 1)
i = s.index('<script>/*SAVES*/'); s = s[:i] + '<script>' + rd('film', 'film.js') + '</script>\n' + s[i:]

# ---- Dynasty: weekly prep quiz ----
PREP = r"""  // ---- 🔎 game-week prep: a film quiz on this week's opponent; your score sets a small game-plan edge ----
  const prepOpp = () => { const mg = currentGames().find((g) => g.a === S.team || g.h === S.team); if (!mg || mg.res) return null; const o = mg.h === S.team ? mg.a : mg.h; return D.teams[o] && isFbs(o) ? o : null; };
  const prepKey = (o) => `${S.year}|${S.phase}|${S.wi}|${S.post && S.post.rounds ? S.post.rounds.length : 0}|${o}`;
  function prepAdj() { const o = S && S.prep && S.phase !== 'offseason' ? prepOpp() : null; if (!o || S.prep.k !== prepKey(o)) return 0; return clamp((S.prep.s / S.prep.n - 0.5) * 2, 0, 1); }
  function prepCard() {
    if (typeof NNISCOUT !== 'object' || !NNISCOUT.modal || isCareer() && !['OC', 'DC'].includes(S.car.role)) return ''; const o = prepOpp(); if (!o) return '';
    const P = S.prep && S.prep.k === prepKey(o) ? S.prep : null, b = NNISCOUT.best(o);
    return `<div class="dp-card" style="padding:10px 12px"><b>🔎 Game-week prep: ${esc(o)}</b><p class="hint" style="margin:4px 0">${P ? `✅ Your staff scored ${P.s}/${P.n} on ${esc(o)}'s film: <b>+${prepAdj().toFixed(1)}</b> game-plan edge for this game.` : `Study ${esc(o)}'s scheme and tendencies in an 8-question film quiz. Your score sets your staff's game-plan edge for this game (up to +1 point). Based on this season's film${S.year > Y.year ? ' and charting' : ''}.`}${b ? ` Best ever on ${esc(o)}: ${b.s}/${b.n}.` : ''}</p>${P ? '' : `<button class="btn primary" data-prepq="${esc(o)}" style="width:100%">🧠 Take the prep quiz</button>`}</div>`;
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-prepq]'); if (!b || !S || typeof NNISCOUT !== 'object') return; const o = b.dataset.prepq, k = prepKey(o);
    NNISCOUT.modal(o, 8, (sc, n) => { S.prep = { k, s: sc, n }; S.news.unshift(`🔎 Film study on ${o}: ${sc}/${n}. ${prepAdj() > 0 ? `+${prepAdj().toFixed(1)} game-plan edge this week.` : 'No edge from it this week.'}`); save(); render(); },
      { title: `Game-week prep: ${o}`, done: (sc, n) => { const f = clamp((sc / n - 0.5) * 2, 0, 1); return f > 0 ? `Your staff takes a +${f.toFixed(1)} game-plan edge into the ${o} game.` : 'Not enough to build an edge this week. Watch more film next time.'; } });
  });
  // ---- 🪞 season self-scout: what opponents see on your film (filled in by the games you call) ----
  function ssCard() {
    const X = S.ss; if (!X || !Object.keys(X.o || {}).length) return `<details class="sec"><summary>🪞 Self-scout: what opponents see on your film</summary><p class="hint">Call games yourself and this fills in: how often you run in each situation, how often you blitz or play two-deep, and where you've become predictable. Opponents' staffs study it: if you run 70%+ in a situation, they'll be waiting for it.</p></details>`;
    const BKL = { e: '1st & 10 / 2nd & medium', l: '2nd & long', s: 'Short yardage', m: '3rd & medium', L: '3rd & long', rz: 'Red zone' };
    const row = (b, n, p, lab, flag) => `<div class="ss-row"><span>${BKL[b]} <span class="hint">${n} plays</span></span><span>${Math.round(p * 100)}% ${lab}${flag ? ' 🚨' : ''}</span><div class="ss-bar"><i style="width:${Math.round(p * 100)}%;background:${flag ? '#ff6b6b' : 'var(--accent)'}"></i></div></div>`;
    const O = Object.keys(BKL).filter((b) => X.o[b] && X.o[b].n).map((b) => { const x = X.o[b], p = x.r / x.n; return row(b, x.n, p, 'run', x.n >= 15 && (p >= 0.68 || p <= 0.32)); }).join('');
    const Dd = Object.keys(BKL).filter((b) => X.d[b] && X.d[b].n).map((b) => { const x = X.d[b], p = x.bl / x.n; return row(b, x.n, p, 'blitz', x.n >= 15 && p >= 0.45); }).join('');
    const flags = Object.keys(BKL).filter((b) => X.o[b] && X.o[b].n >= 15 && (X.o[b].r / X.o[b].n >= 0.68 || X.o[b].r / X.o[b].n <= 0.32));
    return `<details class="sec" open><summary>🪞 Self-scout: what opponents see on your film</summary><p class="hint">${flags.length ? `🚨 You're predictable on ${flags.map((b) => BKL[b].toLowerCase()).join(', ')}. Opponents key on it: calling your tendency there costs a little, breaking it catches them guessing.` : 'You’re balanced enough that opponents can’t key on anything yet.'} Last season's film still counts, half as much.</p><div class="h3">Your offense</div>${O || '<p class="hint">—</p>'}<div class="h3">Your defense</div>${Dd || '<p class="hint">—</p>'}</details>`;
  }
  // ---- 🌳 coaching tree: assistants who become head coaches, their records and titles ----
  const treeRole = (x) => (x.grp ? PGRP[x.grp].toLowerCase() + ' coach' : (STAFF_ROLES[x.role] || 'assistant').toLowerCase());
  function treeSeason(champ) {
    for (const x of S.tree || []) { if (!x.hc) continue; const T = TM(x.hc); if (!T || hcOf(x.hc) !== x.n) continue; x.rec = x.rec || []; if (x.rec.some((r) => r.y === S.year)) continue;
      x.rec.push({ y: S.year, t: x.hc, w: T.w, l: T.l, c: champ === x.hc ? 1 : 0 }); if (champ === x.hc) S.news.unshift(`🌳🏆 Your former ${treeRole(x)} ${x.n} wins the national title at ${x.hc}!`); }
  }
  function treeFired(t, n) { for (const x of S.tree || []) if (x.hc === t && x.n === n) { x.hc = null; x.job = `let go by ${t}`; x.out = S.year; S.news.unshift(`🌳 Your former ${treeRole(x)} ${n} was let go at ${t}${/\.$/.test(t) ? '' : '.'}`); } }
  function treeMove(n, to) { for (const x of S.tree || []) if (x.n === n && x.hc) { x.hc = to; x.job = to; S.news.unshift(`🌳 Your former ${treeRole(x)} ${n} moves up to the head job at ${to}${/\.$/.test(to) ? '' : '.'}`); } }
  function treeUI() {
    const L = S.tree || []; if (!L.length) return '';
    const tot = (x) => (x.rec || []).reduce((a, r) => ({ w: a.w + r.w, l: a.l + r.l, c: a.c + r.c }), { w: 0, l: 0, c: 0 });
    const all = L.map(tot).reduce((a, b) => ({ w: a.w + b.w, l: a.l + b.l, c: a.c + b.c }), { w: 0, l: 0, c: 0 }), hcs = L.filter((x) => (x.rec || []).length || x.hc).length;
    const rows = L.slice().sort((a, b) => tot(b).w - tot(a).w || (b.hc ? 1 : 0) - (a.hc ? 1 : 0)).map((x) => { const t = tot(x), now = x.hc ? `🧢 Head coach, ${esc(x.hc)}${TM(x.hc) && TM(x.hc).w + TM(x.hc).l ? ' (' + recStr(x.hc) + ' this season)' : ''}` : esc(x.job || '');
      return `<div class="pl" style="display:block;padding:6px 0"><b>${esc(x.n)}</b> <span class="hint">your ${esc(treeRole(x))} until ${x.y}</span><div class="hint">${now}${(x.rec || []).length ? ` · as a head coach ${t.w}-${t.l} over ${x.rec.length} season${x.rec.length > 1 ? 's' : ''}${t.c ? ` · 🏆×${t.c}` : ''}` : ''}</div></div>`; }).join('');
    return `<details class="sec" open><summary>🌳 Your coaching tree · ${L.length} branch${L.length > 1 ? 'es' : ''}</summary><p class="hint">${hcs} became head coaches · ${all.w}-${all.l} as head coaches${all.c ? ` · ${all.c} national title${all.c > 1 ? 's' : ''}` : ''}. Good assistants get hired away after winning seasons; former assistants sometimes come home (look for 🌳 on the staff market).</p>${rows}</details>`;
  }
"""
rep("  function newDynasty(team, coach) {", PREP + "  function newDynasty(team, coach) {")
rep("function progAdj() { const a = progAdj0(), w = wkAdj() + chemAdj();", "function progAdj() { const a = progAdj0(), w = wkAdj() + chemAdj() + prepAdj();")
rep("for (const f of [projCard, lrCard,", "for (const f of [prepCard, projCard, lrCard,")
rep("function tacticsTab() { return tacticsTab0() + (stCanEdit() ? stPanel() : ''); }", "function tacticsTab() { return tacticsTab0() + (stCanEdit() ? stPanel() : '') + ssCard(); }")
# tree: HC departures become real head coaches somewhere
rep("if (R() < pr * loyF(c)) { const job = pickOne(Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${STAFF_ROLES[k]} ${c.n} left to become the head coach at ${job}.`); treeAdd(c.n, k, job, c.r);",
    "if (R() < pr * loyF(c)) { const mp = prestige(), jl = Object.keys(S.teams).filter((t) => t !== S.team && TM(t) && prestigeOf(t) <= mp - 5 && !(S.hcx && S.hcx[t] && S.hcx[t].since > S.year - 2)), job = pickOne(jl.length ? jl : Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${STAFF_ROLES[k]} ${c.n} left to become the head coach at ${job}.`); treeAdd(c.n, k, job, c.r); { S.hcx = S.hcx || {}; S.hcx[job] = { n: c.n, since: S.year + 1, from: S.team, tree: 1 }; const x = S.tree.find((q) => q.n === c.n); if (x) x.hc = job; }")
# league carousel: tree members get hired, fired and promoted
rep("if (R() < Math.min(0.75, pf)) { open.push(t); log.push({ t, k: 'fired', old: I.n, rec: `${T.w}-${T.l}` }); continue; }",
    "if (R() < Math.min(0.75, pf)) { open.push(t); log.push({ t, k: 'fired', old: I.n, rec: `${T.w}-${T.l}` }); treeFired(t, I.n); continue; }")
rep("S.hcx[o] = { n: I.n, since: yr + 1, from: c }; takenN.add(I.n); open.push(c); log.push({ t: o, k: 'hired', n: I.n, from: `head coach at ${c}` }); log.push({ t: c, k: 'left', old: I.n, to: o }); continue; }",
    "S.hcx[o] = { n: I.n, since: yr + 1, from: c }; takenN.add(I.n); open.push(c); log.push({ t: o, k: 'hired', n: I.n, from: `head coach at ${c}` }); log.push({ t: c, k: 'left', old: I.n, to: o }); treeMove(I.n, o); continue; }\n"
    "      { const tc = (S.tree || []).filter((x) => !x.hc && !x.out && !takenN.has(x.n) && yr - x.y >= (x.grp ? 3 : 1) && (x.r || 70) >= 74 && (!x.grp || po < 62)); if (tc.length && R() < 0.08) { const x = pickOne(tc); x.hc = o; x.job = o; takenN.add(x.n); S.hcx[o] = { n: x.n, since: yr + 1, from: 'tree' }; log.push({ t: o, k: 'hired', n: x.n, from: `${treeRole(x)} under ${S.coach}` }); S.news.unshift(`🌳 Your former ${treeRole(x)} ${x.n} is the new head coach at ${o}!`); continue; } }")
rep("function endSeason() {\n    const T = TM(S.team), P = S.post,", "function endSeason() {\n    try { treeSeason(S.post && S.post.champion); } catch (e) { console.error(e); }\n    const T = TM(S.team), P = S.post,")
# history tab: the richer tree
old = re.search(r"if \(S\.tree && S\.tree\.length\) h \+= `<details class=\"sec\"><summary>🌳 Your coaching tree</summary>.*?</details>`;", s).group(0)
rep(old, "h += treeUI();")
open(p, 'w', encoding='utf-8').write(s); print('dyn5 patched', p)
