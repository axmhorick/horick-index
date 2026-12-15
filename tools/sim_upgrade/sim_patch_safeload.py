# Dynasty: recover from a save that freezes the page (Dec 15).
# Before opening a dynasty or advancing it, the page notes what it is doing; the note is cleared as soon as the
# step finishes. If the page froze in the middle, the next visit finds the note, does NOT open that dynasty again,
# and shows the saves menu with a message, so the save can be backed up (⬇️) and sent for a fix, or tried again.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'nni_dyn_busy' in s: print('safeload already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("  btn.onclick = () => { migrateOld(); if (!S) { const L = slots(); if (L.length === 1) openSlot(L[0].id); } setup.classList.add('hidden');",
    "  const BUSY = 'nni_dyn_busy';\n"
    "  const busyOn = (what, id) => { try { localStorage.setItem(BUSY, JSON.stringify({ what, id: id || curId, t: Date.now() })); } catch (e) {} };\n"
    "  const busyOff = () => setTimeout(() => { try { localStorage.removeItem(BUSY); } catch (e) {} }, 0); // runs only once the step has finished\n"
    "  function busyCheck() { let b = null; try { b = JSON.parse(localStorage.getItem(BUSY) || 'null'); localStorage.removeItem(BUSY); } catch (e) {} if (!b || !b.id) return null;\n"
    "    const m = slots().find((x) => x.id === b.id); menuMsg = `⚠️ ${m ? `Your ${m.team} dynasty (${m.year}, ${m.step})` : 'A dynasty'} froze the page last time${b.what === 'advance' ? ' while advancing' : ' while opening'}, so it was not opened. Tap ⬇️ Backup on it and send the file to get it fixed, or tap it to try again.`; showMenu = true; return b.id; }\n"
    "  btn.onclick = () => { migrateOld(); const hung = busyCheck(); if (!S && !hung) { const L = slots(); if (L.length === 1) { busyOn('open', L[0].id); openSlot(L[0].id); } } setup.classList.add('hidden');")
rep("box.classList.remove('hidden'); render(); window.scrollTo(0, 0); };\n  if (location.hash === '#dynasty')",
    "box.classList.remove('hidden'); render(); busyOff(); window.scrollTo(0, 0); };\n  if (location.hash === '#dynasty')")
rep("    box.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => { if (b.dataset.open !== curId) { if (S) save(); if (!openSlot(b.dataset.open)) { menuMsg = 'That save could not be read.'; return render(); } } showMenu = false; render(); window.scrollTo(0, 0); });",
    "    box.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => { if (b.dataset.open !== curId) { if (S) save(); busyOn('open', b.dataset.open); if (!openSlot(b.dataset.open)) { busyOff(); menuMsg = 'That save could not be read.'; return render(); } } showMenu = false; menuMsg = ''; render(); busyOff(); window.scrollTo(0, 0); });")
rep("    on('dynAdv', () => { recMsg = ''; advance(); render(); });",
    "    on('dynAdv', () => { recMsg = ''; busyOn('advance'); advance(); render(); busyOff(); });")
open(p, 'w', encoding='utf-8').write(s); print('safeload patched', p)
