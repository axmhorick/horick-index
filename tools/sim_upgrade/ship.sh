#!/bin/bash
# Apply patches to the public sim and the private sim, re-encrypt the private one with the same salt, verify, commit, push.
# usage: PASS=... ./ship.sh "commit message" patch1.py [patch2.py ...]
set -e
MSG="$1"; shift
R=/home/claude/horick-index; W=/home/claude/work
cd $R && git pull -q
SALT=$(grep -o 'const S="[^"]*"' private/sim.html | cut -d'"' -f2)
TITLE=$(grep -o '<title>[^<]*</title>' private/sim.html | head -1 | sed 's/<[^>]*>//g')
node $W/decrypt_page.js private/sim.html $W/priv_sim.html >/dev/null
[ -f sim_dyn.js ] && python3 tools/split_sim.py join sim.html sim_dyn.js
for P in "$@"; do python3 $W/$P sim.html; python3 $W/$P $W/priv_sim.html; done
python3 - <<'EOF'
import re,subprocess
for f in ['/home/claude/horick-index/sim.html','/home/claude/work/priv_sim.html']:
    s=open(f,encoding='utf-8').read()
    for m in re.finditer(r'<script>(.*?)</script>',s,re.S):
        b=m.group(1)
        if len(b)<200: continue
        if b.lstrip().startswith('window.__') or b.startswith('/*DYN-DATA*/'): continue
        open('/tmp/c.js','w').write(b); r=subprocess.run(['node','--check','/tmp/c.js'],capture_output=True,text=True)
        if r.returncode: raise SystemExit(f'syntax error in {f}: {r.stderr[:400]}')
print('syntax ok')
EOF
python3 tools/split_sim.py split sim.html sim_dyn.js
SALT=$SALT node $W/encrypt_page.js $W/priv_sim.html /tmp/priv_sim_enc.html "$TITLE"
node $W/decrypt_page.js /tmp/priv_sim_enc.html /tmp/priv_check.html >/dev/null
cmp -s /tmp/priv_check.html $W/priv_sim.html && echo "private verified"
cp /tmp/priv_sim_enc.html private/sim.html
git add sim.html sim_dyn.js private/sim.html
git commit -qm "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UARi8W5Zw1L92hehSJY8ZT"
git -c push.negotiate=true push -q origin HEAD 2>&1 | grep -v "^$" | tail -2 || true
git log --oneline -1
