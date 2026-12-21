# Sortable recruiting lists (Dec 21). High school board: new sorts (rating as scouted, potential, national rank,
# your interest, most scouted, name) plus a reverse button. Offseason transfer portal: a position filter, a sort
# menu (rating as scouted, potential, stars, chance to land, cheapest ask, position, name) and a reverse button.
# Ratings sort by what your scouts can see (the estimate), never the hidden true rating.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'data-rsd=' in s: print('sorts already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
rep("      near: (a, b) => (proximity(S.team, b.hs) ?? -1) - (proximity(S.team, a.hs) ?? -1) || (b.stars - a.stars) };",
    "      near: (a, b) => (proximity(S.team, b.hs) ?? -1) - (proximity(S.team, a.hs) ?? -1) || (b.stars - a.stars),\n"
    "      ovr: (a, b) => estOvr(b).mid - estOvr(a).mid || (b.stars - a.stars), pot: (a, b) => paStars(b) - paStars(a) || estOvr(b).mid - estOvr(a).mid,\n"
    "      rank: (a, b) => (a.rank || 999) - (b.rank || 999) || (b.stars - a.stars), fav: (a, b) => (b.mi - a.mi) || (b.stars - a.stars),\n"
    "      scouted: (a, b) => know(b) - know(a) || (b.stars - a.stars), name: (a, b) => a.n.localeCompare(b.n) };")
rep(".sort(SORTS[sb] || SORTS.best), gone = B.filter", ".sort((a, b) => (SORTS[sb] || SORTS.best)(a, b) * (S.rec.sd === -1 ? -1 : 1)), gone = B.filter")
rep("['near', 'Sort: closest to home']].map(", "['near', 'Sort: closest to home'], ['ovr', 'Sort: rating (scouted)'], ['pot', 'Sort: potential'], ['rank', 'Sort: national rank'], ['fav', 'Sort: your interest'], ['scouted', 'Sort: most scouted'], ['name', 'Sort: name A-Z']].map(")
rep("${l}</option>`).join('')}</select></div>`;\n    return (isCareer()",
    "${l}</option>`).join('')}</select><button type=\"button\" class=\"btn\" data-rsd=\"1\" title=\"Reverse the order\" style=\"margin:0;padding:6px 10px\">${S.rec.sd === -1 ? '⇅ Reversed' : '⇅'}</button></div>`;\n    return (isCareer()")
rep("${O.portal.map((p) => portalRow(p)).join('')}", "${ptCtl(O.portal)}${ptList(O.portal).map((p) => portalRow(p)).join('')}")
JS = r'''
  // ---- sortable portal list (offseason) ----
  let PT_POS = '', PT_SORT = 'best', PT_DIR = 1;
  const PT_SORTS = { best: null, ovr: (a, b) => estOvr(b).mid - estOvr(a).mid || (b.stars || 0) - (a.stars || 0), pot: (a, b) => paStars(b) - paStars(a) || estOvr(b).mid - estOvr(a).mid,
    stars: (a, b) => (b.stars || 0) - (a.stars || 0) || estOvr(b).mid - estOvr(a).mid, chance: (a, b) => portalChance(b) - portalChance(a), ask: (a, b) => portalCost(a) - portalCost(b),
    pos: (a, b) => GROUPS.indexOf(a.pos) - GROUPS.indexOf(b.pos) || estOvr(b).mid - estOvr(a).mid, name: (a, b) => a.n.localeCompare(b.n) };
  function ptList(L) {
    let R = L.filter((p) => !PT_POS || p.pos === PT_POS);
    const f = PT_SORTS[PT_SORT]; if (f) R = R.slice().sort(f);
    if (PT_DIR === -1) R = R.slice().reverse();
    return R;
  }
  function ptCtl(L) {
    const pos = GROUPS.filter((g) => L.some((p) => p.pos === g)), n = ptList(L).length;
    return `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 8px"><select id="ptPos" style="flex:1;min-width:110px"><option value="">All positions</option>${pos.map((g) => `<option ${PT_POS === g ? 'selected' : ''}>${g}</option>`).join('')}</select><select id="ptSort" style="flex:1;min-width:150px">${[['best', 'Sort: default'], ['ovr', 'Sort: rating (scouted)'], ['pot', 'Sort: potential'], ['stars', 'Sort: stars'], ['chance', 'Sort: chance to land'], ['ask', 'Sort: cheapest ask'], ['pos', 'Sort: position'], ['name', 'Sort: name A-Z']].map(([k, l]) => `<option value="${k}" ${PT_SORT === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button type="button" class="btn" data-ptdir="1" title="Reverse the order" style="margin:0;padding:6px 10px">${PT_DIR === -1 ? '⇅ Reversed' : '⇅'}</button></div>${PT_POS ? `<p class="hint">Showing ${n} of ${L.length}. Players you already picked stay picked when filtered out.</p>` : ''}`;
  }
  document.addEventListener('change', (ev) => { const t = ev.target; if (!S || !t || !t.id) return; if (t.id === 'ptPos') { PT_POS = t.value; render(); } else if (t.id === 'ptSort') { PT_SORT = t.value; render(); } });
  document.addEventListener('click', (ev) => { if (!S || !ev.target.closest) return; const b = ev.target.closest('[data-rsd],[data-ptdir]'); if (!b) return;
    if (b.dataset.rsd) { S.rec.sd = S.rec.sd === -1 ? 1 : -1; save(); render(); } else { PT_DIR = -PT_DIR; render(); } });
'''
rep("  function recUI() {\n", JS + "  function recUI() {\n")
open(p, 'w', encoding='utf-8').write(s); print('sorts patched', p)
