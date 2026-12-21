# Broadcast package fix (Dec 21): let the office TV's panes grow tall enough for the hero card, the
# win-probability chart and the "why you won" list without an inner scroll.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*BCAST2*/' in s: print('bcast2 already in', p); sys.exit(0)
assert '/*BCAST*/' in s
s = s.replace('<style>/*BCAST*/', '<style>/*BCAST2*/.o3-scr .of2-pane{max-height:none}.o3-scr .of2-pane[data-ofp="news"],.o3-scr .of2-pane[data-ofp="std"]{max-height:420px}</style>\n<style>/*BCAST*/', 1)
open(p, 'w', encoding='utf-8').write(s); print('bcast2 patched', p)
