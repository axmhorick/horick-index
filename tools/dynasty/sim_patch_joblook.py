# Dynasty (Dec 10): 🔎 look at a job before you interview or take it. Idempotent. Run on sim.html and on the
# DECRYPTED private sim (then re-encrypt with the same salt).
# Under every job offer (career-mode job market, head coach offers, being fired, a school luring you away) there's a
# "🔎 Look at the job" panel:
#   - Program: conference, home state, prestige, last season's record and poll rank, national ranks for overall
#     rating, offense and defense, stadium capacity, NIL budget, and the salary for this job.
#   - Staff: athletic director, head coach (your boss, or the coach you'd replace), coordinators and the position
#     coach for your group (marking who you'd replace), and any connection you have there.
#   - Roster: the key players (the position group you'd coach, or the whole lineup for a head coach/coordinator),
#     with class and rating.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function jobLook(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function careerOffers(out) {", r"""  function jobLook(t, role, grp) { // 🔎 everything about a job before you take it
    try {
      role = role || 'HC'; const T = TM(t); if (!T) return ''; const L = Object.keys(S.teams), rk = (f, asc) => L.slice().sort((a, b) => asc ? f(a) - f(b) : f(b) - f(a)).indexOf(t) + 1;
      const rRk = rk((x) => TM(x).off - TM(x).def), oRk = rk((x) => TM(x).off), dRk = rk((x) => TM(x).def, true), pr = Math.round(prestigeOf(t)), poll = rankOf(t);
      const tierW = pr >= 85 ? 'blue blood' : pr >= 72 ? 'power program' : pr >= 58 ? 'solid program' : pr >= 45 ? 'mid-level program' : 'rebuilding program';
      const row = (k, v) => `<div class="arow"><span>${k}</span><span style="text-align:right">${v}</span></div>`;
      const gp = T.w + T.l; let h = `<div class="attrs">${row('Program', `${esc(confOf(t))} · ${esc(stOf(t) || '')} · ${tierW} (prestige ${pr})`)}`
        + row(gp ? 'This season' : 'Last season', gp ? `${T.w}-${T.l}${poll && poll <= 25 ? ` · No. ${poll} in the poll` : ''}` : '—')
        + row('National ranks', `overall No. ${rRk} · offense No. ${oRk} · defense No. ${dRk}`)
        + row('Stadium', `${(capOf(t) || 0).toLocaleString('en-US')} seats`) + row('NIL budget', `${money(nilOf(t))} a year`) + row('Your salary', `${money(jobSal(t, role))} a year`) + '</div>';
      // staff
      const st = (RS[t] && RS[t].st) || [], hc = hcOf(t) || 'Unknown', tag = (x, k) => (x[2] || []).includes(k);
      const want = role === 'POS' ? grp : role, mine = (x) => tag(x, want) || (role === 'POS' && grp === 'DB' && (tag(x, 'CB') || tag(x, 'S')));
      const staffRows = [row('Athletic director', esc(BOSS.ads[t] || 'Not on file')), row('Head coach', role === 'HC' ? `${esc(hc)} <span class="hint">(you'd replace him)</span>` : `${esc(hc)} <span class="hint">(your boss)</span>`)];
      for (const k of ['OC', 'DC', 'ST']) { const x = st.find((y) => tag(y, k)); if (x) staffRows.push(row(({ OC: 'Offensive coordinator', DC: 'Defensive coordinator', ST: 'Special teams' })[k], `${esc(x[0])}${role === k ? ' <span class="hint">(you\'d replace him)</span>' : ''}`)); }
      if (role === 'POS') { const x = st.find((y) => mine(y) && !tag(y, 'OC') && !tag(y, 'DC')) || st.find(mine); staffRows.push(row(`${PGRP[grp] || grp} coach`, x ? `${esc(x[0])} <span class="hint">(you'd replace him)</span>` : 'Open')); }
      const cn = S.car && typeof carConn === 'function' ? carConn(t) : ''; if (cn) staffRows.push(row('Your connection', '🤝 ' + esc(cn)));
      h += `<div class="hint" style="margin-top:6px">👔 Staff</div><div class="attrs">${staffRows.join('')}</div>`;
      // roster: key players
      const stars = (S.aw && S.aw.stars && S.aw.stars[t]) || null; let pl = [];
      if (stars) pl = Object.entries(stars).map(([sl, x]) => ({ sl, n: x.n, pos: x.pos, cls: x.cls, q: x.q }));
      else { const ro = S.year > Y.year ? oppSlots(t) : realSlots(t); pl = Object.entries(ro || {}).map(([sl, x]) => ({ sl, n: x.n, pos: GROUP[sl], cls: null, c: x.c })); }
      const grpOfPos = (ps) => ({ OT: 'OL', IOL: 'OL', EDGE: 'DL', DT: 'DL', CB: 'DB', S: 'DB' })[ps] || ps;
      let show = pl.filter((x) => x.pos !== 'K' && x.pos !== 'P');
      if (role === 'POS') show = show.filter((x) => grpOfPos(x.pos) === grp); else if (role === 'OC') show = show.filter((x) => ['QB', 'RB', 'WR', 'TE', 'OT', 'IOL'].includes(x.pos)); else if (role === 'DC') show = show.filter((x) => ['EDGE', 'DT', 'LB', 'CB', 'S'].includes(x.pos)); else if (role === 'ST') show = pl.filter((x) => x.pos === 'K' || x.pos === 'P');
      if (role === 'POS') { try { const ro = S.year > Y.year ? oppSlots(t) : realSlots(t), qOf = {}; for (const x of pl) if (x.q) qOf[x.n] = x.q; const seen = new Set(), L2 = [];
          for (const [sl, x] of Object.entries(ro || {})) { if (grpOfPos(GROUP[sl]) !== grp) continue; for (const y of [x, x.b, x.t3]) if (y && y.n && !seen.has(y.n)) { seen.add(y.n); L2.push({ n: y.n, pos: GROUP[sl], c: y.c, q: qOf[y.n] }); } }
          if (L2.length) show = L2; } catch (e) {} } // the whole room, starters and backups
      show = show.sort((a, b) => (b.q || 0) - (a.q || 0)).slice(0, role === 'HC' ? 8 : 8);
      const clsT = (x) => x.c || (x.cls ? ['', 'FR', 'SO', 'JR', 'SR'][Math.min(4, x.cls)] : '');
      if (show.length) h += `<div class="hint" style="margin-top:6px">🏈 ${role === 'POS' ? 'Your position group' : role === 'HC' ? 'Key players' : role === 'ST' ? 'Specialists' : 'Your side of the ball'}</div><div class="attrs">${show.map((x) => row(`${esc(x.pos)} ${esc(x.n)}`, `${esc(clsT(x))}${x.q ? ` · ${x.q}` : ''}`)).join('')}</div>`;
      return `<details class="sec" style="margin:0 0 6px"><summary class="hint">🔎 Look at the ${esc(t)} job</summary>${h}</details>`;
    } catch (e) { console.error(e); return ''; }
  }
  function careerOffers(out) {""")
# career job market
rep("${o.fail ? ', went another direction' : ', interview'})</span></button>`).join('')",
    "${o.fail ? ', went another direction' : ', interview'})</span></button>${jobLook(o.team, o.role, o.grp)}`).join('')")
# head coach offers
rep("<button class=\"btn primary\" data-job=\"${esc(S.lure.team)}\" style=\"width:100%\">✍️ Start at ${esc(S.lure.team)}</button></div>`;",
    "<button class=\"btn primary\" data-job=\"${esc(S.lure.team)}\" style=\"width:100%\">✍️ Start at ${esc(S.lure.team)}</button>${jobLook(S.lure.team, 'HC')}</div>`;")
rep("${offers.map((t) => `<button class=\"btn\" data-job=\"${esc(t)}\" style=\"width:100%;margin:4px 0\">✍️ Take the ${esc(t)} job (${esc(confOf(t))})</button>`).join('')}",
    "${offers.map((t) => `<button class=\"btn\" data-job=\"${esc(t)}\" style=\"width:100%;margin:4px 0\">✍️ Take the ${esc(t)} job (${esc(confOf(t))})</button>${jobLook(t, 'HC')}`).join('')}")
rep("<button class=\"btn primary\" data-job=\"${esc(S.lure.team)}\" style=\"width:100%\">✍️ Take the ${esc(S.lure.team)} job</button></div>`;",
    "<button class=\"btn primary\" data-job=\"${esc(S.lure.team)}\" style=\"width:100%\">✍️ Take the ${esc(S.lure.team)} job</button>${jobLook(S.lure.team, 'HC')}</div>`;")
rep("${rv.offers.map((t) => `<button class=\"btn\" data-job=\"${esc(t)}\" style=\"width:100%;margin:4px 0\">✍️ Leave for ${esc(t)} (${esc(confOf(t))})</button>`).join('')}",
    "${rv.offers.map((t) => `<button class=\"btn\" data-job=\"${esc(t)}\" style=\"width:100%;margin:4px 0\">✍️ Leave for ${esc(t)} (${esc(confOf(t))})</button>${jobLook(t, 'HC')}`).join('')}")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
