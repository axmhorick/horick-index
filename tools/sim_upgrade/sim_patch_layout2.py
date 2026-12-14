# Call sheet beside the field (wide screens) + hide/show the game hub.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*LAYOUT2JS*/' in s: print('layout2 already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'layout2.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'layout2.css'), encoding='utf-8').read()
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
h = s.index('/*CALLSHEET*/'); end = s.index('</script>', h) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('layout2 patched', p)
