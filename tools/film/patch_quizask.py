# Quizzes only when asked (Dec 22): one tap quizzes one play; anything you pick yourself just plays. Skip on every question, "Quiz the next play" after each answer.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function quizOff(' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("function selectPlay(ref, autoplay) {\n", """let QKEEP = false; // true only while a quiz itself is choosing the play
function quizOff() { QUIZ.on = QUIZ.active = false; QUIZ.pos = ''; WHO.on = WHO.act = false; QUIZ.revealed = true; $('quizb').classList.remove('on'); $('whob').classList.remove('on'); if (TEST.on) { TEST.on = false; place(); } NEED = 40; }
function quizNext() { const who = WHO.on, k = LIST.findIndex(([, r]) => r === CUR), ok = ([P]) => (who ? P.rp === 'P' && (P.ru || []).length : MODE === 'O' && !QUIZ.pos ? P.rp === 'P' && P.tg : true), n = LIST.slice(k + 1).find(ok) || LIST.find(ok); if (!n) return; QKEEP = true; try { selectPlay(n[1], true); } finally { QKEEP = false; } }
function selectPlay(ref, autoplay) {
  if (!QKEEP && (QUIZ.on || WHO.on)) quizOff(); if (TEST.on && ref !== TEST.items[TEST.i]) quizOff();
""")
rep("$('whob').onclick = () => { WHO.on = !WHO.on;", "$('whob').onclick = () => { QKEEP = true; try { whoToggle(); } finally { QKEEP = false; } };\nfunction whoToggle() { WHO.on = !WHO.on;")
i = s.index("function whoToggle() {"); j = s.index("\n", i); L = s[i:j]; assert L.endswith("};"); s = s[:j - 2] + "}" + s[j:]
rep("Object.assign(TEST, { on: true, asked: false }, L.test); selectPlay(TEST.items[TEST.i], true); alertQ(`Picking your test back up at play ${TEST.i + 1}.`); place(); }",
    "const z = $('quiz'); z.style.display = 'block'; z.innerHTML = `<div class=\"r\">You left a tendency test at play ${L.test.i + 1} of ${L.test.items.length}.</div><div class=\"opts\"><button id=\"tresume\">Pick it back up</button></div>`; $('tresume').onclick = () => { z.style.display = 'none'; Object.assign(TEST, { on: true, asked: false }, L.test); selectPlay(TEST.items[TEST.i], true); place(); }; }")
rep("\nwindow.FILM = {", """
// every quiz panel gets a way out, and an answered one offers the next play instead of taking it
new MutationObserver(() => { const z = $('quiz'); if (!z.firstChild || z.querySelector('.qx')) return; const on = QUIZ.on || WHO.on || TEST.on, done = !TEST.on && (QUIZ.on || WHO.on) && !WHO.act && !QUIZ.active && (QUIZ.done || WHO.done) && !z.querySelector('.opts');
  const d = document.createElement('div'); d.className = 'qx'; d.innerHTML = (done ? '<button data-qx="next">Quiz the next play</button>' : '') + `<button data-qx="off">${done || !on ? 'Close' : TEST.on ? 'Stop the test' : 'Skip the quiz'}</button>`; z.append(d); }).observe($('quiz'), { childList: true });
$('quiz').addEventListener('click', (e) => { const b = e.target.closest('[data-qx]'); if (!b) return; e.stopPropagation(); if (b.dataset.qx === 'next') { quizNext(); return; } const mid = WHO.act || QUIZ.active || $('quiz').querySelector('.opts'); quizOff(); reveal(); $('quiz').style.display = 'none'; if (mid && ST && T < ST.T) { PLAYING = true; setPlayBtn(); } });
window.FILM = { get TON() { return TEST.on; },""")
rep("\n.tl { border:", "\n.qx { display:flex; gap:7px; justify-content:center; margin-top:8px; } .qx button { font:600 12px/1 Inter, sans-serif; padding:9px 12px; border-radius:8px; border:1px solid var(--line); background:transparent; color:#b6c1d9; cursor:pointer; } .qx button[data-qx=next] { border-color:var(--gold); color:var(--gold); }\n.tl { border:")
open(p, 'w', encoding='utf-8').write(s); print('quizask ok')
s = open(p, encoding='utf-8').read()
rep("$('quiz').addEventListener('click', (e) => { const b = e.target.closest('[data-qx]');", "$('quizb').addEventListener('click', () => { if (!QUIZ.on || !ST || TEST.on) return; const at = QUIZ.pos ? ST.qAt : MODE === 'D' ? SNAP - 0.1 : ST.tThrow; if (at != null && T >= at - 0.1) T = 0; if (MODE === 'O' && !QUIZ.pos && !(ST.isPass && ST.target)) { quizNext(); return; } PLAYING = true; setPlayBtn(); }); // asked: roll the play to its question (a run has no throw to guess, so take the next pass)\n$('quiz').addEventListener('click', (e) => { const b = e.target.closest('[data-qx]');")
open(p, 'w', encoding='utf-8').write(s); print('quizask 2 ok')
