# Dynasty bowl list: the San Juan Bowl is played in San Juan, PR (Hiram Bithorn Stadium), not Bayamón (Dec 15).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
old = '["San Juan Bowl","Bayamón, PR"'
if old not in s: print('sanjuan already fixed', p); sys.exit(0)
assert s.count(old) == 1, s.count(old)
s = s.replace(old, '["San Juan Bowl","San Juan, PR"'); open(p, 'w', encoding='utf-8').write(s); print('sanjuan patched', p)
