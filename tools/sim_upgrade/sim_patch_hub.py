# Game hub layout: the play up top, everything else in one tabbed hub; sticky mini scoreboard; two columns on wide screens.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*HUB*/' in s: print('hub already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'hub.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'hub.css'), encoding='utf-8').read()
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
fx = s.index('/*FX*/'); end = s.index('</script>', fx) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('hub patched', p)
