  // ==== 🧠 The program's front office: projections, roster planning, recruiting hit rates, analytics staff & GM,
  // the locker room (chemistry, captains, flare-ups), the redshirt tracker, the weekly install, bowl season ====
  const OFFK_ = ['inside_run', 'outside_run', 'qb_sneak', 'screen', 'short_pass', 'medium_pass', 'deep_pass', 'play_action'];
  const DEFK_ = ['base', 'run_stop', 'blitz', 'cover2', 'prevent'];
  const CALL_LAB = { inside_run: '🏃 Inside run', outside_run: '💨 Outside run', qb_sneak: '💪 QB sneak', screen: '🪤 Screen', short_pass: '⚡ Short pass', medium_pass: '📐 Intermediate', deep_pass: '🚀 Deep shot', play_action: '🎭 Play-action', base: '🧱 Base', run_stop: '🚧 Load the box', blitz: '🔥 Blitz', cover2: '🔒 Two-deep', prevent: '🛑 Prevent' };
  const hasStaff = (k) => !!(S && S.prog && S.prog.staff && S.prog.staff[k]);

  // ---------- 📈 season projection (Monte Carlo) ----------
  let projCache = null;
  function projection(N) {
    const key = `${S.year}|${S.wi}|${S.phase}`; if (projCache && projCache.key === key) return projCache;
    if (S.phase !== 'regular' || !S.sched) return null;
    N = N || 600;
    const teams = Object.keys(S.teams), r = {}; for (const t of teams) r[t] = rating(t);
    const rest = []; for (let w = S.wi; w < S.sched.length; w++) for (const gm of S.sched[w]) if (!gm.res && TM(gm.h) && TM(gm.a) !== undefined) rest.push(gm);
    const games = rest.map((gm) => { const pa = isFbs(gm.a) ? r[gm.a] : -25, ph = isFbs(gm.h) ? r[gm.h] : -25; const p = phi((ph - pa + (gm.n ? 0 : 2.5)) / 14);
      return { h: gm.h, a: gm.a, p, conf: !!gm.conf, sh: 2.2 + Math.max(0, pa + 12) * 0.11, sa: 2.2 + Math.max(0, ph + 12) * 0.11, lh: -2.6 + Math.max(0, pa + 12) * 0.07, la: -2.6 + Math.max(0, ph + 12) * 0.07 }; });
    const base = {}; for (const t of teams) { const T = TM(t); base[t] = { w: T.w, l: T.l, cw: T.cw || 0, cl: T.cl || 0, sor: sor(t) }; }
    const confs = Object.keys(CONF).filter((c) => c !== 'Independent');
    const me = S.team, tally = { wins: {}, ccg: 0, champ: 0, po: 0, bye: 0, bowl: 0 };
    const swing = games.map(() => ({ hw: 0, hpo: 0, aw: 0, apo: 0 }));
    let seed = 99991 + S.wi * 31 + S.year; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let it = 0; it < N; it++) {
      const st = {}; for (const t of teams) st[t] = { w: base[t].w, l: base[t].l, cw: base[t].cw, cl: base[t].cl, sor: base[t].sor };
      const out = new Array(games.length);
      for (let i = 0; i < games.length; i++) { const gm = games[i], hw = rnd() < gm.p; out[i] = hw; const H = st[gm.h], A = st[gm.a];
        if (H) { if (hw) { H.w++; H.sor += gm.sh; } else { H.l++; H.sor += gm.lh; } if (gm.conf) hw ? H.cw++ : H.cl++; }
        if (A) { if (!hw) { A.w++; A.sor += gm.sa; } else { A.l++; A.sor += gm.la; } if (gm.conf) !hw ? A.cw++ : A.cl++; } }
      const champs = [];
      for (const c of confs) { const L = CONF[c].filter((t) => st[t]); if (L.length < 2) continue;
        L.sort((a, b) => { const A = st[a], B = st[b]; return (B.cw / Math.max(1, B.cw + B.cl) - A.cw / Math.max(1, A.cw + A.cl)) || (B.cw - A.cw) || ((r[b] + 1.35 * B.w - 2.1 * B.l) - (r[a] + 1.35 * A.w - 2.1 * A.l)); });
        const [x, y] = L; const xw = rnd() < phi((r[x] - r[y]) / 14), wn = xw ? x : y; champs.push(wn);
        if (x === me || y === me) { tally.ccg++; if (wn === me) tally.champ++; } st[wn].w++; st[wn].sor += 2.2 + Math.max(0, r[xw ? y : x] + 12) * 0.11; }
      const sc = (t) => r[t] * 0.45 + st[t].sor + (champs.includes(t) ? 2.5 : 0);
      const order = teams.filter((t) => st[t]).sort((a, b) => sc(b) - sc(a));
      const ch5 = champs.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, 5), field = ch5.slice();
      for (const t of order) { if (field.length >= 12) break; if (!field.includes(t)) field.push(t); }
      field.sort((a, b) => order.indexOf(a) - order.indexOf(b));
      const inPo = field.includes(me); if (inPo) { tally.po++; if (field.indexOf(me) < 4) tally.bye++; } if (st[me].w >= 6) tally.bowl++;
      tally.wins[st[me].w] = (tally.wins[st[me].w] || 0) + 1;
      for (let i = 0; i < games.length; i++) { const s = swing[i]; if (out[i]) { s.hw++; if (inPo) s.hpo++; } else { s.aw++; if (inPo) s.apo++; } }
    }
    const f = (x) => x / N, ew = Object.entries(tally.wins).reduce((a, [w, n]) => a + w * n, 0) / N;
    const roots = games.map((gm, i) => { const s = swing[i], ph = s.hw ? s.hpo / s.hw : 0, pa = s.aw ? s.apo / s.aw : 0; return { gm, d: ph - pa, ph, pa, mine: gm.h === me || gm.a === me, wk: S.sched.findIndex((W) => W.some((x) => x.h === gm.h && x.a === gm.a)) }; })
      .filter((x) => Math.min(swing[games.indexOf(x.gm)].hw, swing[games.indexOf(x.gm)].aw) >= 20);
    const mine = roots.filter((x) => x.mine).sort((a, b) => a.wk - b.wk), others = roots.filter((x) => !x.mine).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 5);
    projCache = { key, ew, wins: tally.wins, ccg: f(tally.ccg), champ: f(tally.champ), po: f(tally.po), bye: f(tally.bye), bowl: f(tally.bowl), mine, others, N };
    const H = (S.projH = S.projH || {}); const y = (H[S.year] = H[S.year] || []); if (!y.some((x) => x.wi === S.wi)) { y.push({ wi: S.wi, po: +projCache.po.toFixed(3) }); if (y.length > 20) y.shift(); }
    return projCache;
  }
  function projCard() {
    if (isCareer() || S.phase !== 'regular') return '';
    let P = null; try { P = projection(); } catch (e) { console.error(e); return ''; } if (!P) return '';
    const pc = (x) => `${Math.round(x * 100)}%`, H = ((S.projH || {})[S.year] || []);
    const trend = H.length >= 2 ? `<span class="dp-spark">${H.map((x) => `<i style="height:${Math.max(3, Math.round(x.po * 26))}px" title="Week ${x.wi + 1}: ${pc(x.po)}"></i>`).join('')}</span>` : '';
    const wd = Object.entries(P.wins).sort((a, b) => a[0] - b[0]), mx = Math.max(...wd.map((x) => x[1]));
    const nx = P.mine[0];
    return `<details class="dp-card" ${S.dpOpen && S.dpOpen.proj === false ? '' : 'open'} data-dpo="proj"><summary>📈 Season projection <span class="hint">${P.N} simulated seasons</span></summary>
      <div class="dp-odds">${[['Projected wins', P.ew.toFixed(1)], ['Bowl eligible', pc(P.bowl)], ['Title game', pc(P.ccg)], ['Win the conference', pc(P.champ)], ['Make the playoff', pc(P.po)], ['First-round bye', pc(P.bye)]].map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      ${trend ? `<div class="hint">Playoff odds this season ${trend}</div>` : ''}
      <div class="dp-wins">${wd.map(([w, n]) => `<div title="${w} wins: ${pc(n / P.N)}"><i style="height:${Math.round(40 * n / mx)}px"></i><span>${w}</span></div>`).join('')}</div>
      ${nx ? `<div class="hint" style="margin-top:6px">Next: ${esc(nx.gm.a)} at ${esc(nx.gm.h)}. Win it and your playoff odds go to <b>${pc(nx.gm.h === S.team ? nx.ph : nx.pa)}</b>; lose and they drop to <b>${pc(nx.gm.h === S.team ? nx.pa : nx.ph)}</b>.</div>` : ''}
      ${P.others.length && P.po > 0.005 && P.po < 0.995 ? `<div class="h3" style="margin-top:8px">🙏 Who to root for</div>${P.others.map((x) => { const rootH = x.d > 0; return `<div class="dp-row">Week ${x.wk + 1}: <b>${esc(rootH ? x.gm.h : x.gm.a)}</b> over ${esc(rootH ? x.gm.a : x.gm.h)} <span class="hint">(${pc(Math.max(x.ph, x.pa))} vs ${pc(Math.min(x.ph, x.pa))})</span></div>`; }).join('')}` : ''}
    </details>`;
  }

  // ---------- 🗂️ roster planner + 🎯 recruiting hit rates ----------
  const DP_PGRPS = [['QB', ['QB']], ['RB', ['RB']], ['WR', ['WR']], ['TE', ['TE']], ['OL', ['OT', 'IOL', 'OL']], ['DL', ['EDGE', 'DT', 'DL']], ['LB', ['LB']], ['DB', ['CB', 'S']], ['ST', ['K', 'P']]];
  const DP_NEED = { QB: 1, RB: 1, WR: 3, TE: 1, OL: 5, DL: 4, LB: 2, DB: 5, ST: 2 };
  function plannerCard() {
    if (isCareer()) return '';
    const d = depth(), stIds = new Set(Object.values(d).map((x) => x.st && x.st.id).filter(Boolean));
    const leaving = (p) => p.cls >= 4 && !p.rsYr;
    const rows = DP_PGRPS.map(([g, ps]) => { const L = S.roster.filter((p) => ps.includes(p.pos)); const go = L.filter(leaving), stay = L.filter((p) => !leaving(p)).sort((a, b) => b.ovr - a.ovr);
      const stGo = go.filter((p) => stIds.has(p.id)).length, need = DP_NEED[g], nextAvg = stay.slice(0, need).reduce((a, p) => a + p.ovr, 0) / Math.max(1, Math.min(need, stay.length)), nowAvg = L.filter((p) => stIds.has(p.id)).reduce((a, p, _, A) => a + p.ovr / A.length, 0);
      const cliff = stay.length < need || stGo >= Math.ceil(need / 2) || nextAvg < nowAvg - 4;
      return `<div class="dp-pr ${cliff ? 'warn' : ''}"><b>${g}</b><span>${L.length}</span><span>${go.length ? `−${go.length}` : '·'}${stGo ? ` <em>(${stGo} st.)</em>` : ''}</span><span>${Math.round(nowAvg) || '–'} → ${Math.round(nextAvg) || '–'}</span><span>${cliff ? '⚠️ ' + (stay.length < need ? 'short' : 'cliff') : '✅'}</span></div>`; }).join('');
    const pay = payroll(), bud = budget(), cap = revCap();
    // recruiting hit rates: how each star level has turned out in your program
    const H = {}; for (const p of S.roster.filter((x) => x.stars > 0)) { const k = p.stars >= 5 ? '5★' : p.stars === 4 ? '4★' : p.stars === 3 ? '3★' : '2★'; const h = (H[k] = H[k] || { n: 0, st: 0, ovr: 0, pay: 0, up: 0, upn: 0 }); h.n++; h.ovr += p.ovr; h.pay += p.pay || 0; if (stIds.has(p.id)) h.st++; if (p.cls >= 2) { h.up += p.ovr; h.upn++; } }
    const hr = !Object.keys(H).length ? '<p class="hint">Your own recruiting classes show up here once they\u2019re on campus.</p>' : ['5★', '4★', '3★', '2★'].filter((k) => H[k]).map((k) => { const h = H[k], per = h.pay > 0.01 ? h.st / h.pay : null; return `<div class="dp-pr"><b>${k}</b><span>${h.n}</span><span>${Math.round(100 * h.st / h.n)}% start</span><span>avg ${Math.round(h.ovr / h.n)}</span><span>${per != null ? per.toFixed(1) + ' st./$1M' : '–'}</span></div>`; }).join('');
    const best = ['5★', '4★', '3★', '2★'].filter((k) => H[k] && H[k].pay > 0.05 && H[k].n >= 3).sort((a, b) => H[b].st / H[b].pay - H[a].st / H[a].pay)[0];
    return `<details class="dp-card" ${S.dpOpen && S.dpOpen.plan ? 'open' : ''} data-dpo="plan"><summary>🗂️ Roster planner <span class="hint">${S.roster.length}/${ROSTER_MAX} · payroll ${money(pay)} of ${money(bud)}</span></summary>
      <p class="hint">Who's leaving after this season (seniors who've used their redshirt or never had one), and what your starters' average overall looks like next year with who's left. Plan recruiting and the portal around the ⚠️ rows.</p>
      <div class="dp-pr dp-hd"><b>Group</b><span>Players</span><span>Leaving</span><span>Starters now → next</span><span></span></div>${rows}
      <div class="hint" style="margin-top:6px">💵 Payroll ${money(pay)} · budget ${money(bud)} · revenue-sharing cap ${money(cap)}${pay > bud ? ' · <b>over budget</b>' : ''}</div>
      <div class="h3" style="margin-top:10px">🎯 Recruiting hit rates</div><p class="hint">How each recruiting level has turned out on your roster: share who start, average overall, and starters per $1M of NIL. ${best ? `Best value so far: <b>${best}</b>.` : ''}</p>
      <div class="dp-pr dp-hd"><b>Level</b><span>Players</span><span>Starters</span><span>Overall</span><span>Value</span></div>${hr}</details>`;
  }

  // ---------- 🤝 locker room: chemistry, captains, flare-ups ----------
  function lr() { const L = (S.lr = S.lr || { capt: [], chem: 60, ev: null, log: [] }); return L; }
  const leadScore = (p) => (p.per ? p.per.pro + p.per.tmp + p.per.loy * 0.5 : 30) + Math.min(4, p.cls) * 2 + (p.ovr - 60) / 6;
  function chemTarget() {
    const L = lr(), R0 = S.roster; if (!R0.length) return L.chem;
    const st = new Set(Object.values(depth()).map((x) => x.st && x.st.id).filter(Boolean)), core = R0.filter((p) => st.has(p.id));
    const mor = R0.reduce((a, p) => a + (p.m ?? 70), 0) / R0.length, vol = core.filter((p) => p.per && p.per.tmp <= 6).length, merc = core.filter((p) => p.per && p.per.amb >= 16 && p.per.loy <= 8).length;
    const capt = L.capt.map((id) => byId(id)).filter(Boolean), cl = capt.reduce((a, p) => a + leadScore(p), 0) / Math.max(1, capt.length);
    const T = TM(S.team), form = T ? (T.w - T.l) * 0.6 : 0;
    return clamp(Math.round(52 + (mor - 65) * 0.7 + (capt.length ? (cl - 40) * 0.5 + capt.length * 2 : -5) - vol * 1.5 - merc + form), 20, 95);
  }
  function chemCalc() { const L = lr(); L.chem = Math.round(L.chem + (chemTarget() - L.chem) * 0.35); return L.chem; } // weekly drift toward where the room is heading
  const chemAdj = () => (S && S.lr ? clamp((S.lr.chem - 60) / 40, -1, 1) : 0);
  function lrWeek(mg) {
    if (isCareer() || !mg) return; const L = lr(); chemCalc();
    if (!L.ev && R() < 0.09) { const vol = S.roster.filter((p) => p.per && p.per.tmp <= 7 && !L.capt.includes(p.id)).sort((a, b) => b.ovr - a.ovr)[0], cap = L.capt.map((id) => byId(id)).filter(Boolean)[0];
      if (vol) L.ev = { pid: vol.id, cap: cap ? cap.id : null, t: pickOne(['blew up at a teammate in the film room', 'skipped a team meeting', 'got into it with a coach at practice', 'posted a cryptic message after the game']) }; }
  }
  function lrCard() {
    if (isCareer()) return '';
    const L = lr(), tgt = chemTarget();
    const capt = L.capt.map((id) => byId(id)).filter(Boolean), cand = S.roster.filter((p) => !L.capt.includes(p.id) && p.cls >= 2).sort((a, b) => leadScore(b) - leadScore(a)).slice(0, 6);
    const ev = L.ev && byId(L.ev.pid);
    const chemTxt = L.chem >= 75 ? 'Tight-knit: they play for each other' : L.chem >= 60 ? 'Solid' : L.chem >= 45 ? 'Some cracks' : 'Fractured: it will cost you in close games';
    return `<details class="dp-card" ${S.dpOpen && S.dpOpen.lr === false ? '' : 'open'} data-dpo="lr"><summary>🤝 Locker room <span class="hint">chemistry ${L.chem} ${tgt > L.chem + 1 ? '↗' : tgt < L.chem - 1 ? '↘' : '→'}</span></summary>
      ${meter2(L.chem)}<div class="hint"><b>${L.chem}/100</b> · ${chemTxt} · heading toward ${tgt} as things stand</div>
      <p class="hint">Chemistry comes from morale, your captains' leadership, volatile and mercenary personalities, and winning. It's worth up to a point of rating every week and more in close fourth quarters.</p>
      ${ev ? `<div class="dp-ev">🔥 <b>${esc(ev.pos)} ${esc(ev.n)}</b> ${esc(L.ev.t)}. How do you handle it?<div class="dp-btns"><button class="btn" data-lre="0">🗣️ Let the captains handle it</button><button class="btn" data-lre="1">🚫 Suspend him a game</button><button class="btn" data-lre="2">🤝 Private talk, move on</button></div></div>` : ''}
      <div class="h3">🅲 Captains ${capt.length}/3</div>${capt.length ? capt.map((p) => `<div class="dp-row">${esc(p.pos)} <b>${esc(p.n)}</b> <span class="hint">${esc(perLabel(p))} · leadership ${Math.round(leadScore(p))}</span> <button class="btn dp-sm" data-lrc="-${p.id}">Remove</button></div>`).join('') : '<p class="hint">No captains yet: name up to three. Players vote with their feet on who leads.</p>'}
      ${capt.length < 3 ? `<div class="hint" style="margin-top:6px">Candidates:</div>${cand.map((p) => `<div class="dp-row">${esc(p.pos)} ${esc(p.n)} <span class="hint">${esc(perLabel(p))} · leadership ${Math.round(leadScore(p))}</span> <button class="btn dp-sm" data-lrc="${p.id}">Name captain</button></div>`).join('')}` : ''}
    </details>`;
  }

  // ---------- 🎽 redshirt tracker ----------
  function rsCard() {
    if (isCareer() || !['regular', 'ccg', 'playoff'].includes(S.phase)) return '';
    const L = S.roster.filter((p) => p.cls === 1 && !p.rs).sort((a, b) => (b.gp || 0) - (a.gp || 0) || b.ovr - a.ovr).slice(0, 14); if (!L.length) return '';
    const stIds = new Set(Object.values(depth()).map((x) => x.st && x.st.id).filter(Boolean));
    return `<details class="dp-card" ${S.dpOpen && S.dpOpen.rs ? 'open' : ''} data-dpo="rs"><summary>🎽 Redshirt tracker <span class="hint">${L.filter((p) => (p.gp || 0) >= 4).length} at the limit</span></summary>
      <p class="hint">Freshmen keep their redshirt if they play 4 games or fewer (a start counts as a game here). 🛡️ Protect keeps a player out of the lineup once he hits 4, so he keeps the year.</p>
      ${L.map((p) => { const gp = p.gp || 0, burn = gp >= 4 && stIds.has(p.id) && !p.rsHold; return `<div class="dp-row ${burn ? 'warn' : ''}">${esc(p.pos)} <b>${esc(p.n)}</b> ${p.ovr} <span class="hint">${gp}/4 games${gp >= 5 ? ' · redshirt gone' : burn ? ' · <b>one more start burns it</b>' : gp >= 4 ? ' · at the limit' : ''}</span> ${gp <= 4 ? `<button class="btn dp-sm" data-rsh="${p.id}">${p.rsHold ? '🛡️ Protected' : 'Protect'}</button>` : ''}</div>`; }).join('')}
    </details>`;
  }

  // ---------- 🧩 the weekly install ----------
  function instMax() { const f = S.prog && S.prog.prac && S.prog.prac.focus === 'fund' ? 1 : 0; return { o: Math.min(8, 5 + f + (sr('OC') >= 80 ? 1 : 0)), d: Math.min(5, 3 + f + (sr('DC') >= 80 ? 1 : 0)) }; }
  function installUI() {
    if (isCareer() || S.phase === 'offseason') return '';
    const I = S.inst, M = instMax();
    const btn = (k, side) => { const on = I && I[side].includes(k); return `<button class="btn dp-chip ${on ? 'on' : ''}" data-ins="${side}:${k}">${CALL_LAB[k]}</button>`; };
    return `<div class="dp-card dp-inst"><div class="h3">🧩 This week's install</div>
      <p class="hint">${I ? `Focused install: <b>${I.o.length}/${M.o}</b> offensive and <b>${I.d.length}/${M.d}</b> defensive calls repped this week. Those run sharper on game day; calls you didn't rep run worse.` : `Full playbook, nothing emphasized. Pick up to ${M.o} offensive and ${M.d} defensive calls to rep this week: they get sharper, the rest get rusty.`} Better coordinators (80+) and a Fundamentals practice focus let you rep more.</p>
      <div class="dp-chips">${OFFK_.map((k) => btn(k, 'o')).join('')}</div><div class="dp-chips">${DEFK_.map((k) => btn(k, 'd')).join('')}</div>
      ${I ? '<button class="btn dp-sm" data-ins="clear">Back to the full playbook</button>' : ''}</div>`;
  }
  function planUI() { let h = ''; try { h = planUI0(); } catch (e) { console.error(e); } try { h += installUI(); } catch (e) { console.error(e); } return h; }

  // ---------- 🧑‍💼 GM: the portal and NIL efficiency ----------
  const portalChance = (p) => clamp(portalChance0(p) + (hasStaff('GM') ? (sr('GM') - 65) * 0.004 : 0), 0, 0.98);
  function resolvePortal() {
    const O = S.offseason;
    if (O && hasStaff('GM') && S.gmAuto && (!O.pickedPortal || !O.pickedPortal.length) && O.portal && O.portal.length) {
      const need = {}; for (const [g, ps] of DP_PGRPS) { const n = S.roster.filter((p) => ps.includes(p.pos) && !(p.cls >= 4 && !p.rsYr)).length; for (const ps1 of ps) need[ps1] = n < DP_NEED[g] * 2; }
      let left = poolLeft(); const pick = [];
      for (const p of O.portal.slice().sort((a, b) => (need[b.pos] ? 6 : 0) + b.ovr - ((need[a.pos] ? 6 : 0) + a.ovr))) { if (pick.length >= 4) break; const c = portalCost(p); if (c <= left) { pick.push(p.id); left -= c; } }
      O.pickedPortal = pick; if (pick.length) S.news.unshift(`🧑‍💼 Your GM ${S.prog.staff.GM.n} worked the portal: ${pick.length} target${pick.length > 1 ? 's' : ''} pursued.`);
    }
    return resolvePortal0();
  }

  // ---------- 🏟️ bowl season: the portal opens during bowl prep ----------
  function selectField() {
    selectField0();
    try {
      if (isCareer()) return; const P = S.post, T = TM(S.team), going = (P.field || []).includes(S.team) || !!P.bowl;
      void going; // (bowl practices already develop young players elsewhere)
      const st = new Set(Object.values(depth()).map((x) => x.st && x.st.id).filter(Boolean)); let n = 0;
      for (const p of S.roster) if (!st.has(p.id) && (p.m ?? 70) < 45 && p.cls <= 3 && R() < 0.5) { p.oo = 1; p.portalEarly = S.year; n++; }
      if (n) S.news.unshift(`🚪 The transfer portal opened during bowl prep: ${n} unhappy backup${n > 1 ? 's' : ''} entered and won't play in the postseason.`);
      void T;
    } catch (e) { console.error(e); }
  }
  function startOffseason() {
    try { const gone = S.roster.filter((p) => p.portalEarly === S.year); if (gone.length) { S.roster = S.roster.filter((p) => p.portalEarly !== S.year); S.news.unshift(`👋 ${gone.length} player${gone.length > 1 ? 's' : ''} who entered the portal during bowl season ${gone.length > 1 ? 'are' : 'is'} gone: ${gone.slice(0, 4).map((p) => p.n).join(', ')}.`); } } catch (e) { console.error(e); }
    return startOffseason0.apply(this, arguments);
  }

  // ---------- 🧑‍💻 front office card: analytics coordinator and GM ----------
  function officeStaffCard() {
    if (isCareer()) return '';
    const an = S.prog.staff.AN, gm = S.prog.staff.GM;
    return `<details class="dp-card" ${S.dpOpen && S.dpOpen.fo ? 'open' : ''} data-dpo="fo"><summary>🧑‍💻 Front office <span class="hint">${an ? 'analytics ' + an.r : 'no analyst'} · ${gm ? 'GM ' + gm.r : 'no GM'}</span></summary>
      <div class="dp-row">📊 <b>Analytics coordinator</b>: ${an ? `${esc(an.n)} (${an.r})` : '<i>vacant</i>'}<div class="hint">Builds your scouting reports and runs the 4th-down and 2-point numbers. Vacant or weak: the reports are thinner and the 4th-down advice is a rough read.</div></div>
      <div class="dp-row">🧑‍💼 <b>General manager</b>: ${gm ? `${esc(gm.n)} (${gm.r})` : '<i>vacant</i>'}<div class="hint">Runs the transfer portal and NIL negotiations: better odds of landing targets.${gm ? ` <label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-gma ${S.gmAuto ? 'checked' : ''}> Let the GM pick portal targets when I don't</label>` : ''}</div></div>
      <p class="hint">Hire both in Program → Staff (they're on the coaching market like any coordinator).</p></details>`;
  }
  function dynProCards() { let h = ''; for (const f of [projCard, lrCard, rsCard, plannerCard, officeStaffCard]) { try { h += f(); } catch (e) { console.error(e); } } return h; }
  function dynProWeek(mg) { try { lrWeek(mg); } catch (e) { console.error(e); } }

  document.addEventListener('click', (ev) => {
    if (!S || !ev.target.closest) return; const t = ev.target;
    const c = t.closest('[data-lrc]'); if (c) { const L = lr(), v = c.dataset.lrc; if (v.startsWith('-')) L.capt = L.capt.filter((id) => String(id) !== v.slice(1)); else if (L.capt.length < 3) { L.capt.push(+v); const p = byId(+v); if (p) p.m = clamp((p.m ?? 70) + 6, 5, 100); } save(); render(); return; }
    const e2 = t.closest('[data-lre]'); if (e2) { const L = lr(), p = L.ev && byId(L.ev.pid), i = +e2.dataset.lre;
      if (p) { if (i === 0) { const cap = L.capt.length; L.chem = clamp(L.chem + (cap ? 3 : -3), 0, 100); S.news.unshift(cap ? `🅲 Your captains handled ${p.n}. The room's better for it.` : `😬 With no captains, nobody handled ${p.n}. It lingers.`); }
        else if (i === 1) { p.susp = 1; p.m = clamp((p.m ?? 70) - 12, 5, 100); L.chem = clamp(L.chem + 2, 0, 100); S.news.unshift(`🚫 ${p.pos} ${p.n} suspended one game. Message sent.`); }
        else { p.m = clamp((p.m ?? 70) + 4, 5, 100); L.chem = clamp(L.chem - 1, 0, 100); S.news.unshift(`🤝 You talked it out with ${p.n} privately.`); } }
      L.ev = null; save(); render(); return; }
    const r2 = t.closest('[data-rsh]'); if (r2) { const p = byId(+r2.dataset.rsh); if (p) p.rsHold = !p.rsHold; save(); render(); return; }
    const ins = t.closest('[data-ins]'); if (ins) { const v = ins.dataset.ins; if (v === 'clear') S.inst = null; else { const [side, k] = v.split(':'), M = instMax(); S.inst = S.inst || { o: [], d: [] }; const L = S.inst[side]; const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else if (L.length < M[side]) L.push(k); if (!S.inst.o.length && !S.inst.d.length) S.inst = null; } save(); render(); return; }
    const dpo = t.closest('summary') && t.closest('[data-dpo]'); if (dpo) { setTimeout(() => { S.dpOpen = S.dpOpen || {}; S.dpOpen[dpo.dataset.dpo] = dpo.open; save(); }, 0); }
  });
  document.addEventListener('change', (ev) => { if (S && ev.target && ev.target.matches && ev.target.matches('[data-gma]')) { S.gmAuto = ev.target.checked; save(); } });
  window.NNIDYNPRO = {
    isGame: (g) => !!(S && !isCareer() && ['regular', 'ccg', 'playoff'].includes(S.phase) && g && (g.home.name === S.team || g.away.name === S.team)),
    an: () => (hasStaff('AN') ? S.prog.staff.AN.r : 0),
    chem: () => (S && S.lr ? S.lr.chem : 62),
    inst: () => (S && S.inst ? { o: S.inst.o.slice(), d: S.inst.d.slice() } : null),
  };
