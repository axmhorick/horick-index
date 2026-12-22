# Refresh the learning-track module (learn.js / learn.css) in a sim page that already has it (Dec 22, round 2:
# 🤖 staff options: staff reads, staff-run game-week prep). Replaces the <style>/*LEARNCSS*/ and /*LEARN*/ blocks.
import os, re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = next(d for d in [os.path.join(HERE, 'learn'), '/home/claude/learn', '/home/claude/horick-index/tools/sim_upgrade/learn'] if os.path.exists(os.path.join(d, 'learn.js')))
js = open(os.path.join(SRC, 'learn.js'), encoding='utf-8').read(); css = open(os.path.join(SRC, 'learn.css'), encoding='utf-8').read()
n1 = len(re.findall(r'<style>/\*LEARNCSS\*/.*?</style>', s, re.S)); n2 = len(re.findall(r'<script>/\*LEARN\*/.*?/\*/LEARN\*/\s*</script>', s, re.S))
assert n1 == 1 and n2 == 1, (n1, n2)
s = re.sub(r'<style>/\*LEARNCSS\*/.*?</style>', lambda m: '<style>' + css + '</style>', s, flags=re.S)
s = re.sub(r'<script>/\*LEARN\*/.*?/\*/LEARN\*/\s*</script>', lambda m: '<script>' + js + '</script>', s, flags=re.S)
open(p, 'w', encoding='utf-8').write(s); print('learn refreshed', p)
