# Pro coaching tools for the Game Sim (self-scout, scouting report, crews, script, tempo, 2-pt chart, clock, EPA).
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*PRO*/' in s: print('pro already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'pro.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'pro.css'), encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:70], s.count(old))
    s = s.replace(old, new)
rep('/*/THEME*/', '/*/THEME*/\n' + css)
rep("['pen', '🚩 Flags', 'fm:pen'], ['fd', '🧮 4th downs', 'fm:fd']]],", "['pen', '🚩 Flags', 'fm:pen'], ['fd', '🧮 4th downs', 'fm:fd'], ['epa', '🧮 EPA grades', 'pro:epa']]],")
rep("[['mu', '⚔️ Matchups', 'fm:mu'], ['sq', '📋 Squads', 'fm:sq'],", "[['sc', '🔎 Scouting', 'pro:sc'], ['ss', '🪞 Self-scout', 'pro:ss'], ['mu', '⚔️ Matchups', 'fm:mu'], ['sq', '📋 Squads', 'fm:sq'],")
rep("${['fm', 'log', 'drv', 'box', 'ts', 'plan', 'pb', 'snd', 'how'].map(", "${['fm', 'pro', 'log', 'drv', 'box', 'ts', 'plan', 'pb', 'snd', 'how'].map(")
rep("    if (x[2].startsWith('fm:')) return !!$('fmBody');", "    if (x[2].startsWith('fm:')) return !!$('fmBody');\n    if (x[2].startsWith('pro:')) return typeof NNIPRO !== 'undefined';")
rep("pk = target.startsWith('fm:') ? 'fm' : target;", "pk = target.startsWith('fm:') ? 'fm' : target.startsWith('pro:') ? 'pro' : target;")
rep("    if (target.startsWith('fm:')) { const t", "    if (target.startsWith('pro:') && typeof NNIPRO !== 'undefined') NNIPRO.render(target.slice(4), pane('pro'));\n    if (target.startsWith('fm:')) { const t")
# keep the open pro tab fresh after each snap
rep("  window.addEventListener('nni:after', () => { tick();", "  window.addEventListener('nni:after', () => { setTimeout(() => { try { if (st.c && ['sc', 'ss', 'epa'].includes(st.c) && $('hubCard')) show(); } catch (e) {} }, 120); tick();")
h = s.index('/*LAYOUT2JS*/'); end = s.index('</script>', h) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('pro patched', p)
