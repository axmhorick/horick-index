# 🎆 Big-moment scenes (Dec 22): adds or refreshes big.js/big.css, hooks the banner code and the Visuals settings. Safe to re-run.
import os, re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
H = next(d for d in ['/home/claude/big', '/home/claude/horick-index/tools/sim_upgrade/big'] if os.path.exists(d + '/big.js'))
js, css = open(H + '/big.js', encoding='utf-8').read(), open(H + '/big.css', encoding='utf-8').read()
if '/*BIGCSS*/' in s:
    s = re.sub(r'<style>/\*BIGCSS\*/.*?</style>', lambda m: '<style>' + css + '</style>', s, flags=re.S)
    s = re.sub(r'<script>/\*BIG\*/.*?/\*/BIG\*/\s*</script>', lambda m: '<script>' + js + '</script>', s, flags=re.S)
else:
    def rep(a, b):
        global s; assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    rep("    if (!pref('ban', true)) return;\n    const T = g[c.who]", "    if (pref('scene', true) && window.NNIBIG && NNIBIG.moment(g, e, c)) { if (pref('buzz', true) && navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch (err) {} return; }\n    if (!pref('ban', true)) return;\n    const T = g[c.who]")
    rep("<summary>🎬 Visuals</summary>", "<summary>🎬 Visuals</summary><label><input type=\"checkbox\" data-gvp=\"scene\" ${pref('scene', true) ? 'checked' : ''}> Full-screen scenes on touchdowns, turnovers and wins</label>")
    i = s.rindex('</body>'); s = s[:i] + '<style>' + css + '</style>\n<script>' + js + '</script>\n' + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('big ok', p)
