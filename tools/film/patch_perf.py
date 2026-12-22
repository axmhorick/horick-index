# ⚡ Film Room stability (Dec 22): draw only when something changes, lighter phone rendering, bounded game memory, shorter
# lists, resume after a reload, and no scoreboard over quiz answers.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*PERF*/' in s: sys.exit('already')
def rep(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
rep("</style></head><body>", """/*PERF*/
.quiz[style*="block"] ~ .bug { display:none; }  /* never cover an answer */
.quiz { z-index:6; }
.moreb { display:block; margin:10px auto 16px; }
</style></head><body>""")
# canvas size: phones render at 1.5x, and an unchanged size never reallocates the canvas (iOS fires resize as its toolbar slides)
rep("function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width; H = r.height;", "const PHONE = Math.min(screen.width, innerWidth) <= 820;\nfunction resize() { const d = Math.min(PHONE ? 1.5 : 2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(); if (d === DPR && Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1 && W) return; DPR = d; W = r.width; H = r.height;")
rep("for (let i = 0; i < 2600; i++)", "for (let i = 0; i < (PHONE ? 1000 : 2600); i++)")
rep("const k = 0.12; follow[0]", "const k = PHONE ? 0.22 : 0.12; follow[0]")
# the loop: skip drawing when nothing changed, the tab is hidden or the field is scrolled off screen; 30 fps on phones
rep("  LAST = ts; draw(); requestAnimationFrame(loop);\n}", """  LAST = ts; requestAnimationFrame(loop);
  if (document.hidden || !ONSCREEN) return;
  const key = [CUR, T, CAM, LABELS, SHOW_TRAILS, SHOW_SHELL, POSF, QUIZ.active, QUIZ.on, QUIZ.done, ORBIT.yaw, ORBIT.pitch, ORBIT.dist, W, H, NOSPOIL].join();
  if (key !== DKEY || ST !== DST) { DKEY = key; DST = ST; NEED = 40; }
  if (NEED <= 0 || (PHONE && ts - DREW < 30)) return;
  NEED--; DREW = ts; DRAWS++; draw();
}
let NEED = 40, DKEY = '', DST = null, DREW = 0, DRAWS = 0, ONSCREEN = true;   // NEED: frames left to let the camera settle
if (window.IntersectionObserver) new IntersectionObserver((e) => { ONSCREEN = e[e.length - 1].isIntersecting; NEED = 40; }).observe(document.getElementById('stage'));
document.addEventListener('visibilitychange', () => { NEED = 40; LAST = 0; });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { NEED = 40; });""")
# memory: keep the last two teams' games (and what's on screen), let the rest go
rep("return (TCACHE[t] = out); }", """TCACHE[t] = out; const ks = Object.keys(TCACHE).filter((k) => k !== t); while (ks.length > 1) delete TCACHE[ks.shift()]; prune(); return out; }
function prune() { const keep = new Set(Object.values(TCACHE).flat().map((g) => g.id)); if (GAME) keep.add(GAME.id); if (ROOM === 'lists') return; for (const k of Object.keys(CACHE)) if (!keep.has(k) && !keep.has(+k)) delete CACHE[k]; }""")
rep("  GAME = await loadGame(id); renderList();", "  GAME = await loadGame(id); if (Object.keys(CACHE).length > 30) prune(); renderList();")
# long reels: 150 rows at a time (the reel itself still plays every snap)
rep("  let html = '', head = null;\n  for (const [P, r, G] of LIST) {", "  let html = '', head = null; if (LKEY !== ROOM + $('team').value + LIST.length) { LKEY = ROOM + $('team').value + LIST.length; ROWS = 150; }\n  for (const [P, r, G] of LIST.slice(0, ROWS)) {")
rep("  if (ROOM !== 'game') html = `<div class=\"dh\" style=\"position:static\">", "  if (LIST.length > ROWS) html += `<button class=\"btn moreb\" type=\"button\">Show more (${LIST.length - ROWS} left)</button>`;\n  if (ROOM !== 'game') html = `<div class=\"dh\" style=\"position:static\">")
rep("function renderList() {", "let ROWS = 150, LKEY = '';\nfunction renderList() {")
rep("$('plays').onclick = (e) => {", "$('plays').onclick = (e) => { if (e.target.closest('.moreb')) { ROWS += 150; renderList(); return; }")
# pick up where you left off if the browser reloads the page anyway
rep("  renderList(); if (LIST[0] && !LIST.some(([, x]) => x === CUR)) selectPlay(LIST[0][1], false);\n}", """  renderList(); if (LIST[0] && !LIST.some(([, x]) => x === CUR)) selectPlay(LIST[0][1], false);
  place();
}
function place() { try { sessionStorage.setItem('filmPlace', JSON.stringify({ h: location.hash, room: ROOM, team: $('team').value, mode: MODE, opp: $('opp').value, at: Date.now(), test: TEST.on ? { items: TEST.items, i: TEST.i, s: TEST.s } : null })); } catch (e) {} }
async function resume() {
  let L = null; try { L = JSON.parse(sessionStorage.getItem('filmPlace')); } catch (e) {}
  if (!L || L.h !== RHASH || L.room === 'game' || Date.now() - L.at > 3 * 36e5) return;
  if (L.mode !== MODE) { const b = $('mode').querySelector(`[data-m="${L.mode}"]`); if (b) b.click(); }
  $('team').value = L.team; fillGames(L.team); if (L.room === 'scout') { fillOpp(); $('opp').value = L.opp; }
  await enterRoom(L.room);
  if (L.test && L.test.i < L.test.items.length) { Object.assign(TEST, { on: true, asked: false }, L.test); selectPlay(TEST.items[TEST.i], true); alertQ(`Picking your test back up at play ${TEST.i + 1}.`); place(); }
}""")
rep("  if (r === 'game') { $('report').innerHTML = ''; return openGame($('game').value); }", "  if (r === 'game') { $('report').innerHTML = ''; await openGame($('game').value); place(); return; }")
rep("setCamMode('all22'); selectPlay(TEST.items[0], true);", "setCamMode('all22'); selectPlay(TEST.items[0], true); place();")
rep("  selectPlay(TEST.items[TEST.i], true);\n}\n// ---------- position focus", "  selectPlay(TEST.items[TEST.i], true); place();\n}\n// ---------- position focus")
rep("    TEST.on = false; const t = whose()", "    TEST.on = false; place(); const t = whose()")
rep("(function boot() {", "const RHASH = location.hash;\n(function boot() {")
rep("openGame($('game').value, p != null && g ? +p : null);\n})();", "openGame($('game').value, p != null && g ? +p : null).then(() => resume());\n})();")
rep("window.FILM = { showBanner,", "window.FILM = { get draws() { return DRAWS; }, get games() { return Object.keys(CACHE).length; }, showBanner,")
open(p, 'w', encoding='utf-8').write(s); print('perf ok')
