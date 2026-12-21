# Game-day visuals (Dec 21): momentum meter, live win-probability sparkline with timeouts, big-moment banners with
# phone buzz, and play drawings on the call buttons. Code: gv/gv.js, gv/gv.css. Added as the last script on the page.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*GV*/' in s: print('gv already in', p); sys.exit(0)
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gv')
JS = open(os.path.join(d, 'gv.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'gv.css'), encoding='utf-8').read()
i = s.rfind('</body>'); assert i > 0
s = s[:i] + '<style>' + CSS + '</style>\n<script>' + JS + '</script>\n' + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('gv patched', p)
