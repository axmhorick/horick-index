# First-run mode choice (Casual / Coordinator / Football Manager) + guided first drive.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*MODES*/' in s: print('modes already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'modes.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'modes.css'), encoding='utf-8').read()
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
h = s.index('/*DOCK*/'); h = s.index('/*/DOCK*/', h); end = s.index('</script>', h) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('modes patched', p)
