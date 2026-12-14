# Game Sim (Dec 14): 📺 broadcast presentation (Phase 1). Adds the NNIBC module (broadcast replay on a real field,
# score bug, drive chart, halftime and final screens), its CSS, a "📺 Broadcast view" setup toggle, and two hooks in
# the game script: 'nni:start' when a game kicks off and 'nni:after' after every snap. Re-running replaces the module.
# Usage: python3 sim_patch_broadcast.py <sim.html> [bc.js] [bc.css]
import re, sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
js = open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, 'bc.js'), encoding='utf-8').read()
css = open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, 'bc.css'), encoding='utf-8').read()
s = open(p, encoding='utf-8').read()
s = re.sub(r'<script>/\*BC\*/.*?/\*/BC\*/\n?</script>\n?', '', s, flags=re.S)
s = re.sub(r'<style>/\*BC-CSS\*/.*?/\*/BC-CSS\*/\n?</style>\n?', '', s, flags=re.S)
# hooks (idempotent)
if "'nni:start'" not in s:
    a = "    g = E.init(D, p.home, p.away, { neutral: p.neutral, hfa: p.hfa, seed: (Math.random() * 1e9) | 0 });\n"
    assert s.count(a) == 1
    s = s.replace(a, a + "    try { window.dispatchEvent(new CustomEvent('nni:start', { detail: { g } })); } catch (e) {}\n")
if "'nni:after'" not in s:
    a = "  function after(entry, look) {\n"
    assert s.count(a) == 1
    s = s.replace(a, a + "    { const gg = g; setTimeout(() => { try { window.dispatchEvent(new CustomEvent('nni:after', { detail: { g: gg, entry, me } })); } catch (e) { console.error(e); } }, 0); }\n")
if 'id="bcOn"' not in s:
    a = '    <label class="toggle"><input type="checkbox" id="rxOn" checked>'
    assert s.count(a) == 1
    s = s.replace(a, '    <label class="toggle"><input type="checkbox" id="bcOn" checked> 📺 Broadcast view: each replay on a real field from the TV camera, in team colors with jersey numbers and a score bug; plus a drive chart and halftime and final screens (the chalkboard stays one tap away)</label>\n' + a)
i = s.find('<script>/*DYN-DATA*/')
assert i > 0
s = s[:i] + '<script>' + js.rstrip() + '\n</script>\n' + s[i:]
j = s.find('</head>'); assert j > 0
s = s[:j] + '<style>' + css.rstrip() + '\n</style>\n' + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('broadcast patched', p)
