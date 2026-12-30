# Pre-snap read questions switched off everywhere (Dec 30, 2026, at the user's request). READS_ON = true in the page brings them back. Safe to run again.
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
if 'const READS_ON' in s: print('already off',f); sys.exit()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
R("  const readMode = () => { const v","  const READS_ON = false;\n  const readMode = () => { if (!READS_ON) return 'off'; const v")
R("setTimeout(readBar, 50);","if (READS_ON) setTimeout(readBar, 50);")
R("""'<p class="hint">Turn on Reads in the Coach tab to get a decision grade next game.</p>'}""","''}")
R(" · Game reads: offense ${rd('O')}, defense ${rd('D')}</p>","${READS_ON ? ` · Game reads: offense ${rd('O')}, defense ${rd('D')}` : ''}</p>")
R("Coach explains the reads and scouts the other team.","Coach has tips, the film room and scouting on the other team.")
R("  function readBar() {\n","  function readBar() {\n    if (!READS_ON) return;\n")
open(f,'w',encoding='utf-8').write(s); print('reads off',f)
