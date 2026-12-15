# 🔎 Scouting Lab (Dec 14): study any team from our own data and take an in-depth quiz (public stats; PFF film tendencies
# in the private build). 80%+ on your opponent = a small game-day edge. Also removes the outside Learning Lab link/embed.
import sys, os, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*SCOUT*/' in s: print('scout already in', p); sys.exit(0)
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scout')
js = open(os.path.join(here, 'scout.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'scout.css'), encoding='utf-8').read()
# remove the Learning Lab (outside site) pieces
n0 = len(s)
s = re.sub(r'<details class="pbk" id="labBox">.*?</details>', '', s, count=1, flags=re.S)
s = s.replace(' New to the scheme? <a href="https://shanahan-offense-learning-lab.netlify.app/" target="_blank" rel="noopener">🎓 Shanahan Offense Learning Lab ↗</a>', '', 1)
s = re.sub(r'\n#labBox \.lab-frame\{[^\n]*\}\n#labBox iframe\{[^\n]*\}', '', s, count=1)
s = re.sub(r'<script>/\*LAB\*/.*?</script>\n', '', s, count=1, flags=re.S)
assert 'shanahan-offense-learning-lab' not in s and 'labBox' not in s, 'lab leftovers'
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
assert s.count('<script>/*SAVES*/') == 1
i = s.index('<script>/*SAVES*/')
s = s[:i] + '<script>' + js + '</script>\n' + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('scout patched', p, 'lab removed' if len(s) else '')
