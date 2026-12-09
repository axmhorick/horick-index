# Dynasty (Dec 9): fact-based résumés + PFF where it belongs on player cards. Idempotent. Run on sim.html and on the
# DECRYPTED private sim (then re-encrypt with the same salt). Needs sim_patch_phil.py first (uses resTxt).
#
# Résumés
#  - Every season now saves a stat snapshot at the end of the year (hist[].st): points scored and allowed per game,
#    passing and rushing yards per game, sacks and interceptions, the offense and defense ratings ranks, the final poll
#    rank and the recruiting class rank, each with its national rank among FBS teams. The current season shows the
#    same numbers so far.
#  - The résumé gets a "Season by season" section built from those numbers, and the summary names your best
#    scoring offense and defense.
#  - Private build only: "PFF unit grades (real 2026 season)": snap-weighted PFF grades for the offense, the defense and
#    every position room of each team you coached in 2026, ranked among all FBS teams (players with 100+ snaps).
#    PFF grades exist only for the real 2026 season, so later seasons use the sim's own numbers. The public build has
#    no PFF data, so the section never appears there.
# Player cards: the PFF block moves from above Attributes into the 📊 Stats section (players on other teams who have a
# PFF grade get a Stats section with it).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function seasonSnap(' in s: print('already', p); sys.exit()
assert 'function resTxt(' in s, 'run sim_patch_phil.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# ---------- season snapshot ----------
rep("  function resumeData() {", r"""  function seasonSnap(team) { // fact-based numbers for a season, each with its national rank among FBS teams
    team = team || S.team; const L = Object.keys(S.teams), sum = {};
    for (const t of L) sum[t] = { py: 0, ry: 0, sk: 0, int: 0 };
    for (const o of Object.values((S.aw && S.aw.st) || {})) { const x = sum[o.team]; if (!x) continue; x.py += o.py || 0; x.ry += (o.pos === 'OT' || o.pos === 'IOL' ? 0 : o.ry || 0) + (o.qry || 0); x.sk += o.sk || 0; x.int += o.dint || 0; }
    const g = (t) => Math.max(1, TM(t).w + TM(t).l), val = {
      ppg: (t) => TM(t).pf / g(t), papg: (t) => TM(t).pa / g(t), py: (t) => sum[t].py / g(t), ry: (t) => sum[t].ry / g(t), sk: (t) => sum[t].sk, int: (t) => sum[t].int,
      off: (t) => t === team && team === S.team ? myStrength().off : TM(t).off, def: (t) => t === team && team === S.team ? myStrength().def : TM(t).def };
    const low = { papg: 1, def: 1 }, played = L.filter((t) => TM(t).w + TM(t).l > 0), out = { g: TM(team).w + TM(team).l, n: played.length };
    if (!out.g) return null;
    for (const [k, f] of Object.entries(val)) { const v = f(team); out[k] = +v.toFixed(1); out[k + 'Rk'] = played.filter((t) => (low[k] ? f(t) < v : f(t) > v)).length + 1; }
    if (S.phase !== 'regular') try { const cr = classRanks(); if (cr && cr.mine) out.cls = cr.mine; } catch (e) {} // class rank only once the season is done
    return out;
  }
  const snapTxt = (x) => !x ? '' : [`${x.ppg} pts/g (No. ${x.ppgRk})`, `${x.papg} allowed (No. ${x.papgRk})`, `offense No. ${x.offRk}, defense No. ${x.defRk}`].join(' · ');
  function snapLong(x) {
    if (!x) return ''; const o = (v, rk, w) => `${v}${w} (No. ${rk})`;
    return `Offense: ${o(x.ppg, x.ppgRk, ' pts/g')}, ${o(Math.round(x.py), x.pyRk, ' pass yds/g')}, ${o(Math.round(x.ry), x.ryRk, ' rush yds/g')}; rated No. ${x.offRk}. Defense: ${o(x.papg, x.papgRk, ' pts/g allowed')}, ${o(x.sk, x.skRk, ' sacks')}, ${o(x.int, x.intRk, x.int === 1 ? ' INT' : ' INTs')}; rated No. ${x.defRk}.${x.cls ? ` Recruiting class No. ${x.cls}.` : ''} Ranks among ${x.n} FBS teams.`;
  }
  let PFFU = null;
  function pffUnits(team) { // private build: snap-weighted real 2026 PFF grades by unit and room, ranked nationally
    if (!window.__DYNPFF__ || typeof pffOf !== 'function') return null;
    if (!PFFU) { PFFU = {}; const room = { QB: 'QB', RB: 'RB', WR: 'WR', TE: 'TE', OT: 'OL', IOL: 'OL', EDGE: 'DL', DT: 'DL', LB: 'LB', CB: 'DB', S: 'DB' };
      for (const [t, R0] of Object.entries(RR)) { const acc = {};
        for (const r of R0) { const rm = room[r[1]]; if (!rm) continue; const f = pffOf(t, r[1], r[3]); if (!f || f[1] < 100) continue;
          for (const k of [rm, ['QB', 'RB', 'WR', 'TE', 'OL'].includes(rm) ? 'Offense' : 'Defense']) { const a = acc[k] || (acc[k] = [0, 0]); a[0] += f[0] * f[1]; a[1] += f[1]; } }
        PFFU[t] = Object.fromEntries(Object.entries(acc).map(([k, [w, sn]]) => [k, w / sn])); }
    }
    const me = PFFU[team]; if (!me) return null; const out = {};
    for (const k of ['Offense', 'Defense', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB']) { if (me[k] == null) continue; const all = Object.values(PFFU).map((u) => u[k]).filter((v) => v != null);
      out[k] = { g: +me[k].toFixed(1), rk: all.filter((v) => v > me[k]).length + 1, n: all.length }; }
    return out;
  }
  function resumeData() {""")
rep("S.hist.unshift({ year: S.year, team: S.team, w: T.w, l: T.l, cw: T.cw, cl: T.cl, rank: rankOf(S.team), result, conf, champion: P.champion });",
    "S.hist.unshift({ year: S.year, team: S.team, w: T.w, l: T.l, cw: T.cw, cl: T.cl, rank: rankOf(S.team), result, conf, champion: P.champion, st: (() => { try { return seasonSnap(); } catch (e) { return null; } })() });")

# ---------- résumé document ----------
rep("    const lvl = P ? ({ none: '', walk: 'Walk-on'",
    r"""    const seasons = D.H.slice().sort((a, b) => b.year - a.year).map((h) => ({ h, x: h.st }));
    if (S.phase !== 'offseason' && !D.H.some((h) => h.year === S.year)) { let x = null; try { x = seasonSnap(); } catch (er) {} const T = TM(S.team); seasons.unshift({ h: { year: S.year, team: S.team, w: T.w, l: T.l, cw: T.cw, cl: T.cl, rank: rankOf(S.team), now: 1 }, x }); }
    const best = (k) => seasons.filter((r) => r.x).sort((a, b) => a.x[k] - b.x[k])[0];
    { const bo = best('ppgRk'), bd = best('papgRk'); if (bo && bo.x.ppgRk <= 40) sum.push(`best scoring offense No. ${bo.x.ppgRk} (${bo.h.year}, ${bo.x.ppg} pts/g)`); if (bd && bd.x.papgRk <= 40) sum.push(`best scoring defense No. ${bd.x.papgRk} (${bd.h.year}, ${bd.x.papg} allowed)`); }
    const seasonL = seasons.map(({ h, x }) => `<div class="cv-job"><div><span><b>${h.year}</b> · ${e(h.team)} · ${h.w}-${h.l}${h.cw + h.cl ? ` (${h.cw}-${h.cl} conf.)` : ''}${h.rank ? ` · ${h.now ? 'ranked' : 'final rank'} No. ${h.rank}` : ''}${h.now ? ' · so far' : ''}</span><span class="cv-yr">${e(resTxt(h) || (h.now ? 'in progress' : ''))}</span></div><div class="cv-sub">${x ? e(snapLong(x)).replace(' Defense:', '<br>Defense:').replace(' Recruiting class', '<br>Recruiting class') : h.now ? 'No games played yet.' : ''}</div></div>`).join('') + (seasons.some(({ h, x }) => !x && !h.now) ? '<p class="cv-sub" style="margin-top:4px"><i>Detailed season stats are saved for seasons finished after Dec 9, 2026.</i></p>' : '');
    const pffL = []; for (const j of D.jobs) { if (j.y0 > 2026 || j.y1 < 2026) continue; const u = pffUnits(j.team); if (!u) continue;
      const f = (k) => u[k] ? `${k} ${u[k].g} (No. ${u[k].rk} of ${u[k].n})` : '';
      pffL.push(`<div class="cv-job"><div><span><b>${e(j.team)}</b>, 2026 · ${e(cap(j.role))}</span></div><div class="cv-sub">${[f('Offense'), f('Defense')].filter(Boolean).join(' · ')}</div><div class="cv-sub">Rooms: ${['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'].map(f).filter(Boolean).join(' · ')}</div></div>`); }
    const lvl = P ? ({ none: '', walk: 'Walk-on'""")
rep("${sec('Coaching experience', exp)}${sec('Highlights', ul(hl))}",
    "${sec('Coaching experience', exp)}${sec('Season by season', seasonL)}${pffL.length ? sec('🔒 PFF unit grades (real 2026 season)', '<p class=\"cv-sub\">Snap-weighted PFF grades of players with 100+ snaps, ranked among FBS teams. PFF grades exist for the real 2026 season only.</p>' + pffL.join('')) : ''}${sec('Highlights', ul(hl))}")

# ---------- in-game résumé panel: one fact line under each season ----------
rep("<span class=\"o\">${h.w}-${h.l}${resTxt(h) ? ' · ' + esc(resTxt(h)) : ''}</span></div>`).join('')}",
    "<span class=\"o\">${h.w}-${h.l}${resTxt(h) ? ' · ' + esc(resTxt(h)) : ''}</span></div>${h.st ? `<div class=\"hint\" style=\"margin:0 0 4px 8px\">${esc(snapTxt(h.st))}</div>` : ''}`).join('')}")

# ---------- player cards: PFF goes with Stats ----------
rep("      ${pffBlock(p)}<div class=\"h3\">Attributes</div>", "      <div class=\"h3\">Attributes</div>")
rep("${p.hon && p.hon.length ? `<p>🏅 ${p.hon.map(esc).join(' · ')}</p>` : ''}`; }",
    "${p.hon && p.hon.length ? `<p>🏅 ${p.hon.map(esc).join(' · ')}</p>` : ''}${pffBlock(p)}`; }")
rep("    if (mine) {\n      { const o = S.aw && S.aw.st['me|' + p.id];",
    "    if (!mine) { const pb = pffBlock(p); if (pb) h += `<div class=\"h3\">📊 Stats</div>${pb}`; }\n    if (mine) {\n      { const o = S.aw && S.aw.st['me|' + p.id];")
rep("<span class=\"hint\">(${o.g} games)</span>", "<span class=\"hint\">(${o.g} game${o.g === 1 ? '' : 's'})</span>")
# Coaching experience: one summary line per job (the seasons are listed in Season by season)
rep("${j.res.length > 1 || (j.res[0] && resTxt(j.res[0])) ? `<div class=\"cv-seasons\">${j.res.slice().sort((a, b) => a.year - b.year).map((h) => `<div><span class=\"cv-y\">${h.year}</span><span class=\"cv-r\">${h.w}-${h.l}</span><span>${e(resTxt(h))}</span></div>`).join('')}</div>` : ''}",
    "${(() => { const R0 = j.res, ct = R0.filter((h) => h.conf).length, nt = R0.filter((h) => /national champ/i.test(h.result || '')).length, po = R0.filter(isPlayoffYr).length, bo = R0.filter(isBowlYr), bw = bo.filter((h) => /won/i.test(h.result)).length;"
    " const L = [nt ? `${nt} national title${nt > 1 ? 's' : ''}` : '', ct ? `${ct} conference title${ct > 1 ? 's' : ''}` : '', po ? `${po} playoff trip${po > 1 ? 's' : ''}` : '', bo.length ? `bowls ${bw}-${bo.length - bw}` : ''].filter(Boolean);"
    " return L.length ? `<div class=\"cv-sub\">${e(L.join(' · '))}</div>` : ''; })()}")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
