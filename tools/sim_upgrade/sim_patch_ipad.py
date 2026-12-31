#!/usr/bin/env python3
"""Dec 30, 2026: iPad fixes for the Game Sim. Runs after sim_patch_teach.py, on the joined page or the private page."""
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
if '/*IPADCSS*/' in s: print('already patched'); sys.exit()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
if "if (bar.nextSibling !== offB) bar.after(offB);" in s: # the TV score bar stays on top in the clean layout
    R("    if (ff.nextSibling !== ov) ff.after(ov);\n    if (ov.nextSibling !== bar) ov.after(bar);","    if (ff.nextSibling !== ov) ff.after(ov);\n    const top = document.body.classList.contains('cl-game') && document.querySelector('.cl-play>.score');\n    if (top) { if (top.previousElementSibling !== bar) top.before(bar); } else if (ov.nextSibling !== bar) ov.after(bar);")
    R("    if (bar.nextSibling !== offB) bar.after(offB);","    if (top) { if (ov.nextSibling !== offB) ov.after(offB); } else if (bar.nextSibling !== offB) bar.after(offB);")
# replay: refit when it is shown, resized or the iPad is turned
R("cv.style.height = Math.round(w * 0.56) + 'px'; };\n    size();\n    const st = { cam: null };","cv.style.height = Math.round(w * 0.56) + 'px'; cv._cw = wrap.clientWidth; };\n    size();\n    const st = { cam: null }; let lastT = 0;\n    const fit = () => { if (!wrap.clientWidth || Math.abs(wrap.clientWidth - cv._cw) < 3) return false; size(); st.crowd = null; st.cam = null; return true; };\n    if (window.ResizeObserver) new ResizeObserver(() => { if (cv.isConnected && fit()) draw(cv, g, S, lastT, st); }).observe(wrap);")
R("const t = Math.min(1.02, el / dur); draw(cv, g, S, t, st);","const t = lastT = Math.min(1.02, el / dur); draw(cv, g, S, t, st);")
CSS='''<style>/*IPADCSS*/
body.cl-game button,body.cl-game .btn,body.cl-game .ps-row,#prac button,#setup button{touch-action:manipulation}
body.cl-game .ps-tabs{background:#121b30;z-index:6}
#sbBar{container-type:inline-size}
@container (max-width:760px){#sbBar .sb-nm{display:none!important}#sbBar .sb-row{grid-template-columns:auto 1fr auto 1fr auto!important}#sbBar .sb-t{padding:0 4px}#sbBar .sb-sc{justify-content:center}}
@container (max-width:900px){#sbBar .sb-nm small{display:none}}
@media (min-width:700px) and (max-width:979px){
  body.cl-game #ffBox{width:min(100%,60vh);margin:0 auto!important}
}
@media (min-width:980px){
  /* the picked play sits inside the call card: Safari clips fixed bars inside scrolling boxes */
  body.cl-game #callCard .ps-go{position:sticky!important;left:auto!important;right:auto!important;width:auto!important;bottom:-2px!important;margin:8px 0 0;z-index:7}
  body.cl-game #callCard .ps-go .btn.primary{flex:1 1 auto}
  body.cl-game.dock-go #callCard{padding-bottom:12px!important}
  body.cl-game.dock-go #game{padding-bottom:0}
  body.cl-game.dock-go #clNav{display:grid}
  body.cl-game #clNav{width:460px}
  html body.hub-on.cl-game #game>#callCard{max-height:calc(100vh - 84px);max-height:calc(100dvh - 84px);overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
  body.cl-game #callCard .ps-tabs{top:-13px;padding-top:14px}
  body.cl-game #soundBox{bottom:8px!important;left:8px!important;right:auto!important;max-width:calc(50vw - 246px)!important;box-sizing:border-box;padding:6px 8px!important}
  body.cl-game #soundBox #songCap{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0 0 4px!important;font-size:12px}
  body.cl-game #soundBox #songX{padding:0 4px;line-height:1}
}
@media (min-width:980px) and (max-height:820px){
  body.cl-game #ffBox,body.cl-game #replay .bc-wrap{width:min(100%,68vh);margin-left:auto!important;margin-right:auto!important}
}
/*/IPADCSS*/</style>
'''
R('</body>\n</html>',CSS+'</body>\n</html>')
open(f,'w',encoding='utf-8').write(s); print('ipad patch ok')
