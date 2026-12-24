#!/usr/bin/env python3
"""Film Room: cut-up reels for the scouting reports (Dec 24). film.html#reel=1 plays the snaps listed in sessionStorage 'filmReel'
({title, mode 'O'|'D', refs ['<game>:<play>', ...]}) back to back. usage: python3 patch_reel.py <film_tpl.html or film.html> (safe to re-run)"""
import sys
p = sys.argv[1]; t = open(p, encoding='utf-8', newline='').read()
if '/*REEL*/' in t: print('already patched'); sys.exit()
def r(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:80]); t = t.replace(a, b)
r("  const h = new URLSearchParams(location.hash.slice(1)); const gid = h.get('g'), p = h.get('p');",
  "  let h = new URLSearchParams(location.hash.slice(1)); REEL = h.get('reel') ? reelRead() : null; /*REEL*/ if (REEL) { const [a, b] = UNREF(REEL.refs[0]); h = new URLSearchParams({ g: a, p: b, m: REEL.mode || 'O' }); } const gid = h.get('g'), p = h.get('p');")
r("p != null && g ? +p : null).then(() => resume());", "p != null && g ? +p : null).then(() => (REEL ? reelStart() : resume()));")
r("const RHASH = location.hash;", """const RHASH = location.hash; let REEL = null;
function reelRead() { try { const x = JSON.parse(sessionStorage.getItem('filmReel')); return x && x.refs && x.refs.length ? x : null; } catch (e) { return null; } }
async function reelStart() {
  document.body.classList.add('reel'); $('sit').insertAdjacentHTML('beforebegin', '<div id="reelt"></div>'); ROOM = 'reel'; NOSPOIL = false; for (const id of new Set(REEL.refs.map((x) => UNREF(x)[0]))) { $('reelt').textContent = REEL.title + ' · loading'; try { await loadGame(id); } catch (e) {} }
  renderList(); setEnd('next'); if (LIST[0]) selectPlay(LIST[0][1], true); resize();
}
function reelMark() { const e = document.getElementById('reelt'); if (e) e.textContent = `${REEL.title} · ${LIST.findIndex(([, x]) => x === CUR) + 1} of ${LIST.length}`; }""")
r("  if (ROOM === 'live') stripOn();\n", "  if (ROOM === 'live') stripOn(); if (ROOM === 'reel') reelMark();\n")
r("  if (ROOM === 'lists') { const L = clips()", "  if (ROOM === 'reel') return REEL.refs.map((x) => { const [gid, i] = UNREF(x), G = CACHE[gid]; return G && G.plays[i] ? [G.plays[i], x, G] : null; }).filter(Boolean);\n  if (ROOM === 'lists') { const L = clips()")
r("if (ROOM === 'lists') return; for (const k", "if (ROOM === 'lists' || ROOM === 'reel') return; for (const k")
i = t.index('</style>'); t = t[:i] + "#reelt { font-weight:700; color:#ffd76a; } body.reel #side > *:not(#plays) { display:none !important; }\n" + t[i:]
open(p, 'w', encoding='utf-8', newline='').write(t); print('patched', p)
