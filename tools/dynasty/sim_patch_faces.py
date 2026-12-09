# Dynasty (Dec 9): drawn faces for every player (tools/dynasty/faces.js). Idempotent. Run on sim.html and on the
# DECRYPTED private sim (then re-encrypt). A 72px face heads each player card; a small face sits before every player
# link in the dynasty screens (squad, depth chart, recruiting board, portal, offseason lists). Skin tone and hair are
# a seeded draw weighted by home state, big-city hometowns, first name and surname (see faces.js); jersey in team
# colors with his number for your players, gray for recruits.
import os, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const FC = (() => {' in s: print('already', p); sys.exit()
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces.js'), encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
rep("  function profileUI(p) {", js + "  function profileUI(p) {")
rep("let h = `<div class=\"gm\"><div style=\"display:flex;justify-content:space-between;align-items:flex-start;gap:8px\"><div><div class=\"big\">",
    "let h = `<div class=\"gm\"><div style=\"display:flex;justify-content:space-between;align-items:flex-start;gap:8px\"><div style=\"display:flex;gap:10px;align-items:center;min-width:0\"><span class=\"fcbig\">${faceOf(p, 72)}</span><div><div class=\"big\">")
rep("</div></div><button class=\"btn\" data-close=\"1\" style=\"padding:4px 10px\">✕</button></div>\n      <div class=\"pgrid\">",
    "</div></div></div><button class=\"btn\" data-close=\"1\" style=\"padding:4px 10px\">✕</button></div>\n      <div class=\"pgrid\">")
rep("    renderGame();\n    box.insertAdjacentHTML('afterbegin', `<div class=\"savebar\">",
    "    renderGame(); try { facesDecorate(); } catch (e) {}\n    box.insertAdjacentHTML('afterbegin', `<div class=\"savebar\">")
rep("  #dyn .schemes { display:flex; flex-wrap:wrap; gap:5px; }",
    "  #dyn .schemes { display:flex; flex-wrap:wrap; gap:5px; }\n  #dyn .fcw { float:left; margin:1px 6px 0 0; line-height:0; }\n  #dyn .fcw svg { border-radius:50%; background:rgba(255,255,255,.07); }\n  #dyn .fcbig svg { display:block; border-radius:50%; background:rgba(255,255,255,.07); box-shadow:0 0 0 2px rgba(255,255,255,.12); flex:0 0 auto; }")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
