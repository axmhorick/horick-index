# Safer Dynasty saves: IndexedDB mirror + restore points, save codes, share-sheet backups, backup nudge.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*SAVES*/' in s: print('saves already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'saves.js'), encoding='utf-8').read()

def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:80])
    s = s.replace(old, new, 1)

# 1. every save also goes to IndexedDB; if localStorage is full the IndexedDB copy still counts as saved
rep("try { localStorage.setItem(KEY + ':' + curId, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; return false; }",
    "try { localStorage.setItem(KEY + ':' + curId, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; try { localStorage.removeItem(KEY + ':' + curId); } catch (e2) {} }\n"
    "    try { if (window.NNISAVE && window.NNISAVE.put(curId, S, slotMeta())) saveOk = true; } catch (e) {}\n    if (!saveOk) return false;")
# 2. read from IndexedDB when the localStorage copy is missing
rep("function loadSlot(id) { try { const x = localStorage.getItem(KEY + ':' + id); return x ? JSON.parse(x) : null; } catch (e) { return null; } }",
    "function loadSlot(id) { const idb = () => (window.NNISAVE ? window.NNISAVE.get(id) : null); try { const x = localStorage.getItem(KEY + ':' + id); return x ? JSON.parse(x) : idb(); } catch (e) { return idb(); } }")
# 3. deleting a dynasty deletes its IndexedDB copy and restore points
rep("function deleteSlot(id) { try { localStorage.removeItem(KEY + ':' + id); } catch (e) {}",
    "function deleteSlot(id) { try { localStorage.removeItem(KEY + ':' + id); } catch (e) {} try { window.NNISAVE && window.NNISAVE.del(id); } catch (e) {}")
# 4. backups: remember when, and use the share sheet on phones
rep("const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dynasty-${String(st.team).replace(/[^A-Za-z0-9]+/g, '-')}-${st.year}.json`;",
    "const fname = `dynasty-${String(st.team).replace(/[^A-Za-z0-9]+/g, '-')}-${st.year}.json`; try { if (window.NNISAVE) { window.NNISAVE.backedUp(); if (window.NNISAVE.share(blob, fname)) return; } } catch (e) {}\n"
    "    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname;")
# 5. save bar text with the backup nudge
rep("${saveOk ? '💾 Saved on this device' : '⚠️ Not saved: this device is out of storage. Delete an old dynasty or download a backup.'}",
    "${window.NNISAVE ? window.NNISAVE.bar(saveOk, S) : (saveOk ? '💾 Saved on this device' : '⚠️ Not saved: this device is out of storage. Delete an old dynasty or download a backup.')}")
# 6. menu: save codes, restore points, paste a code, storage used
rep("$('dynBack').onclick = () => { showMenu = false; backToSingle(); };\n  }",
    "$('dynBack').onclick = () => { showMenu = false; backToSingle(); };\n"
    "    try { if (window.NNISAVE) window.NNISAVE.wire(box, { get: (id) => (id === curId && S ? S : loadSlot(id)),\n"
    "      imp: (st) => { S = st; curId = null; nextId = Math.max(1, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); tab = 'home'; view = null; offTab = 'off'; const ok = save(); menuMsg = ok ? '' : 'Loaded, but this device is out of storage space: delete an old dynasty to keep it.'; showMenu = !ok && !S; render(); window.scrollTo(0, 0); },\n"
    "      msg: (m) => { menuMsg = m; render(); } }); } catch (e) { console.error(e); }\n  }")
# 7. the saves module loads before the dynasty code; the menu re-renders once IndexedDB is ready (saves only it has)
k = s.index('/*DYN-DATA*/'); k = s.rindex('<script', 0, k)
s = s[:k] + '<script>' + js + '\ntry { window.NNISAVE.ready.then(() => { try { if (window.NNIDynasty && window.NNIDynasty.render && document.querySelector(".savebar, #dynNew")) window.NNIDynasty.render(); } catch (e) {} }); } catch (e) {}</script>\n' + s[k:]
open(p, 'w', encoding='utf-8').write(s); print('saves patched', p)
