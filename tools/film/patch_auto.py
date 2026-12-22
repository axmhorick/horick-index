# 🤖 Auto-sync (Dec 22): on a computer, reads the TV game clock from the shared tab while hopping through the video, and lines
# every charted snap up with it. Only times are kept. Needs clock/clockread.js + clock/w.b64 (tools/film/clock in the repo).
import os, re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
C = next(d for d in ['/home/claude/clock', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clock')] if os.path.exists(d + '/clockread.js'))
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'auto.js'), encoding='utf-8').read()
BODY = '/*AUTO*/\n' + re.sub(r"\nif \(typeof module.*\n?", '\n', open(C + '/clockread.js', encoding='utf-8').read()) + "CLOCKR.load('" + open(C + '/w.b64').read().strip() + "');\n" + A + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rec.js'), encoding='utf-8').read() + '/*/AUTO*/'
CSS = """/*AUTOCSS*/
body.autosync .side, body.autosync .stage, body.autosync .bar, body.autosync .info { display:none !important; } body.vidon .app { grid-template-rows:minmax(0,1fr); } body.autosync .app { grid-template-columns:minmax(0,1fr); } body.autosync .vid { border:0; }
body.autosync .vid .fr { height:min(74vh, 56.25vw); min-height:0; aspect-ratio:auto; width:min(100%, calc(74vh * 16 / 9)); margin:0 auto; }
.abox { position:relative; display:inline-block; max-width:100%; cursor:crosshair; touch-action:none; user-select:none; } .abox canvas { display:block; position:static; width:auto; height:auto; max-width:100%; max-height:86vh; border-radius:8px; } .abox i { position:absolute; border:2px solid #ffcf4a; background:rgba(255,207,74,.18); pointer-events:none; }
.apb { height:8px; border-radius:8px; background:rgba(130,160,230,.2); overflow:hidden; } .apb i { display:block; height:100%; background:#35d07f; }
#rstrip { display:none; height:26px; flex:none; background:#444; width:min(100%, calc(74vh * 16 / 9)); margin:0 auto; } body.scan #rstrip { display:flex; } #rstrip i { flex:1; background:#444; }
#rhelp { position:fixed; inset:0; z-index:9999; background:rgba(2,5,12,.78); display:grid; place-items:center; padding:14px; overflow:auto; } .rh { width:min(540px, 100%); max-height:calc(100dvh - 28px); overflow:auto; background:#0f1830; border:1px solid var(--line); border-radius:16px; padding:18px; color:#d5dcec; font:400 15px/1.45 Inter, sans-serif; display:grid; gap:14px; box-sizing:border-box; }
.rhh { display:flex; justify-content:space-between; align-items:center; gap:10px; } .rhh h3 { margin:0; font:600 21px/1.2 Oswald, sans-serif; color:#fff; } .rh .btn { min-width:44px; min-height:44px; cursor:pointer; } .rh ol { list-style:none; margin:0; padding:0; display:grid; gap:12px; } .rh li { display:flex; gap:12px; } .rh li i { flex:none; width:28px; height:28px; border-radius:50%; background:#ff9a3d; color:#1a0d00; font:700 15px/28px Inter, sans-serif; text-align:center; } .rh b { color:#fff; } .rh p { margin:2px 0 0; }
.rhn { background:rgba(130,160,230,.12); border-radius:10px; padding:10px 12px; font-size:14px; } .rh .snap { padding:14px; border:0; border-radius:11px; font:700 18px/1 Oswald, sans-serif; background:linear-gradient(180deg,#ff9a3d,#e24c00); color:#fff; cursor:pointer; } .vid label.btn, .vid label.snap { display:inline-block; }
/*/AUTOCSS*/"""
if '/*AUTO*/' in s:
    s = re.sub(r'/\*AUTO\*/.*?/\*/AUTO\*/', lambda m: BODY, s, flags=re.S); s = re.sub(r'/\*AUTOCSS\*/.*?/\*/AUTOCSS\*/', lambda m: CSS, s, flags=re.S)
else:
    def rep(a, b):
        global s; assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    rep('/*VIDEO*/', CSS + '\n/*VIDEO*/'); rep('\nwindow.FILM = { VID,', '\n' + BODY + '\nwindow.FILM = { AS, solveClock, VID,')
    rep("  if (!VID.on || !GAME) return; const R = vrec(), i = vidx()", "  if (!VID.on || !GAME) return; if (AS.on) { asUi(); return; } const R = vrec(), i = vidx()") if "  if (!VID.on || !GAME) return; const R = vrec(), i = vidx()" in s else rep("const z = $('vbx'); if (!VID.on || !GAME) return;", "const z = $('vbx'); if (!VID.on || !GAME) return; if (AS.on) { asUi(); return; }")
    rep("""<button class="btn" data-v="change">Change video</button>""", """<button class="btn" data-v="change">Change video</button>${AS.can ? '<button class="btn" data-v="auto" title="Reads the game clock off the video and finds the snaps for you">🤖 Auto-sync</button>' : ''}${n > 3 ? '<button class="btn" data-v="nm" title="Move every snap half a second earlier">All −½s</button><button class="btn" data-v="np" title="Move every snap half a second later">All +½s</button>' : ''}""")
    rep("  else if (k === 'done') VID.sync = false;", "  else if (k === 'auto') { asStart(); return; } else if (k === 'nm' || k === 'np') { const X = VSget(), Q = X[GAME.id].a; for (const j in Q) if (Q[j] >= 0) Q[j] = Math.max(0, Math.round((Q[j] + (k === 'np' ? 0.5 : -0.5)) * 10) / 10); VSset(X); if (!VID.sync) vwatch(); }\n  else if (k === 'done') VID.sync = false;")
    rep("function vidSelect() {", "function vidSelect() { if (AS.on) return;")
open(p, 'w', encoding='utf-8').write(s); print('auto ok', len(BODY))
