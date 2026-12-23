# 🎥 One camera, two sides (Dec 22): the high film view from behind the offense or behind the defense. Pinch or scroll zooms in on the ball.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if "'def', '🛡" in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("let CAM = 'broadcast'; const ORBIT = { yaw: 1.85, pitch: 0.42, dist: 40 };", "let CAM = 'off', ZM = 1; // the film view, from behind the offense ('off') or behind the defense ('def')")
i = s.index("  if (CAM === 'broadcast') { const fx"); j = s.index("  else { const c = [follow[0] + 6, 0, follow[1]];", i); j = s.index("\n", j) + 1
s = s[:i] + """  const df = CAM === 'def', fx = df ? clamp(Math.max(st.los, follow[0]), 10, 112) : clamp(Math.max(st.los, follow[0] - 6), 0, 110), z = clamp((ZM - 1) / 1.6, 0, 1), [mid, fit] = frameOf(st), ly = lerp(mid, follow[1], z);   // zooming in slides the picture onto the ball
  if (df) setCam([fx + 40, 28, lerp(26.67, ly, 0.7)], [lerp(fx + 1, follow[0] + 2, z), 0, ly]); else setCam([fx - 33, 27, lerp(26.67, ly, 0.7)], [lerp(fx + 7, follow[0] + 3, z), 0, ly]);
  cam.focal = (PHONE ? Math.min(W * (df ? 0.88 : 0.93), H * 1.5) : Math.min(W * 0.78, H * 1.5) * (df ? 1.08 : 1)) * fit * ZM;
""" + s[j:]
rep("    if (CAM === 'safety' && i === st.deepIdx) continue;\n", "")
i = s.index("    if (CAM === 'qb' && q === st.qb && "); j = s.index("\n", i) + 1; s = s[:i] + s[j:]
rep("ORBIT.yaw, ORBIT.pitch, ORBIT.dist, W, H", "ZM, W, H")
rep(" if (CAM === 'safety' || CAM === 'qb') setCamMode('all22');", "")
rep("setCamMode(m === 'D' ? 'safety' : 'broadcast');", "setCamMode(m === 'D' ? 'def' : 'off');")
rep("setCamMode('safety'); }", "setCamMode('def'); }")
i = s.index("const CAMS = ["); j = s.index("\n", i); s = s[:i] + "const CAMS = [['off', '⚔️ Offense view'], ['def', '🛡 Defense view']];" + s[j:]
rep("  if (CAM === 'qb' || CAM === 'safety') setCamMode('all22'); selectPlay(TEST", "  selectPlay(TEST")
i = s.index("const POSCAM = {"); j = s.index("\n", i); s = s[:i] + "const POSCAM = { QB: 'off', OL: 'off', WR: 'off', TE: 'off', RB: 'off', DL: 'def', LB: 'def', CB: 'def', S: 'def' };" + s[j:]
rep(" if (CAM === 'safety' || CAM === 'qb' || CAM === 'free') setCamMode('all22');", "")
rep(" if (CAM === 'qb' || CAM === 'safety') setCamMode('all22');", "")
rep("$('inkb').classList.toggle('on', INK.on); if (INK.on)", "$('inkb').classList.toggle('on', INK.on); cv.style.touchAction = INK.on ? 'none' : ''; if (INK.on)")
rep("if (drag.pinch) ORBIT.dist = clamp(ORBIT.dist * drag.pinch / d, 6, 120); drag.pinch = d; return; }", "if (drag.pinch) { ZM = clamp(ZM * d / drag.pinch, 1, 2.6); NEED = 40; } drag.pinch = d; return; }")
i = s.index("  const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; if (Math.abs(dx) + Math.abs(dy) < 1) return;"); j = s.index("});", i); s = s[:i] + s[j:]
i = s.index("cv.addEventListener('wheel'"); j = s.index("\n", i); s = s[:i] + "cv.addEventListener('wheel', (e) => { e.preventDefault(); ZM = clamp(ZM * (1 - e.deltaY * 0.0012), 1, 2.6); NEED = 40; }, { passive: false });\ncv.addEventListener('dblclick', () => { ZM = ZM > 1.05 ? 1 : 1.8; NEED = 40; });" + s[j:]
rep("display:block; touch-action:none; cursor:grab; }", "display:block; touch-action:pan-y; }")
rep(".cams button { padding:6px 7px; } .cams button span { display:none; }", ".cams button { padding:7px 8px; } .cams button span { font-size:11px; }")
# left and right in the caption match the side you're looking from; the written breakdown says whose right it is
rep("function rushText(P, N) {", "function rushText(P, N, live) {"); rep("(${b.lab}) ${b.side} ${GAPN[b.gap]}`", "(${b.lab}) ${live ? (CAM === 'def' ? (b.side === 'left' ? 'right' : 'left') : b.side) : 'offense’s ' + b.side} ${GAPN[b.gap]}`"); rep("rushText(st.P, jn).map", "rushText(st.P, jn, true).map")
rep("function updateCam(st, t, fr) {", '''function frameOf(st) { // frame the play: everyone at the snap plus where the ball goes, never wider than the field
  if (st.fr0) return st.fr0; const f0 = Math.min(st.frames.length - 1, Math.round(st.snap / DT)), fe = Math.min(st.frames.length - 1, Math.round(st.tEnd / DT)); let a = 99, b = -99; for (let i = 0; i < st.pl.length; i++) { const y = st.frames[f0][i * 2 + 1]; a = Math.min(a, y); b = Math.max(b, y); } for (let f = f0; f <= fe; f += 4) { const y = st.ballAt(f * DT, st.frames[f])[1]; a = Math.min(a, y); b = Math.max(b, y); }
  const w = Math.max(30, b - a + 7); return (st.fr0 = [lerp((a + b) / 2, 26.67, 0.15), clamp(53 / w, 1, 1.55)]);
}
function updateCam(st, t, fr) {''')
open(p, 'w', encoding='utf-8').write(s); print('cam ok')
