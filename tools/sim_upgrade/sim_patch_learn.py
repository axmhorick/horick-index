# Film Room → Game Sim & Dynasty learning track (Dec 22).
# Adds tools/sim_upgrade/learn/learn.js + learn.css to the sim page and wires them in:
#  - 🧊 3D button on the broadcast replay bar (every snap opens in the Film Room renderer)
#  - 🧠 Reads: the game UI exposes its pending AI call / advanced-mode state / game / side so the read prompt can show
#    the other side's pre-snap look; the read's effect rides the engine's per-snap hook (NNIPRO_BX)
#  - 🎓 Football IQ hub (setup screen, Dynasty Coach tab, game-week card)
#  - 📋 Dynasty game-week plan card (scouting report, call sheet, practice split) and its edge in progAdj
import os, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*LEARN*/' in s: print('learn already in', p); sys.exit(0)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = next(d for d in [os.path.join(HERE, 'learn'), '/home/claude/learn', '/home/claude/horick-index/tools/sim_upgrade/learn'] if os.path.exists(os.path.join(d, 'learn.js')))
js = open(os.path.join(SRC, 'learn.js'), encoding='utf-8').read(); css = open(os.path.join(SRC, 'learn.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:120])
    s = s.replace(old, new)
# game UI handles
rep("var A = typeof SimAdv !== 'undefined' ? SimAdv : null, ADV = false, AP = null;",
    "var A = typeof SimAdv !== 'undefined' ? SimAdv : null, ADV = false, AP = null; window.__nniAP = () => (ADV ? AP : null); window.__nniG = () => g; window.__nniMe = () => me; /*LRNH*/")
rep("""      else { const play = E.aiOffense(g); pend = { key, play, look: C.offLook(play) }; }
    }""", """      else { const play = E.aiOffense(g); pend = { key, play, look: C.offLook(play) }; }
    }
    window.__nniPend = pend;""")
# 3D button on the broadcast bar
rep("""<button class="btn" data-bc="ez">🎥 End zone</button>""", """<button class="btn" data-bc="ez">🎥 End zone</button><button class="btn" data-bc="3d">🧊 3D</button>""")
rep("""      if (k === 'play') run(false); else if (k === 'slow') run(true);""", """      if (k === '3d') { if (window.NNILEARN) window.NNILEARN.open(g, e, me); return; }
      if (k === 'play') run(false); else if (k === 'slow') run(true);""")
# Dynasty: game-week plan card, its edge, Coach tab card, API
if 'function prepCard()' in s:
    rep("ofSafe(deskCard) + ofSafe(prepCard) +", "ofSafe(deskCard) + ofSafe(prepCard) + ofSafe(() => (window.NNILEARN && !isCareer() ? window.NNILEARN.gwCard(S, prepOpp()) : '')) +")
    rep("function progAdj() { const a = progAdj0(), w = wkAdj() + chemAdj() + prepAdj();",
        "function progAdj() { const a = progAdj0(), w = wkAdj() + chemAdj() + prepAdj() + (window.NNILEARN ? window.NNILEARN.dynAdj(S, prepOpp()) : 0);")
    rep("""    // skill tree
    h += `<div class="bc-card"><div class="bc-cht"><b>COACH ABILITIES</b>""", """    // skill tree
    if (window.NNILEARN) h += window.NNILEARN.coachCard(S);
    h += `<div class="bc-card"><div class="bc-cht"><b>COACH ABILITIES</b>""")
    rep("window.NNIDynasty = { curTab:", "window.NNIDynasty = { cxAdd: (n, why) => { cxAdd(n, why); save(); }, save: () => save(), curTab:")
# the module
i = s.rindex('</body>')
s = s[:i] + '<style>' + css + '</style>\n<script>' + js + '</script>\n' + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('learn patched', p)
