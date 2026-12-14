# Game-day conditions (weather, kickoff time, crowd) + broadcast polish (refs, flags, chain gang, end-zone camera).
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*FX*/' in s: print('fx already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'fx.js'), encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:60], s.count(old))
    s = s.replace(old, new)
F = "typeof NNIFX !== 'undefined'"
rep("const n = Math.floor(W * H / (14 * dpr * dpr));", f"const n = Math.floor(W * H / (14 * dpr * dpr) * ({F} ? NNIFX.density(g) : 1));")
rep("gr.addColorStop(0, '#0a0f1a'); gr.addColorStop(1, '#1b2232');", f"const sb = {F} ? NNIFX.standsBg(g) : ['#0a0f1a', '#1b2232']; gr.addColorStop(0, sb[0]); gr.addColorStop(1, sb[1]);")
rep("ctx.drawImage(st.crowd, -off, 0); ctx.drawImage(st.crowd, W - off, 0);", f"const cyo = {F} ? NNIFX.crowdY(g, S, t, dpr) : 0; ctx.drawImage(st.crowd, -off, cyo); ctx.drawImage(st.crowd, W - off, cyo);")
rep("const yS = P(cam, 57.3)[1];", "const yS = st.ez ? H * 0.16 : P(cam, 57.3)[1];")
rep("    const SC = (Y) => 1 - 0.24 * (Y / 53.3);", "    let lastS = 1;\n    const SC = (Y) => (st.ez ? lastS : 1 - 0.24 * (Y / 53.3));")
rep("    const P = (X, Y) => [W / 2 + (X - cam) * ppy * SC(Y), PY(Y)];",
    "    const EZ = () => { const Fz = 15, hz = H * 0.16, cx = cam - S.dir * 10; // 🎥 end-zone camera: behind the offense, looking downfield\n      return (X, Y) => { const d = Math.max(-Fz * 0.6, (X - cx) * S.dir), k = Fz / (d + Fz); lastS = Math.min(2.4, k * 1.7); return [W / 2 - (Y - 26.65) * S.dir * (W / 36) * k * 1.7, hz + (bot - hz) * k * 1.12]; }; };\n    const P = st.ez ? EZ() : (X, Y) => [W / 2 + (X - cam) * ppy * SC(Y), PY(Y)];")
rep("    for (const [x0, side] of [[5, leftTeam], [115, rightTeam]]) {\n", "    for (const [x0, side] of [[5, leftTeam], [115, rightTeam]]) { if (st.ez) break;\n")
rep(".sort((a, b) => b.w[1] - a.w[1]);", ".sort((a, b) => (st.ez ? (b.w[0] - a.w[0]) * S.dir : b.w[1] - a.w[1]));")
rep("    bug(ctx, g, S, W, H, dpr, t);", f"    if ({F}) try {{ const be = ballAt(S, 1); NNIFX.after({{ ctx, g, S, t, st, P, SC, W, H, dpr, ppy, endW: S.toW(be[0], be[1]) }}); }} catch (err) {{ console.error(err); }}\n    bug(ctx, g, S, W, H, dpr, t);")
rep('<button class="btn" data-bc="slow">🐢 Slow-mo</button>', '<button class="btn" data-bc="slow">🐢 Slow-mo</button><button class="btn" data-bc="ez">🎥 End zone</button>')
rep("if (k === 'play') run(false); else if (k === 'slow') run(true);", "if (k === 'play') run(false); else if (k === 'slow') run(true); else if (k === 'ez') { st.ez = !st.ez; st.crowd = null; b.textContent = st.ez ? '📺 Sideline' : '🎥 End zone'; run(true); }")
rep('<p class="hint" id="proj"></p>', '''<label>🌦️ Conditions</label><div class="row fx-sel"><select id="fxWx" aria-label="Weather"><option value="auto">🎲 Weather: auto</option><option value="clear">☀️ Clear</option><option value="rain">🌧️ Rain</option><option value="snow">🌨️ Snow</option><option value="wind">💨 Wind</option></select><select id="fxTime" aria-label="Kickoff time"><option value="auto">🎲 Kickoff: auto</option><option value="day">🌤️ Day</option><option value="night">🌙 Night</option></select></div>
    <p class="hint" id="proj"></p>''')
rep('/*/THEME*/', '''/*/THEME*/
#fxCond{font-size:12.5px;color:var(--muted);margin:4px 0 6px;line-height:1.4}#fxCond .fx-eff{display:block;font-size:11.5px;opacity:.85}
.fx-sel{display:flex;gap:8px;margin-bottom:8px}.fx-sel select{flex:1;min-width:0}
.bc-ctl{flex-wrap:wrap}''')
gd = s.index('/*GD*/'); end = s.index('</script>', gd) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('fx patched', p)
