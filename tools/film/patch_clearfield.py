# Nothing sits on the field (Dec 22): situation above it, score bug / result / rush notes / quizzes below it. Clear a drawing from the toolbar, with undo; clear every drawing from the draw bar.
import sys, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'class="cvw"' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
i = s.index('      <canvas id="cv"></canvas>\n'); j = s.index('      <div class="rban" id="rban"></div>\n', i) + len('      <div class="rban" id="rban"></div>\n')
s = s[:i] + """      <div class="hud">
        <div class="sit" id="sit"><b>Loading…</b></div>
        <div class="cams" id="cams"></div>
      </div>
      <div class="inkbar" id="inkbar"></div>
      <div class="cvw" id="cvw"><canvas id="cv"></canvas></div>
      <div class="quiz" id="quiz"></div>
      <div class="foot"><div class="frow"><div class="bug" id="bug"></div><div class="rban" id="rban"></div></div><div class="rcap" id="rcap"></div></div>
""" + s[j:]
rep(".stage { position:relative; flex:1; min-height:0; }", ".stage { position:relative; flex:1; min-height:0; display:flex; flex-direction:column; background:#070b16; }\n.cvw { position:relative; flex:1; min-height:0; overflow:hidden; }")
rep(".hud { position:absolute; left:12px; top:10px; right:12px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px; pointer-events:none; }", ".hud { flex:none; height:52px; padding:7px 12px; box-sizing:border-box; display:flex; justify-content:space-between; align-items:center; gap:10px; overflow:hidden; border-bottom:1px solid var(--line); }")
rep(".sit { background:rgba(5,8,16,.72); border:1px solid var(--line); border-radius:12px; padding:8px 11px; backdrop-filter:blur(6px); max-width:min(620px, 70%); }", ".sit { min-width:0; } .sit b, .sit .k { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }")
rep("pointer-events:auto; align-self:flex-start; flex-wrap:wrap; justify-content:flex-end; }", "flex:none; }")
rep(".quiz { position:absolute; left:50%; bottom:10px; transform:translateX(-50%); background:rgba(5,8,16,.86); border:1px solid var(--gold); color:#fff; border-radius:12px; padding:9px 13px; font-weight:600; display:none; text-align:center; max-width:90%; }", ".quiz { flex:none; margin:6px 12px; min-height:88px; box-sizing:border-box; background:#0b1222; border:1px solid var(--gold); color:#fff; border-radius:12px; padding:9px 13px; font-weight:600; display:none; text-align:center; }")
rep(".inkbar { position:absolute; left:50%; transform:translateX(-50%); top:64px; display:none; gap:4px; align-items:center; background:rgba(6,11,24,.92); border:1px solid var(--line); border-radius:12px; padding:5px; z-index:3; max-width:96%; }", ".inkbar { flex:none; display:none; gap:4px; align-items:center; justify-content:center; flex-wrap:wrap; padding:5px 8px; border-bottom:1px solid var(--line); }")
rep(" .inkbar { top:auto; bottom:44px; } }", " .inkbar button { min-width:33px; padding:0 6px; } }")
i = s.index("\n.rcap { position:absolute;"); j = s.index("\n", s.index("\n", i + 1) + 1); s = s[:i] + """
.foot { flex:none; height:84px; box-sizing:border-box; padding:7px 12px; display:flex; flex-direction:column; gap:6px; overflow:hidden; border-top:1px solid var(--line); } .frow { display:flex; align-items:center; gap:10px; height:30px; }
.rcap { display:flex; flex-wrap:wrap; gap:4px 6px; overflow:hidden; } .rcap span { background:rgba(130,160,230,.1); color:#eef2ff; font:600 12px/1.25 Inter, sans-serif; padding:4px 8px; border-radius:6px; border-left:4px solid var(--c); }""" + s[j:]
rep(".bug { position:absolute; left:12px; bottom:12px; display:flex;", ".bug { flex:none; display:flex;")
i = s.index(".rban { position:absolute;"); j = s.index("\n.rban small", i); s = s[:i] + ".rban { opacity:0; transform:translateX(-8px); transition:opacity .2s, transform .2s; min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; padding:6px 12px; border-radius:8px; font:700 17px/1 Oswald, sans-serif; letter-spacing:.05em; color:#fff; }\n.rban.on { transform:none; opacity:1; }" + s[j:]
rep(".rban small { display:block; font:600 13px/1.3 Inter, sans-serif; letter-spacing:0; margin-top:4px; opacity:.9; text-align:center; }", ".rban small { font:600 12px/1 Inter, sans-serif; letter-spacing:0; margin-left:9px; opacity:.92; }")
rep("  .bug { left:6px; bottom:6px; font-size:11px; }", "  .bug { font-size:11px; }")
rep("  .stage { flex:none; height:50vh; min-height:300px; }", "  .stage { flex:none; height:62vh; min-height:430px; } .foot { height:88px; padding:6px 8px; } .rcap span { font-size:10.5px; padding:3px 6px; } .rban { font-size:13px; padding:6px 8px; } .rban small { font-size:10.5px; margin-left:6px; }")
rep("  .hud { left:6px; right:6px; top:6px; }", "  .hud { height:56px; padding:5px 8px; gap:6px; }")
rep("  .sit { max-width:66%; padding:5px 8px; border-radius:9px; }\n", "")
rep(".cams { flex-direction:column; gap:3px; }", ".cams { gap:3px; }")
rep("  .quiz { bottom:6px; padding:6px 8px; width:96%; max-width:96%; }", "  .quiz { padding:6px 8px; margin:5px 6px; }")
s = re.sub(r'\n?\.quiz\[style\*="block"\] ~ \.bug \{ display:none; \}[^\n]*', '\n.quiz[style*="block"] ~ .foot { display:none; }', s); s = s.replace(' .quiz[style*="block"] ~ .rcap { display:none; }', '')
rep("window.addEventListener('resize', () => { resize(); draw(); });", "window.addEventListener('resize', () => { resize(); draw(); });\nif (window.ResizeObserver) new ResizeObserver(() => { resize(); NEED = 40; if (ST) draw(); }).observe(document.getElementById('cvw'));   // the field takes whatever room the panels leave")
rep("z.classList.add('on'); clearTimeout(BANT); BANT = setTimeout(() => z.classList.remove('on'), 2400);", "z.classList.add('on'); clearTimeout(BANT);")   # it's off the field now, so it can stay until the next play
# clearing drawings
rep('title="Draw on the field. Your drawing is kept with the play.">✏️ Draw</button>\n', 'title="Draw on the field. Your drawing is kept with the play.">✏️ Draw</button>\n      <button class="btn" id="inkx" style="display:none" title="Remove the drawing from this play">🧽 Clear drawing</button>\n')
rep("LS.set('filmInk', A); INK.c = null; inkBar(); NEED = 40; }", "LS.set('filmInk', A); INK.c = null; inkBar(); inkBtn(); NEED = 40; }\nlet INKU = null; // the last thing cleared, for undo\nfunction inkBtn() { const b = $('inkx'); if (!b) return; const has = CUR != null && inkOf(CUR).length, un = INKU && (INKU.all || INKU.r === CUR) && !has; b.style.display = has || un ? '' : 'none'; b.textContent = has ? '🧽 Clear drawing' : '↶ Undo clear'; }\nfunction inkClear() { const L = inkOf(CUR); if (!L.length) return; INKU = { r: CUR, L }; inkSet(CUR, []); }\nfunction inkClearAll() { const A = inkAll(); if (!Object.keys(A).length) return; INKU = { all: A }; LS.set('filmInk', {}); INK.c = null; inkBar(); inkBtn(); NEED = 40; }")
rep("else if (k === 'clear') return inkSet(CUR, []);", "else if (k === 'clear') return inkClear(); else if (k === 'all') { if (b.dataset.sure) return inkClearAll(); b.dataset.sure = 1; b.textContent = 'Sure? Clear every play'; b.style.color = '#ff8a94'; return; }")
rep('<button data-ik="undo" title="Undo">↶</button><button data-ik="clear" title="Clear this play">Clear</button>', '<button data-ik="undo" title="Undo the last mark">↶</button><button data-ik="clear">Clear play</button>${Object.keys(inkAll()).length > (inkOf(CUR).length ? 1 : 0) ? \'<button data-ik="all">Clear all</button>\' : \'\'}')
rep("$('inkbar').addEventListener('click',", "$('inkx').onclick = () => { if (inkOf(CUR).length) inkClear(); else if (INKU) { if (INKU.all) { LS.set('filmInk', INKU.all); INK.c = null; inkBar(); NEED = 40; } else inkSet(INKU.r, INKU.L); INKU = null; inkBtn(); } };\n$('inkbar').addEventListener('click',")
rep("function afterSelect() {\n", "function afterSelect() {\n  inkBtn(); if (INK.on) inkBar();\n")
open(p, 'w', encoding='utf-8').write(s); print('clear field ok')
s = open(p, encoding='utf-8').read()
i = s.index("  { const c = [fx + dn - cam.pos[0], -cam.pos[1], 0]"); j = s.index("\n", i)
s = s[:i] + """  { // tilt and lens: both sidelines fit at the nearest grass that matters, that grass sits near the bottom, and the far end zone fits at the top whenever there's room
    const X = cam.pos[0], h = cam.pos[1], sg = df ? -1 : 1, near = Math.atan2(h, Math.abs(fx + dn - X)), far = Math.atan2(h, Math.abs((df ? 0 : 120) - X)), base = Math.atan2(h, Math.abs(cam.pos[0] + cam.f[0] / -cam.f[1] * h - X)); let a = base, F = 1;
    for (let k = 0; k < 5; k++) { F = Math.min(W * 0.485 / 26.67 * Math.hypot(h, fx + dn - X) * Math.cos(near - a), H * 2.4); const v = Math.atan(0.43 * H / F), lo = near - v, hi = far + v; a = hi > lo ? (lo + hi) / 2 : lo; }
    a = lerp(a, base, z); setCam(cam.pos, [X + sg * h / Math.tan(a), 0, cam.pos[2] + (ly - cam.pos[2])]); cam.focal = F * ZM; }""" + s[j:]
rep("  .hud { height:56px; padding:5px 8px; gap:6px; }", "  .hud { height:66px; padding:4px 8px; gap:8px; } .sit b { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; } .cams button { padding:7px 8px !important; }")
rep(".cams { gap:3px; }", ".cams { flex-direction:column; gap:4px; }")
open(p, 'w', encoding='utf-8').write(s); print('framing ok')
