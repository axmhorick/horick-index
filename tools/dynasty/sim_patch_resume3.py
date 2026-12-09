# Dynasty (Dec 9): unit ranks on the résumé, by role. Idempotent. Run after sim_patch_resume2.py, on sim.html and on the
# DECRYPTED private sim (then re-encrypt with the same salt).
#  - The season snapshot (hist[].st) now also stores your role that season and every position room's rating with its
#    national rank (starters' ratings: QB, RB, WR, TE, OL, DL, LB, DB, kickers), compared with every FBS team's starters.
#  - Each season on the résumé leads with "Your unit": head coach = both units (offense and defense, rating and
#    scoring ranks) plus every room; coordinator = his whole unit (rating, scoring, passing/rushing or sacks/INTs) and
#    its rooms; position coach = his room's national rank plus his side of the ball; special teams = kicker/punter room.
#  - The summary names the best finish of the unit(s) you were responsible for; the in-game résumé panel shows the same
#    role line; the private PFF section puts your own unit or room first.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const ROOM_SL' in s: print('already', p); sys.exit()
assert 'function seasonSnap(' in s, 'run sim_patch_resume2.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function seasonSnap(team) {", r"""  const ROOM_SL = { QB: ['QB'], RB: ['RB'], WR: ['WR1', 'WR2', 'SLOT'], TE: ['TE'], OL: ['LT', 'LG', 'C', 'RG', 'RT'], DL: ['EDGE', 'EDGE2', 'DT'], LB: ['LB', 'LB2'], DB: ['CB1', 'CB2', 'S'], ST: ['K', 'P'] };
  const ROOM_N = new Proxy({}, { get: (o, k) => (k === 'ST' ? 'Kickers and punters' : PGRP[k]) }); // lazy: PGRP is defined later in the file
  function roomRanks(played) { // each position room's starters' rating, ranked against every FBS team's starters
    const d = depth(), q = (t) => t === S.team ? (sl) => (d[sl] && d[sl].st ? d[sl].st.ovr : null) : (sl) => { const L = S.aw && S.aw.stars && S.aw.stars[t]; return L && L[sl] ? L[sl].q : null; };
    const out = {};
    for (const [k, sls] of Object.entries(ROOM_SL)) {
      const v = {}; for (const t of played) { const f = q(t), xs = sls.map(f).filter((x) => x != null); if (xs.length) v[t] = xs.reduce((a, b) => a + b, 0) / xs.length; }
      if (v[S.team] == null) continue; const all = Object.values(v);
      out[k] = { v: +v[S.team].toFixed(1), rk: all.filter((x) => x > v[S.team]).length + 1, n: all.length };
    }
    return out;
  }
  function roleKey(txt) { // résumé role text -> { r: HC/OC/DC/ST/POS, grp }
    const t = String(txt || 'head coach').toLowerCase();
    if (/head coach/.test(t)) return { r: 'HC' }; if (/offensive coord/.test(t)) return { r: 'OC' }; if (/defensive coord/.test(t)) return { r: 'DC' }; if (/special teams/.test(t)) return { r: 'ST' };
    const g = Object.keys(PGRP).find((k) => t.startsWith(PGRP[k].toLowerCase())); return g ? { r: 'POS', grp: g } : { r: 'HC' };
  }
  function unitLine(x, rk) { // what the unit(s) you were responsible for did, with national ranks
    if (!x) return ''; rk = x.role ? { r: x.role, grp: x.grp } : rk || { r: 'HC' }; const R0 = x.rooms || {};
    const rm = (k) => R0[k] ? `${k === 'ST' ? 'K/P' : k} No. ${R0[k].rk}` : '';
    const off = `Offense: rated No. ${x.offRk}, scoring No. ${x.ppgRk} (${x.ppg} pts/g), passing No. ${x.pyRk}, rushing No. ${x.ryRk}`;
    const def = `Defense: rated No. ${x.defRk}, scoring defense No. ${x.papgRk} (${x.papg} allowed), sacks No. ${x.skRk}, INTs No. ${x.intRk}`;
    const rooms = (ks) => { const L = ks.map(rm).filter(Boolean); return L.length ? `Rooms: ${L.join(' · ')}` : ''; };
    if (rk.r === 'OC') return [`Your offense ${off.replace(/^Offense: /, '')}`, rooms(['QB', 'RB', 'WR', 'TE', 'OL'])].filter(Boolean).join('\n');
    if (rk.r === 'DC') return [`Your defense ${def.replace(/^Defense: /, '')}`, rooms(['DL', 'LB', 'DB'])].filter(Boolean).join('\n');
    if (rk.r === 'ST') return R0.ST ? `Your kickers and punters: No. ${R0.ST.rk} of ${R0.ST.n}` : '';
    if (rk.r === 'POS') { const g = R0[rk.grp], sideOff = ['QB', 'RB', 'WR', 'TE', 'OL'].includes(rk.grp);
      return [g ? `Your ${ROOM_N[rk.grp].toLowerCase()} room: No. ${g.rk} of ${g.n} (starters rated ${g.v})` : '', sideOff ? `Offense rated No. ${x.offRk}, scoring No. ${x.ppgRk}` : `Defense rated No. ${x.defRk}, scoring defense No. ${x.papgRk}`].filter(Boolean).join('\n'); }
    return [off, def, rooms(['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'ST'])].filter(Boolean).join('\n');
  }
  function seasonSnap(team) {""")
rep("try { const cr = classRanks(); if (cr && cr.mine) out.cls = cr.mine; } catch (e) {} // class rank only once the season is done\n    return out;",
    "try { const cr = classRanks(); if (cr && cr.mine) out.cls = cr.mine; } catch (e) {} // class rank only once the season is done\n"
    "    try { out.rooms = roomRanks(played); } catch (e) {}\n"
    "    out.role = S.car && S.car.role ? S.car.role : 'HC'; if (out.role === 'POS') out.grp = S.car.grp;\n    return out;")

# résumé season rows: the role's unit line first, then the full stat line
rep("${x ? e(snapLong(x)).replace(' Defense:', '<br>Defense:').replace(' Recruiting class', '<br>Recruiting class') : h.now",
    "${x ? `<b>${e(unitLine(x)).replace(/\\n/g, '<br>')}</b>${x.role && x.role !== 'HC' ? '<br>Team: ' + e(snapTxt(x)) : ''}${x.cls ? `<br>Recruiting class No. ${x.cls}` : ''}` : h.now")
# summary: best finish of the unit(s) you ran
rep("    { const bo = best('ppgRk'), bd = best('papgRk'); if (bo && bo.x.ppgRk <= 40) sum.push(`best scoring offense No. ${bo.x.ppgRk} (${bo.h.year}, ${bo.x.ppg} pts/g)`); if (bd && bd.x.papgRk <= 40) sum.push(`best scoring defense No. ${bd.x.papgRk} (${bd.h.year}, ${bd.x.papg} allowed)`); }",
    """    { const W = seasons.filter((r) => r.x), by = (f) => W.filter(f), bst = (L, k) => L.slice().sort((a, b) => a.x[k] - b.x[k])[0];
      const offL = by((r) => ['HC', 'OC'].includes(r.x.role || 'HC')), defL = by((r) => ['HC', 'DC'].includes(r.x.role || 'HC')), bo = bst(offL, 'offRk'), bd = bst(defL, 'defRk');
      if (bo) sum.push(`best offense No. ${bo.x.offRk} (${bo.h.year}, scoring No. ${bo.x.ppgRk})`); if (bd) sum.push(`best defense No. ${bd.x.defRk} (${bd.h.year}, scoring defense No. ${bd.x.papgRk})`);
      const rmL = W.filter((r) => r.x.role === 'POS' && r.x.rooms && r.x.rooms[r.x.grp]).sort((a, b) => a.x.rooms[a.x.grp].rk - b.x.rooms[b.x.grp].rk)[0];
      if (rmL) sum.push(`best position room No. ${rmL.x.rooms[rmL.x.grp].rk} (${rmL.h.year}, ${ROOM_N[rmL.x.grp].toLowerCase()})`); }""")
# in-game panel: role line
rep("${h.st ? `<div class=\"hint\" style=\"margin:0 0 4px 8px\">${esc(snapTxt(h.st))}</div>` : ''}",
    "${h.st ? `<div class=\"hint\" style=\"margin:0 0 4px 8px\">${esc(unitLine(h.st).split('\\n').slice(0, !h.st.role || h.st.role === 'HC' ? 2 : 1).join(' · '))}</div>` : ''}")
# private PFF: your unit first
rep("      pffL.push(`<div class=\"cv-job\"><div><span><b>${e(j.team)}</b>, 2026 · ${e(cap(j.role))}</span></div>",
    "      const rk = roleKey(j.role), mineK = rk.r === 'OC' ? 'Offense' : rk.r === 'DC' ? 'Defense' : rk.r === 'POS' ? rk.grp : null;\n"
    "      pffL.push(`<div class=\"cv-job\"><div><span><b>${e(j.team)}</b>, 2026 · ${e(cap(j.role))}</span></div>${mineK && u[mineK] ? `<div class=\"cv-sub\"><b>Your ${mineK === 'Offense' || mineK === 'Defense' ? mineK.toLowerCase() : ROOM_N[mineK].toLowerCase() + ' room'}: PFF ${u[mineK].g}, No. ${u[mineK].rk} of ${u[mineK].n}</b></div>` : ''}")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
