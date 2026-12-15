# Dynasty: championship week could crash while being set up (Dec 15).
# startCCG marks the phase 'ccg' and then ranks each conference; ranking your team runs its weekly prep edge, which
# looks up "this week's games", which for 'ccg' read S.post before it existed. That threw, and the save was left in
# championship week with no games (advancing then failed every time). currentGames now copes with a missing S.post,
# and a save already stuck that way is repaired when it opens (championship week is set up again).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*CCGFIX*/' in s: print('ccgfix already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("    if (S.phase === 'ccg') return S.post.ccg;\n    if (S.phase === 'playoff' && S.post.an",
    "    if (!S.post && S.phase !== 'regular') return []; /*CCGFIX*/\n    if (S.phase === 'ccg') return S.post.ccg;\n    if (S.phase === 'playoff' && S.post.an")
rep("function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st;",
    "function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st; try { if (S.phase === 'ccg' && !S.post) { S.phase = 'regular'; startCCG(); S.news.unshift('🔧 Fixed: championship week had not been set up. It is ready now.'); } } catch (e) { console.error(e); }")
open(p, 'w', encoding='utf-8').write(s); print('ccgfix patched', p)
