# ⚡ Quick sync (Dec 22): tablets and phones can't share a tab, so ask for about 8 snaps (two a quarter), jumping near each; the rest are estimated.
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'function vanch' in s: sys.exit('already')
def rep(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("function vset(i, t) {", """function vanch() { // the plays quick sync asks for: the first and the middle one of each quarter
  const o = [], P = GAME.plays; for (const q of [...new Set(P.map((x) => x.q))]) { const I = P.map((x, i) => i).filter((i) => P[i].q === q); o.push(I[0]); if (I.length > 9) o.push(I[I.length >> 1]); } return o;
}
function vnextq() { // on to the next quick-sync play, with the video already near it
  const R = vrec(), j = vanch().find((k) => R.a[k] == null); if (j == null) { VID.sync = false; VID.qdone = true; vui(); return; }
  selectPlay(REF(GAME.id, j), false); const v = vtime(j); if (v && v.t && VID.ready) { VID.P.seekTo(Math.max(0, v.t - 12), true); VID.P.playVideo(); } vui();
}
function vset(i, t) {""")
rep("vset(i, vnow() - LAG); if (k === 'snap') vstep(1);", "vset(i, vnow() - LAG); if (k === 'snap') { if (VID.quick) vnextq(); else vstep(1); }")
rep("{ vset(i, -1); vstep(1); }", "{ vset(i, -1); if (VID.quick) vnextq(); else vstep(1); } else if (k === 'mode') { VID.quick = !VID.quick; if (VID.quick) vnextq(); }")
rep("if (k === 'done') VID.sync = false; else if (k === 'sync') { VID.sync = true;" if s.count("if (k === 'done') VID.sync = false; else if (k === 'sync') { VID.sync = true;")==1 else "else if (k === 'sync') { VID.sync = true;",
    ("if (k === 'done') VID.sync = false; " if s.count("if (k === 'done') VID.sync = false; else if (k === 'sync') { VID.sync = true;")==1 else "")+"else if (k === 'sync') { VID.sync = true; if (VID.quick && !vanch().some((q) => vrec().a[q] == null)) VID.quick = false;")
rep("`${err}<div><b>Syncing.</b> Let the video run and tap SNAP the moment this play starts:<br>", "`${err}<div>${VID.quick ? `<b>Quick sync, ${Math.min(vanch().filter((q) => R.a[q] != null).length + 1, vanch().length)} of ${vanch().length}.</b> You don’t need every play. Find this one using the video’s scoreboard, then tap SNAP as it starts:` : '<b>Syncing.</b> Let the video run and tap SNAP the moment this play starts. Stop whenever you like:'}<br>")
rep("""<button class="btn" data-v="done">Done syncing</button></div>${more}`""", """${VID.quick || vanch().some((q) => R.a[q] == null) ? `<button class="btn" data-v="mode">${VID.quick ? 'Sync every play instead' : '⚡ Quick sync'}</button>` : ''}<button class="btn" data-v="done">Done syncing</button></div>${more}`""")
rep(": 'Paste a YouTube link, or a sync code from your computer.'}", ": 'Paste a YouTube link and tap about 8 snaps; the rest are estimated. To get them found for you, paste the link in Chrome or Edge on a computer, then paste its sync code here.'}")
rep("If it’s off, find the snap and tap “Snap is here”.`}</div>", "If it’s off, find the snap and tap “Snap is here”. Each one you fix makes its neighbors closer.`}</div>")
i=s.index("const AS = {"); j=s.index("\n",i); s=s[:j]+"\nVID.quick = !AS.can;"+s[j:]
open(p,'w',encoding='utf-8').write(s); print('quick ok')
