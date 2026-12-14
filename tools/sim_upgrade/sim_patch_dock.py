# Pinned "Break the huddle" bar, jump-to-call button, Enter to snap, tabbed call sheet on phones.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*DOCK*/' in s: print('dock already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'dock.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'dock.css'), encoding='utf-8').read()
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
h = s.index('/*LAYOUT2JS*/'); end = s.index('</script>', h) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('dock patched', p)
