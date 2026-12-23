# Dec 22: pass concepts, ranked tells, matchup sheet, player film, "Who's coming?" quiz, drawing (concepts.js + pro.js)
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function passCon(' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
con = open('concepts.js', encoding='utf-8').read(); pro = open('pro.js', encoding='utf-8').read()
rep("const covX = (P) =>", con + "// the call by name: the run, the screen, the pass concept, or the kind of pass when the routes don't add up to one\nconst callO = (P) => { const t = playO(P); if (P.rp === 'R' || P.scr) return t; const c = passCon(P); return c && c !== 'Other routes' ? c : t; }, playMatch = (P, v) => (v.startsWith('c:') ? passCon(P) === v.slice(2) : playO(P) === v);\nconst covX = (P) =>")
rep("if ($('fplay').value && playO(P) !== $('fplay').value) return false;", "if ($('fplay').value && !playMatch(P, $('fplay').value)) return false;")
rep("const C = {}; for (const [P] of SRC) { const k = playO(P); if (k) C[k] = (C[k] || 0) + 1; } opts($('fplay'), [['', 'All play types']].concat(Object.entries(C).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${k} (${n})`])), true);",
    "const C = {}, D = {}; for (const [P] of SRC) { const k = playO(P), c = passCon(P); if (k) C[k] = (C[k] || 0) + 1; if (c) D[c] = (D[c] || 0) + 1; } const so = (X, pre) => Object.entries(X).sort((a, b) => b[1] - a[1]).map(([k, n]) => [pre + k, `${k} (${n})`]); opts($('fplay'), [['', 'All play types']].concat(so(C, ''), Object.keys(D).length ? [['-', '— Pass concepts —']] : [], so(D, 'c:')), true); const h = [...$('fplay').options].find((o) => o.value === '-'); if (h) h.disabled = true;")
rep("N = Y.length; if (N < 6) continue; const all = tally(Y, playO),", "N = Y.length; if (N < 6) continue; const all = tally(Y, callO),")
rep("tp = tally(Q, playO), dr", "tp = tally(Q, playO), tc = tally(Q.filter(([P]) => !P.scr), passCon).filter((x) => x[0] !== 'Other routes'), dr")
rep("<h5>Passes (${Q.length})</h5>${tbars(k, 'O', tp, N, null, y)}", "<h5>Passes (${Q.length})</h5>${tbars(k, 'O', tp, N, null, y)}${tc.length ? `<h5>Pass concepts</h5>${tbars(k, 'C', tc, N, (c) => 'c:' + c, y)}` : ''}")
rep("t = tally(Z, playO)[0], base = (all.find", "t = tally(Z, callO)[0], base = (all.find")
rep("on = side === 'O' ? $('fplay').value", "on = side !== 'D' ? $('fplay').value")
rep("const f = b.dataset.ts === 'O' ? 'fplay' : 'fcov'", "const f = b.dataset.ts !== 'D' ? 'fplay' : 'fcov'")
rep("playO(Q) || famO(Q)", "callO(Q) || famO(Q)")
rep("truth + (playO(P) && playO(P) !== truth ? ': ' + playO(P) : '')", "truth + (callO(P) && callO(P) !== truth ? ': ' + callO(P) : '')")
rep("const k = playO(P) || 'Other'; F[k]", "const k = callO(P) || 'Other'; F[k]")
rep("if (P.rtg) extra.push(`targeted route: ${routeLabel(P.rtg)}`);", "if (P.rtg) extra.push(`targeted route: ${routeLabel(P.rtg)}`); if (passCon(P) && passCon(P) !== 'Other routes') extra.push(`concept: ${passCon(P)}`);")
# rooms
rep('<button data-r="live">🎯 Live</button></div>', '<button data-r="player">👤 Player</button><button data-r="live">🎯 Live</button></div>')
rep('      <select id="list" aria-label="Clip list"', '      <select id="plr" aria-label="Player" style="display:none"></select>\n      <select id="list" aria-label="Clip list"')
rep("$('list').style.display = r === 'lists' ? '' : 'none';", "$('list').style.display = r === 'lists' ? '' : 'none'; $('plr').style.display = r === 'player' ? '' : 'none';")
rep("  else await loadTeam(whose());\n  renderList();", "  else await loadTeam(whose());\n  if (r === 'player') { noFilt(); fillPlayers(); if (PLR.key && PLR.key[0] !== MODE) setMode(PLR.key[0]); }\n  renderList();")
rep("  const t = whose(), GS = TCACHE[t]; if (!GS) return null;", "  if (ROOM === 'player') { if (!PLR.key || !TCACHE[$('team').value]) return null; if (PLR.key[0] !== MODE) { const o = [...$('plr').options].find((x) => x.value[0] === MODE); if (o) { $('plr').value = PLR.key = o.value; PLR.role = 'all'; } } const X = plrPlays(), r = ROLES.find((x) => x[0] === PLR.role); return r ? X.filter(([P]) => r[2](P, PLR.key.slice(2), PLR.key[0])) : X; }\n  const t = whose(), GS = TCACHE[t]; if (!GS) return null;")
rep("  LIST = SRC.filter(([P]) => ROOM === 'live'", "  if (PICK && PICK.ctx !== pickCtx()) PICK = null;\n  LIST = SRC.filter(([P, r]) => PICK && !PICK.refs.has(r) ? false : ROOM === 'live'")
rep("${LIST.length} play${LIST.length === 1 ? '' : 's'}</div>` + html;", "${LIST.length} play${LIST.length === 1 ? '' : 's'}${PICK ? ` · ${esc(PICK.label)} <button class=\"btn\" data-unpick style=\"margin-left:6px;padding:4px 8px\">✕ Clear</button>` : ''}</div>` + html;")
rep("  const R = $('report'); if (ROOM === 'game'", "  if (ROOM === 'player') { $('report').innerHTML = plrHtml(); return; }\n  const R = $('report'); if (ROOM === 'game'")
rep("Tap any play to watch every one of them.</div>${tendRows(SRC)}`", "Tap any play to watch every one of them.</div>${tellsHtml(SRC)}${tendRows(SRC)}`")
rep("""`<button class="btn" id="tendb">🧠 Tendency test (10)</button>`""", """`<button class="btn" data-mu="1" style="border-color:var(--gold);color:var(--gold)">🆚 Matchup sheet</button><button class="btn" id="tendb">🧠 Tendency test (10)</button>`""")
# who's coming
rep("(TEST.on || (QUIZ.on && MODE === 'D')) && !QUIZ.revealed", "(TEST.on || ((QUIZ.on || WHO.on) && MODE === 'D')) && !QUIZ.revealed")
rep("QUIZ.active = false; $('quiz').style.display = 'none';\n", "QUIZ.active = false; WHO.act = false; WHO.done = false; $('quiz').style.display = 'none';\n")
rep("    else if (QUIZ.on && !QUIZ.pos && MODE === 'D'", "    else if (WHO.on && !TEST.on && MODE === 'D' && ST.isPass && (ST.P.ru || []).length && !WHO.done && T >= SNAP - 0.05) { T = SNAP - 0.05; startWho(); }\n    else if (QUIZ.on && !QUIZ.pos && MODE === 'D'")
rep("🧠 ${TEST.on ? 'Tendency test' : 'Read the D'}</h3>", "🧠 ${TEST.on ? 'Tendency test' : WHO.on ? 'Who’s coming?' : 'Read the D'}</h3>")
rep("""<div class="desc"${TEST.on ? ' hidden' : ''}>The play freezes""", """<div class="desc"${WHO.on ? '' : ' hidden'}>The play freezes just before the snap. Tap every defender you think will rush, then lock it in.</div><div class="desc"${TEST.on || WHO.on ? ' hidden' : ''}>The play freezes""")
rep("  if (QUIZ.active && QUIZ.cands.includes(q)) {", "  if (WHO.act && q.side === 'D') { const on = WHO.sel.has(q.num); ctx.strokeStyle = on ? '#ff5468' : 'rgba(255,207,74,.55)'; ctx.lineWidth = on ? 3.5 : 1.3; ctx.beginPath(); ctx.arc(base[0], (base[1] + top[1]) / 2, Math.max(12, hgt * 0.62), 0, Math.PI * 2); ctx.stroke(); }\n  if (QUIZ.active && QUIZ.cands.includes(q)) {")
rep("QUIZ.active, QUIZ.on, QUIZ.done, ORBIT.yaw", "QUIZ.active, QUIZ.on, QUIZ.done, WHO.act, WHO.sel.size, INK.on, ORBIT.yaw")
# drawing
rep("  drawRush(ST, T); rushCap(ST, T);\n", "  drawRush(ST, T); rushCap(ST, T); drawInk();\n")
i = s.index('<button class="btn" id="quizb"'); j = s.index("\n", i) + 1
s = s[:j] + '      <button class="btn" id="whob" title="The play freezes before the snap: tap every defender you think will rush">👀 Who’s coming?</button>\n      <button class="btn" id="inkb" title="Draw on the field. Your drawing is kept with the play.">✏️ Draw</button>\n' + s[j:]
rep('      <div class="rcap" id="rcap"></div>', '      <div class="inkbar" id="inkbar"></div>\n      <div class="rcap" id="rcap"></div>')
rep("\nwindow.FILM = {", "\n" + pro + "\nwindow.FILM = { PLR, WHO, INK, findTells, tellsFor, passCon, callO, openSheet, get PICK() { return PICK; }, groundAt,")
rep("\n.rcap { position:absolute;", """
.inkbar { position:absolute; left:50%; transform:translateX(-50%); top:64px; display:none; gap:4px; align-items:center; background:rgba(6,11,24,.92); border:1px solid var(--line); border-radius:12px; padding:5px; z-index:3; max-width:96%; } .inkbar button { min-width:36px; height:36px; border:0; border-radius:8px; background:transparent; color:#e8edf8; font:600 13px/1 Inter, sans-serif; cursor:pointer; padding:0 8px; } .inkbar button.on { background:rgba(62,224,255,.22); } .inkbar .dot { min-width:26px; width:26px; height:26px; padding:0; border-radius:50%; background:var(--c); border:2px solid transparent; } .inkbar .dot.on { border-color:#3ee0ff; background:var(--c); }
.tl { border:1px solid rgba(255,207,74,.35); border-radius:9px; margin:6px 0; padding:7px 8px; background:rgba(255,207,74,.05); } .tl summary { cursor:pointer; font:600 12.5px/1.2 Oswald, sans-serif; letter-spacing:.06em; text-transform:uppercase; color:#ffd76a; } .tl .tb { border-top:1px dotted rgba(130,160,230,.2); border-radius:0; } .tl .tb strong { color:#7ff0b4; }
#msheet { position:fixed; inset:0; z-index:50; overflow:auto; background:#070b16; color:#dfe6f5; font:400 14px/1.45 Inter, sans-serif; } .ms { max-width:980px; margin:0 auto; padding:18px; } .mst { display:flex; justify-content:space-between; gap:10px; align-items:center; flex-wrap:wrap; } .ms .btn { cursor:pointer; padding:10px 13px; } .ms h1 { font:700 26px/1.1 Oswald, sans-serif; margin:0; color:#fff; } .ms h2 { font:600 19px/1.2 Oswald, sans-serif; color:#ffd76a; margin:22px 0 4px; } .ms h3 { font:600 14px/1.2 Oswald, sans-serif; letter-spacing:.04em; color:#9fe9ff; margin:14px 0 4px; } .ms table { width:100%; border-collapse:collapse; } .ms td, .ms th { text-align:left; padding:5px 7px; border-bottom:1px solid rgba(130,160,230,.18); font-size:13px; } .ms th { color:#93a0bd; font-weight:600; font-size:12px; } .ms .two { display:grid; grid-template-columns:1fr 1fr; gap:18px; } .ms ul { margin:4px 0; padding-left:18px; } .ms li { margin:3px 0; }
@media (max-width: 820px) { .ms { padding:12px; } .ms .two { grid-template-columns:1fr; gap:0; } .ms td, .ms th { padding:5px 4px; font-size:12px; } .inkbar { top:auto; bottom:44px; } }
@media print { body.sheeton > *:not(#msheet) { display:none !important; } html, body.sheeton { height:auto !important; overflow:visible !important; background:#fff !important; } #msheet { position:static; background:#fff; color:#111; font-size:10.5pt; } .ms { max-width:none; padding:0; } .ms h1, .ms h2, .ms h3 { color:#111; } .ms th { color:#444; } .ms .btn { display:none; } .ms td, .ms th { border-color:#bbb; font-size:9pt; padding:3px 5px; } .ms .pos, .ms .neg { color:#111; } .ms section { break-inside:auto; } .ms tr, .ms li { break-inside:avoid; } .ms h2, .ms h3 { break-after:avoid; } .ms .two { grid-template-columns:1fr 1fr; } }
.rcap { position:absolute;""")
open(p, 'w', encoding='utf-8').write(s); print('pro ok')
