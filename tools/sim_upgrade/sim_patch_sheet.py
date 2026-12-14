# Call sheet (grouped calls with this-game results, situation chips) + full field with both teams lined up.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*CALLSHEET*/' in s: print('sheet already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'sheet.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'sheet.css'), encoding='utf-8').read()
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
h = s.index('/*HUB*/'); end = s.index('</script>', h) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('sheet patched', p)
