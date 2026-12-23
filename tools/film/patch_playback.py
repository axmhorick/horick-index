# ▶ Playback controls (Dec 22): what happens when a clip ends (stop, loop, next clip), replay from the snap, small steps back and forward
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'id="atend"' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep('<option value="1.6">1.6×</option></select>\n', '<option value="1.6">1.6×</option></select>\n      <select id="atend" aria-label="When the clip ends" title="When the clip ends"><option value="stop">⏹ Stop at end</option><option value="loop">🔁 Loop clip</option><option value="next">⏭ Next clip</option></select>\n')
rep('      <button class="btn" id="next" title="Next play (→)">⏭</button>\n', '      <button class="btn" id="next" title="Next play (→)">⏭</button>\n      <span class="steps"><button class="btn" id="snapb" title="Replay from the snap (R)">↺ Snap</button><button class="btn" id="stepb" title="Step back a tenth of a second (,)" aria-label="Step back">‹</button><button class="btn" id="stepf" title="Step forward a tenth of a second (.)" aria-label="Step forward">›</button></span>\n')
rep("else if (AUTO) setTimeout(() => nextPlay(1), 900); }", "else clipEnd(); }")
rep("let AUTO = false;", """let AUTO = false, ENDM = 'stop', ENDT = 0;   // ENDM: what a clip does when it finishes
function setEnd(m, keep) { ENDM = m; AUTO = m === 'next'; document.getElementById('atend').value = m; if (keep) { try { localStorage.setItem('filmEnd', m); } catch (e) {} } }
function fromSnap() { if (!ST) return; T = Math.max(0, SNAP - 0.9); PLAYING = true; setPlayBtn(); }
function clipEnd() { // a loop starts just before the snap, so you don't sit through the motion again
  if (ENDM === 'stop' || TEST.on) return; const r = CUR, q = document.getElementById('quiz'); clearTimeout(ENDT); ENDT = setTimeout(() => { if (CUR !== r || PLAYING || T < ST.T) return; if (WHO.act || QUIZ.active || ((QUIZ.on || WHO.on) && q.style.display === 'block')) return; if (ENDM === 'loop') fromSnap(); else if (ENDM === 'next') { nextPlay(1); if (CUR === r) alertQ('That’s the last clip in this list.'); } }, ENDM === 'loop' ? 700 : 1100);
}""")
rep("selectPlay(n[1], true); else AUTO = false; }", "selectPlay(n[1], true); }")
rep("$('autob').onclick = () => { AUTO = true;", "$('autob').onclick = () => { setEnd('next');")
rep("renderList(); AUTO = true; selectPlay(LIST[0][1], true);", "renderList(); setEnd('next'); selectPlay(LIST[0][1], true);")
rep("$('prev').onclick = () => nextPlay(-1);", """$('atend').onchange = (e) => { setEnd(e.target.value, true); if (ENDM !== 'stop' && ST && T >= ST.T && !PLAYING) clipEnd(); }; { let m = 'stop'; try { m = localStorage.getItem('filmEnd') || 'stop'; } catch (e) {} setEnd(m); }
$('snapb').onclick = fromSnap; const stepBy = (d) => { if (!ST) return; PLAYING = false; setPlayBtn(); T = clamp(T + d, 0, ST.T); NEED = 40; }; $('stepb').onclick = () => stepBy(-0.1); $('stepf').onclick = () => stepBy(0.1);
$('prev').onclick = () => nextPlay(-1);""")
rep("else if (e.key === 'ArrowLeft') nextPlay(-1); });", "else if (e.key === 'ArrowLeft') nextPlay(-1); else if (e.key === ',') stepBy(-0.1); else if (e.key === '.') stepBy(0.1); else if (e.key === 'r' || e.key === 'R') fromSnap(); else if (e.key === 'l' || e.key === 'L') setEnd(ENDM === 'loop' ? 'stop' : 'loop', true); });")
rep("\n.tl { border:", "\n.steps { display:flex; gap:5px; } #stepb, #stepf { min-width:36px; font-size:17px; line-height:1; } #atend { max-width:150px; }\n@media (min-width: 821px) { .info { height:152px; max-height:152px; box-sizing:border-box; align-content:start; } }   /* fixed, so the field never changes size mid-play */\n@media (max-width: 820px) { .bar .tm { display:none; } .bar > .btn { min-width:38px; } .steps { order:9; } #speed { width:64px; } #atend { flex:1; min-width:104px; max-width:none; } .foot { height:112px; } .stage { height:64vh; min-height:450px; } .frow { height:27px; } .rban small { display:none; } .rban { font-size:11.5px !important; letter-spacing:0; padding:6px 7px !important; } #scrub { flex:1 1 120px !important; } }\n.tl { border:")
rep("window.FILM = { get TON()", "window.FILM = { get ENDM() { return ENDM; }, get PLAYING() { return PLAYING; }, get TON()")
open(p, 'w', encoding='utf-8').write(s); print('playback ok')
