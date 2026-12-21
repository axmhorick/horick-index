  // ==== 📺 BROADCAST PACKAGE (Dec 21): the Dynasty in a TV-broadcast look. Original team badges, a header bar on
  // every tab, a matchup hero card with a storyline, a weekly checklist with "Advance to", a Coach tab (XP, levels,
  // an archetype skill tree with real effects, AD goals, contract, record by season, coaching tree), an ESPN-style
  // league desk, starting-lineup cards, a Stats & Records tab, a cap sheet with raise requests, and after-game
  // win-probability charts with the reasons you won or lost. ====
  // ---- original badges: a shield with the school's initials in its color (never a real logo) ----
  const BC_AB = { 'Texas A&M': 'TAMU', 'Ole Miss': 'MISS', 'Miami': 'MIA', 'Miami (OH)': 'M-OH', 'N. Carolina': 'UNC', 'NC St.': 'NCSU', 'S. Carolina': 'SC', 'W. Virginia': 'WVU', 'Va. Tech': 'VT', 'Ga. Tech': 'GT', 'Boston Coll.': 'BC', 'Notre Dame': 'ND', 'Wake Forest': 'WAKE', 'Texas Tech': 'TTU', 'Kansas St.': 'KSU', 'Iowa St.': 'ISU', 'Oklahoma St.': 'OKST', 'Arizona St.': 'ASU', 'Oregon St.': 'ORST', 'Washington St.': 'WSU', 'Utah St.': 'USU', 'San Diego St.': 'SDSU', 'San Jose St.': 'SJSU', 'Fresno St.': 'FRES', 'Boise St.': 'BSU', 'Colorado St.': 'CSU', 'New Mexico': 'UNM', 'New Mexico St.': 'NMSU', 'Air Force': 'AF', 'Georgia St.': 'GSU', 'Georgia Southern': 'GASO', 'Ga. Southern': 'GASO', 'App. St.': 'APP', 'Appalachian St.': 'APP', 'Coastal Caro.': 'CCU', 'Coastal Carolina': 'CCU', 'Old Dominion': 'ODU', 'James Madison': 'JMU', 'Ball St.': 'BALL', 'Bowling Green': 'BGSU', 'Kent St.': 'KENT', 'N. Illinois': 'NIU', 'W. Michigan': 'WMU', 'E. Michigan': 'EMU', 'C. Michigan': 'CMU', 'Middle Tenn.': 'MTSU', 'W. Kentucky': 'WKU', 'La. Tech': 'LT', 'Louisiana': 'ULL', 'La.-Monroe': 'ULM', 'UL Monroe': 'ULM', 'S. Alabama': 'USA', 'Southern Miss': 'USM', 'Fla. Atlantic': 'FAU', 'FIU': 'FIU', 'North Texas': 'UNT', 'Texas St.': 'TXST', 'Sam Houston': 'SHSU', 'Kennesaw St.': 'KSU', 'Jax. St.': 'JVST', 'Jacksonville St.': 'JVST', 'Missouri St.': 'MOST', 'N. Dakota St.': 'NDSU', 'Delaware': 'DEL', 'Penn St.': 'PSU', 'Ohio St.': 'OSU', 'Michigan St.': 'MSU', 'Florida St.': 'FSU', 'Miss. St.': 'MSST', 'Mississippi St.': 'MSST', 'Michigan': 'MICH', 'Minnesota': 'MINN', 'Nebraska': 'NEB', 'Northwestern': 'NW', 'Wisconsin': 'WIS', 'Washington': 'UW', 'Oregon': 'ORE', 'Georgia': 'UGA', 'Alabama': 'BAMA', 'Tennessee': 'TENN', 'Kentucky': 'UK', 'Florida': 'UF', 'Arkansas': 'ARK', 'Missouri': 'MIZZ', 'Vanderbilt': 'VAN', 'Texas': 'TEX', 'Oklahoma': 'OU', 'Clemson': 'CLEM', 'Louisville': 'LOU', 'Pittsburgh': 'PITT', 'Syracuse': 'CUSE', 'Virginia': 'UVA', 'Duke': 'DUKE', 'California': 'CAL', 'Stanford': 'STAN', 'Arizona': 'ARIZ', 'Colorado': 'COLO', 'Utah': 'UTAH', 'Cincinnati': 'CIN', 'Houston': 'HOU', 'Baylor': 'BAY', 'Kansas': 'KU', 'Illinois': 'ILL', 'Indiana': 'IND', 'Iowa': 'IOWA', 'Maryland': 'MD', 'Purdue': 'PUR', 'Rutgers': 'RUTG', 'Auburn': 'AUB', 'Army': 'ARMY', 'Navy': 'NAVY', 'Memphis': 'MEM', 'Tulane': 'TULN', 'Tulsa': 'TLSA', 'Rice': 'RICE', 'Temple': 'TEM', 'Charlotte': 'CLT', 'E. Carolina': 'ECU', 'East Carolina': 'ECU', 'South Fla.': 'USF', 'USF': 'USF', 'Marshall': 'MRSH', 'Liberty': 'LIB', 'Hawaii': 'HAW', 'Nevada': 'NEV', 'Wyoming': 'WYO', 'Toledo': 'TOL', 'Akron': 'AKR', 'Buffalo': 'BUFF', 'Ohio': 'OHIO', 'Troy': 'TROY', 'Arkansas St.': 'ARST', 'Connecticut': 'UCONN', 'UConn': 'UCONN', 'UMass': 'UMASS', 'Massachusetts': 'UMASS' };
  function bcAb(t) {
    if (BC_AB[t]) return BC_AB[t]; t = String(t || '');
    if (/^[A-Z&]{2,5}$/.test(t)) return t;
    const w = t.replace(/[().]/g, ' ').split(/\s+/).filter(Boolean);
    if (w.length === 1) return w[0].slice(0, 4).toUpperCase();
    const st = /^St$/i.test(w[w.length - 1]); const core = st ? w.slice(0, -1) : w;
    return (core.map((x) => x[0]).join('') + (st ? 'SU' : '')).toUpperCase().slice(0, 4);
  }
  function bcCol(t) { return (D.teams[t] && D.teams[t].color) || (S && S.teams && S.teams[t] && S.teams[t].color) || '#5a6472'; }
  function bcShade(hex, k) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex; const n = parseInt(m[1], 16); const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  function bdg(t, sz) {
    sz = sz || 28; const c = bcCol(t), ab = bcAb(t), fs = ab.length >= 4 ? 21 : ab.length === 3 ? 26 : 32;
    return `<svg class="bdg" width="${sz}" height="${Math.round(sz * 1.12)}" viewBox="0 0 64 72" role="img" aria-label="${esc(t)}"><path d="M32 2 L60 10 V36 C60 54 46 65 32 70 C18 65 4 54 4 36 V10 Z" fill="${bcShade(c, -0.35)}"/><path d="M32 6 L56 13 V36 C56 51 44 61 32 65.5 C20 61 8 51 8 36 V13 Z" fill="${c}"/><path d="M32 6 L56 13 V30 C40 26 24 30 8 38 V13 Z" fill="#fff" opacity=".13"/><path d="M32 9.5 L53 15.5 V36 C53 49 42.5 58 32 62 C21.5 58 11 49 11 36 V15.5 Z" fill="none" stroke="#fff" stroke-width="1.6" opacity=".85"/><text x="32" y="${ab.length >= 4 ? 44 : 46}" text-anchor="middle" font-family="Oswald,Impact,'Arial Narrow',sans-serif" font-weight="800" font-size="${fs}" fill="#fff" stroke="${bcShade(c, -0.5)}" stroke-width="1.2" paint-order="stroke" letter-spacing=".5">${esc(ab)}</text></svg>`;
  }
  // ---- coach XP, levels and the skill tree ----
  const CX_ARCH = {
    mot: ['🔥', 'Motivator', [['Pep talk', 'Team morale +1 every week.'], ['Glue guy', 'Unhappy players (morale under 55) recover +2 a week.'], ["Players' coach", 'Players develop faster.'], ['Big-game aura', 'An edge on both sides of the ball in every game.']]],
    rec: ['📞', 'Recruiter', [['Phone tree', '+6 recruiting hours a week.'], ['Living room', 'New prospects start warmer toward you.'], ['Pipeline', '+6 more recruiting hours a week.'], ['Closer', 'Prospects start warmer still, and in-state kids most of all.']]],
    tac: ['🧠', 'Tactician', [['Film junkie', 'A game-day edge for your offense.'], ['Disguise', 'A game-day edge for your defense.'], ['Install', 'Your schemes are learned faster each week.'], ['Mastermind', 'A bigger edge on both sides of the ball.']]],
  };
  const CX_COST = [1, 1, 2, 2];
  function cx() { if (!S.cx) S.cx = { xp: 0, lvl: 1, pts: 1, own: {}, log: [], sy: 0 }; return S.cx; }
  const cxNeed = (l) => 300 + 120 * l;
  const cxHas = (a, i) => !!(S && S.cx && S.cx.own[a + i]);
  function cxAdd(n, why) {
    const C = cx(); n = Math.round(n); if (!n) return; C.xp += n; C.log.unshift(`+${n} XP · ${why}`); C.log.length = Math.min(C.log.length, 12);
    while (C.xp >= cxNeed(C.lvl)) { C.xp -= cxNeed(C.lvl); C.lvl++; C.pts++; S.news.unshift(`⬆️ Coach level ${C.lvl}! You have ${C.pts} coach point${C.pts > 1 ? 's' : ''} to spend on the Coach tab.`); }
  }
  function cxGame(gm) {
    if (!gm || !gm.res) return; const home = gm.h === S.team, my = home ? gm.res[1] : gm.res[0], th = home ? gm.res[0] : gm.res[1], opp = home ? gm.a : gm.h, rk = rankOf(opp);
    const w = my > th; let x = w ? 150 : 45, why = w ? `win over ${opp}` : `loss to ${opp}`;
    if (w && rk <= 10) { x += 200; why += ' (top 10)'; } else if (w && rk <= 25) { x += 100; why += ' (ranked)'; }
    if (w && rivalOf(S.team, opp)) { x += 75; why += ', rivalry'; }
    if (w && gm.label) { x += 150; why += ', ' + gm.label.replace(/^\W+/, ''); }
    cxAdd(x, why);
  }
  function cxSeason() {
    const C = cx(); if (C.sy === S.year) return; C.sy = S.year;
    let n = 0; for (const g of (S.ad && S.ad.goals) || []) { try { if (goalMet(g)) { n++; cxAdd(300, 'AD goal: ' + g.t); } } catch (e) { } }
    const P = S.post || {}; if ((P.champs || []).includes(S.team)) cxAdd(600, 'conference title');
    if ((P.field || []).includes(S.team)) cxAdd(400, 'made the playoff');
    try { const c = S.rec && S.rec.board ? S.rec.board.filter((p) => p.st === 'me').length : 0; if (c) cxAdd(c * 12, `${c} signees`); } catch (e) { }
  }
  const cxHours = () => (cxHas('rec', 0) ? 6 : 0) + (cxHas('rec', 2) ? 6 : 0);
  const cxDev = () => (cxHas('mot', 2) ? 0.35 : 0);
  function cxAdj() { const a = (cxHas('mot', 3) ? 0.2 : 0) + (cxHas('tac', 3) ? 0.3 : 0); return { off: a + (cxHas('tac', 0) ? 0.25 : 0), def: a + (cxHas('tac', 1) ? 0.25 : 0) }; }
  function cxInterest(board) { const b = (cxHas('rec', 1) ? 3 : 0) + (cxHas('rec', 3) ? 3 : 0); if (!b) return; const st = stOf(S.team); for (const p of board) p.mi = Math.round(clamp(p.mi + b + (cxHas('rec', 3) && p.hs === st ? 3 : 0), 0, 85)); }
  function cxWeek() {
    if (!S.prog) return;
    if (cxHas('mot', 0)) for (const q of S.roster) q.m = clamp((q.m ?? 70) + 1, 5, 100);
    if (cxHas('mot', 1)) for (const q of S.roster) if ((q.m ?? 70) < 55) q.m = clamp(q.m + 2, 5, 100);
    if (cxHas('tac', 2) && S.tac) { S.tac.fo = Math.min(100, (S.tac.fo || 0) + 2); S.tac.fd = Math.min(100, (S.tac.fd || 0) + 2); }
    if (!isAcad(S.team) && S.phase === 'regular') for (const q of S.roster) if (q.ovr >= 80 && value(q) > 1.5 * (q.pay || 0) + 0.05 && !(S.raiseNo && S.raiseNo[q.id] === S.year)) q.m = clamp((q.m ?? 70) - 1, 5, 100); // underpaid stars sour a little each week
  }
  // ---- header bar on every Dynasty tab ----
  function bcJob(v) { return v >= 75 ? ['Safe', '#2ecc71'] : v >= 55 ? ['Stable', '#9bd35a'] : v >= 35 ? ['Warm', '#f1c40f'] : ['Hot seat', '#e74c3c']; }
  function hubHeader() {
    const T = TM(S.team) || { w: 0, l: 0 }, col = bcCol(S.team), C = cx(), sec = S.ad ? S.ad.sec : 60, [jl, jc] = bcJob(sec), rk = rankOf(S.team);
    const role = isCareer() && S.car ? ({ HC: 'Head coach', OC: 'Off. coordinator', DC: 'Def. coordinator', ST: 'ST coordinator', POS: 'Position coach' })[S.car.role] || 'Assistant' : 'Head coach';
    const pay = (() => { try { return isAcad(S.team) ? null : [payroll(), budget()]; } catch (e) { return null; } })();
    return `<div class="bc-hdr" style="--tc:${col}">
      <div class="bc-team"><div class="bc-tb">${bdg(S.team, 40)}</div><div class="bc-tn"><b>${esc(bcAb(S.team))}</b><span>${rk <= 25 ? '#' + rk + ' ' : ''}${esc(S.team)}</span></div><div class="bc-rec">${T.w}-${T.l}</div></div>
      <div class="bc-chips">
        <div class="bc-chip"><i style="background:${jc}">S</i><div><span>${isCareer() ? 'HC job security' : 'Job security'}</span><b>${jl}</b><u><em style="width:${sec}%;background:${jc}"></em></u></div></div>
        ${pay ? `<div class="bc-chip"><i style="background:#1f9d55">$</i><div><span>Payroll / budget</span><b>${money(pay[0])} / ${money(pay[1])}</b></div></div>` : ''}
        <div class="bc-chip" data-tab="coach" role="button"><i style="background:#c9a227;color:#1b1400">◆</i><div><span>Coach pts</span><b>${C.pts}</b></div></div>
        <div class="bc-chip bc-coach" data-tab="coach" role="button"><div><b>${esc(S.coach)}</b><span>${esc(role)} · LVL ${C.lvl}</span></div></div>
      </div></div>`;
  }
  // ---- matchup hero card ----
  function bcStreak(t) { // current streak from this season's results
    const res = []; for (const wk of S.sched) for (const g of wk || []) if (g.res && (g.a === t || g.h === t)) res.push((g.h === t ? g.res[1] > g.res[0] : g.res[0] > g.res[1]) ? 'W' : 'L');
    if (!res.length) return null; const last = res[res.length - 1]; let n = 0; for (let i = res.length - 1; i >= 0 && res[i] === last; i--) n++; return { k: last, n, all: res };
  }
  function bcTag(mg) {
    const opp = mg.h === S.team ? mg.a : mg.h, ra = rankOf(S.team), ro = rankOf(opp), conf = confOf(opp) === confOf(S.team) && confOf(opp) !== 'Independent';
    if (mg.label && /champ|title/i.test(mg.label) && S.phase === 'playoff') return ['NATIONAL', 'TITLE GAME'];
    if (S.phase === 'playoff' && mg.label && /CFP|Playoff|Quarter|Semi|First/i.test(mg.label)) return ['COLLEGE FOOTBALL', 'PLAYOFF'];
    if (mg.label && /Bowl/i.test(mg.label)) return ['BOWL', 'SEASON'];
    if (S.phase === 'ccg') return ['CONFERENCE', 'TITLE GAME'];
    if (rivalOf(S.team, opp)) return ['RIVALRY', 'WEEK'];
    if (ra <= 10 && ro <= 10) return ['TOP-10', 'SHOWDOWN'];
    if (ra <= 25 && ro <= 25) return ['RANKED', 'SHOWDOWN'];
    if (ro <= 25 && ra > 25) return ['GIANT', 'KILLER'];
    const L = gameLine(mg), wp = +((L.proj.match(/(\d+)% to win/) || [])[1] || 50), T = TM(opp) || { w: 0, l: 0 };
    if (ra <= 25 && wp >= 60 && wp <= 78 && T.w > T.l) return ['TRAP', 'GAME?'];
    if (!isFbs(opp)) return ['TUNE-UP', 'GAME'];
    return conf ? ['CONFERENCE', 'CLASH'] : ['NON-CONFERENCE', 'TEST'];
  }
  function bcPreview(mg) {
    const opp = mg.h === S.team ? mg.a : mg.h, me = S.team, Tm = TM(me) || { w: 0, l: 0 }, To = TM(opp) || { w: 0, l: 0 }, sm = bcStreak(me), so = bcStreak(opp), rv = rivalOf(me, opp), x = rv && S.riv && S.riv[opp];
    const where = mg.n ? 'meets' : mg.h === me ? 'hosts' : 'hits the road to take on';
    let a = `${me} (${Tm.w}-${Tm.l}) ${where} ${opp} (${To.w}-${To.l})`;
    if (rv) a += ` in the ${rv.n}` + (x && x.w + x.l ? `, a series you're ${x.w}-${x.l} in` : '');
    a += '.';
    let b = '';
    if (sm && sm.n >= 3) b = sm.k === 'W' ? `${me} has won ${sm.n} straight and wants to keep it rolling.` : `${me} has dropped ${sm.n} in a row and needs a stop to the slide.`;
    else if (sm && sm.all.length >= 2 && sm.all[sm.all.length - 1] !== sm.all[sm.all.length - 2]) b = sm.k === 'W' ? `${me} bounced back last time out and wants to start a new streak.` : `${me} saw a ${sm.all.length - 1 > 1 ? 'winning run' : 'win'} end last time out.`;
    if (so && so.n >= 3) b += ` ${opp} arrives on a ${so.n}-game ${so.k === 'W' ? 'winning' : 'losing'} streak.`;
    if (S.phase === 'regular' && confOf(opp) === confOf(me) && (Tm.cw || 0) + (Tm.cl || 0) > 0) b += ` Conference record on the line: ${Tm.cw}-${Tm.cl}.`;
    return (a + ' ' + b).trim();
  }
  function bcHero(mg) {
    const opp = mg.h === S.team ? mg.a : mg.h, L = gameLine(mg), [t1, t2] = bcTag(mg), Tm = TM(S.team) || { w: 0, l: 0 }, To = TM(opp) || { w: 0, l: 0 };
    const tv = (() => { try { return tvSlot(mg).s; } catch (e) { return ''; } })(), wx = (() => { try { return wxFor(mg).txt; } catch (e) { return ''; } })();
    const rk = (t) => { const r = rankOf(t); return r <= 25 ? `<em>#${r}</em> ` : ''; }, conf = (T) => (T.cw || 0) + (T.cl || 0) ? ` (${T.cw}-${T.cl})` : '';
    const side = (t, T) => `<div class="bc-hs">${bdg(t, 64)}<b>${rk(t)}${esc(bcAb(t))}</b><span>${T.w}-${T.l}${conf(T)}</span></div>`;
    const left = mg.h === S.team ? [opp, To, S.team, Tm] : [S.team, Tm, opp, To];
    let h = `<div class="bc-hero" style="--tc:${bcCol(S.team)};--oc:${bcCol(opp)}"><div class="bc-ht"><span>${t1}</span><b>${t2}</b></div>
      <div class="bc-hm">${dateLabel() ? esc(dateLabel()) + ' · ' : ''}${esc(stepLabel())}${tv ? ' · ' + esc(tv) : ''}${wx ? ' · ' + wx : ''}</div>
      <div class="bc-hv">${side(left[0], left[1])}<div class="bc-at">${mg.n ? 'VS' : 'AT'}</div>${side(left[2], left[3])}</div>`;
    if (mg.res) h += `<div class="bc-hr">${resText(mg)}${boxBtn(mg)}</div>${ofSafe(() => bcWhy(mg))}`;
    else h += `<p class="bc-hp">${esc(bcPreview(mg))}</p><div class="bc-hl">📈 ${esc(L.proj)}</div>${ofSafe(() => bcScout(opp))}`;
    return h + '</div>';
  }
  function bcScout(opp) {
    let r = ''; try { if (wkOn()) r = scoutReport(opp); } catch (e) { r = ''; }
    if (!r) return '';
    return `<details class="bc-sc"><summary>🔍 Scouting report: ${esc(opp)}</summary>${r}<p class="hint">More film hours in your weekly plan unlock more of the report.</p></details>`;
  }
  // ---- after the game: win probability and why ----
  function bcKeep(g, gm) { // called by quickSimMine; keeps a thin win-prob line and the key team stats
    try {
      if (!g || !gm) return; const k = gm.bid || (S.year + '|' + S.phase + '|' + S.wi + '|' + gm.a + '|' + gm.h);
      const H = (g.wph || []).filter((x, i, a) => i % Math.max(1, Math.ceil(a.length / 60)) === 0 || i === a.length - 1).map(([t, p]) => [Math.round(t), +p.toFixed(3)]);
      const st = g.stats || {}, pick = (o) => o ? { pl: o.plays, y: o.yards, ry: o.rushYds, py: o.passYds, to: o.to, sk: o.sacks, fd: o.fd } : null;
      S.gx = S.gx || {}; S.gx[k] = { h: H, home: pick(st.home), away: pick(st.away) };
      const keys = Object.keys(S.gx); if (keys.length > 40) for (const x of keys.slice(0, keys.length - 40)) delete S.gx[x];
      gm.gx = k;
    } catch (e) { console.error(e); }
  }
  function bcWhy(mg) {
    const X = S.gx && mg.gx && S.gx[mg.gx]; if (!X) return '';
    const home = mg.h === S.team, me = home ? X.home : X.away, th = home ? X.away : X.home, won = home ? mg.res[1] > mg.res[0] : mg.res[0] > mg.res[1];
    let svg = '';
    if (X.h && X.h.length > 2) {
      const W = 320, Hh = 90, xs = (t) => 4 + Math.min(t, 3600) / 3600 * (W - 8), ys = (p) => 4 + (1 - (home ? p : 1 - p)) * (Hh - 8);
      const pts = X.h.map(([t, p]) => `${xs(t).toFixed(1)},${ys(p).toFixed(1)}`).join(' ');
      svg = `<svg class="bc-wp" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${Hh / 2}" y2="${Hh / 2}" stroke="#3a4352" stroke-dasharray="3 3"/>${[1, 2, 3].map((q) => `<line x1="${xs(q * 900)}" x2="${xs(q * 900)}" y1="0" y2="${Hh}" stroke="#262d38"/>`).join('')}<polyline points="${pts}" fill="none" stroke="var(--tc)" stroke-width="2.4"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/></svg><div class="bc-wpl"><span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span></div>`;
    }
    const why = [];
    if (me && th) {
      const ypp = (o) => o.pl ? o.y / o.pl : 0, d = ypp(me) - ypp(th);
      if (me.to !== th.to) why.push([Math.abs(me.to - th.to) * 4, (me.to < th.to) === won, `Turnovers ${me.to}-${th.to}`]);
      if (Math.abs(d) >= 0.6) why.push([Math.abs(d) * 5, (d > 0) === won, `${ypp(me).toFixed(1)} yards a play vs ${ypp(th).toFixed(1)}`]);
      if (Math.abs(me.ry - th.ry) >= 60) why.push([Math.abs(me.ry - th.ry) / 20, (me.ry > th.ry) === won, `Rushing ${me.ry}-${th.ry} yards (the line battle)`]);
      if (Math.abs(me.sk - th.sk) >= 2) why.push([Math.abs(me.sk - th.sk) * 2, (me.sk > th.sk) === won, `Sacks ${me.sk}-${th.sk}`]);
      if (Math.abs(me.fd - th.fd) >= 5) why.push([Math.abs(me.fd - th.fd) / 2, (me.fd > th.fd) === won, `First downs ${me.fd}-${th.fd}`]);
    }
    why.sort((a, b) => b[0] - a[0]);
    const L = why.filter((x) => x[1]).slice(0, 3), A = why.filter((x) => !x[1]).slice(0, 1);
    return `<div class="bc-why">${svg ? `<div class="bc-wt">Win probability</div>${svg}` : ''}<div class="bc-wt">${won ? 'Why you won' : 'Why you lost'}</div><ul>${L.map((x) => `<li>${esc(x[2])}</li>`).join('') || '<li>Close across the board: it came down to a few plays.</li>'}${A.map((x) => `<li class="no">In spite of: ${esc(x[2])}</li>`).join('')}</ul></div>`;
  }
  // ---- weekly checklist + Advance to ----
  let BC_BUSY = false;
  function bcActions() {
    const mg = ofMyGame(), P = S.prog || {}, n = (S.inbox || []).filter((m) => !m.read).length, it = [];
    if (mg) it.push([!!mg.res, '🏈', mg.res ? 'Game played' : `Play ${mg.h === S.team || mg.n ? 'vs' : 'at'} ${mg.h === S.team ? mg.a : mg.h}`, mg.res ? '' : 'dock']);
    else if (S.phase === 'regular') it.push([true, '💤', 'Bye week', '']);
    if (P.event) it.push([false, '⚠️', 'A decision needs you', 'tab:inbox']);
    if (P.press) it.push([false, '🎤', 'Press conference', 'tab:inbox']);
    try { if (wkOn()) { const tot = wkTot(), cap = hours(); it.push([tot >= cap - 2, '📅', `Weekly plan (${tot} of ${cap} hours)`, 'dr:week']); } } catch (e) { }
    try { const Dk = dk(), open = (Dk.items || []).filter((x) => x.done == null).length; if ((Dk.items || []).length && !isCareer()) it.push([!open, '🗂️', open ? `${open} weekly decision${open > 1 ? 's' : ''}` : 'Weekly decisions made', 'dr:week']); } catch (e) { }
    try { const o = typeof prepOpp === 'function' && prepOpp(); if (o && prepCard()) it.push([!!(S.prep && S.prep.k === prepKey(o)), '🧠', `Prep quiz: ${o}`, 'dr:week']); } catch (e) { }
    if (S.rec && S.phase === 'regular' && !isCareer()) it.push([!!S.rec.deleg || (S.rec.spentW === S.wi), '🎯', S.rec.deleg ? 'Recruiting (position coaches)' : 'Recruiting', 'tab:recruit']);
    it.push([!n, '📥', n ? `${n} unread message${n > 1 ? 's' : ''}` : 'Inbox clear', 'tab:inbox']);
    if (S.lure && !S.lure.now && !S.lure.later) it.push([false, '📞', `${S.lure.team} wants an answer`, 'dr:todo']);
    const opts = [['wk', 'Next week'], ...(S.phase === 'regular' ? [['reg', 'End of regular season']] : []), ...(['regular', 'ccg'].includes(S.phase) ? [['post', 'Bowls & playoff']] : []), ['end', 'End of season']];
    return `<div class="bc-act"><div class="bc-at2">${esc(stepLabel() || 'This week')}${dateLabel() ? ', ' + esc(dateLabel()) : ''} · ${S.year}</div>
      ${it.map(([ok, ic, t, go]) => `<button class="bc-ai${ok ? ' ok' : ''}"${go && go !== 'dock' ? ` data-oft="${go}"` : ''}${go === 'dock' ? ' data-bcdock="1"' : ''}><span class="bc-ic">${ic}</span><span class="bc-tx">${esc(t)}</span><span class="bc-cb">${ok ? '✓' : ''}</span></button>`).join('')}
      <div class="bc-adv"><span>ADVANCE TO:</span><select id="bcAdvTo">${opts.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select><button class="btn primary" id="bcAdvGo"${BC_BUSY ? ' disabled' : ''}>Go ▸</button></div>
      <p class="hint bc-advh" id="bcAdvMsg">Advancing sims your games. Decisions and press conferences wait for you in the Inbox.</p></div>`;
  }
  async function bcAdvance(to) {
    if (BC_BUSY) return; BC_BUSY = true; const y0 = S.year, ph0 = S.phase, wi0 = S.wi; let n = 0, why = '';
    const done = () => { if (S.year !== y0 || !['regular', 'ccg', 'playoff'].includes(S.phase)) return true; if (to === 'wk') return n >= 1; if (to === 'reg') return S.phase !== 'regular'; if (to === 'post') return S.phase === 'playoff'; return false; };
    const msg = (t) => { const m = document.getElementById('bcAdvMsg'); if (m) m.textContent = t; };
    try {
      while (!done() && n < 40) {
        
        msg(`Simming ${stepLabel() || 'ahead'}…`); await new Promise((r) => setTimeout(r, 30));
        recMsg = ''; advance(); n++;
      }
    } catch (e) { console.error(e); why = 'something went wrong; your progress is saved'; }
    BC_BUSY = false; save(); render(); window.scrollTo(0, 0);
    if (why) S.news.unshift(`⏸️ Stopped advancing: ${why}.`); else if (n > 1) S.news.unshift(`⏩ Advanced ${n} steps.${S.prog && S.prog.event ? ' A decision is waiting for you in the Inbox.' : ''}`);
  }
  // ---- Coach tab ----
  function coachTab() {
    const C = cx(), T = TM(S.team) || { w: 0, l: 0 }, need = cxNeed(C.lvl), pc = Math.round(C.xp / need * 100), sec = S.ad ? S.ad.sec : 60, [jl, jc] = bcJob(sec);
    const H = (S.hist || []).filter((h) => !S.car || !(S.car.hist || []).some((c) => c.year === h.year && c.team === h.team && c.role !== 'head coach'));
    const mine = H.filter((h) => h.team === S.team), rw = mine.reduce((a, h) => a + h.w, 0) + T.w, rl = mine.reduce((a, h) => a + h.l, 0) + T.l;
    const role = isCareer() && S.car ? roleTxt() : 'Head coach';
    let h = `<div class="bc-card bc-ch" style="--tc:${bcCol(S.team)}"><div class="bc-chn"><span>${esc(role)} · ${esc(S.team)}</span><b>${esc(S.coach)}</b><i>${T.w}-${T.l} this season · LVL ${C.lvl}${S.prof ? ' · ' + esc(PROF_TYPES[S.prof.type][0]) : ''}</i></div>
      <div class="bc-chs"><div><span>Job security</span><b style="color:${jc}">${sec}%</b></div><div><span>Contract</span><b>${S.contract ? S.contract.yrs + ' yr' + (S.contract.yrs === 1 ? '' : 's') : '—'}</b></div><div><span>Salary</span><b>${S.contract ? money(S.contract.sal) : '—'}</b></div><div><span>Coach pts</span><b>${C.pts}</b></div></div>
      <div class="bc-xp"><div><span>Coach XP</span><b>${C.xp.toLocaleString('en-US')} / ${need.toLocaleString('en-US')}</b></div><u><em style="width:${pc}%"></em></u><i>${(need - C.xp).toLocaleString('en-US')} XP to level ${C.lvl + 1}</i></div></div>`;
    // skill tree
    h += `<div class="bc-card"><div class="bc-cht"><b>COACH ABILITIES</b><span>${C.pts} point${C.pts === 1 ? '' : 's'} to spend</span></div><div class="bc-tree">${Object.entries(CX_ARCH).map(([a, [ic, nm, L]]) => `<div class="bc-arch"><div class="bc-an">${ic} ${nm}</div>${L.map(([t, d], i) => { const own = cxHas(a, i), can = !own && (i === 0 || cxHas(a, i - 1)) && C.pts >= CX_COST[i], lock = !own && !(i === 0 || cxHas(a, i - 1));
        return `<button class="bc-perk${own ? ' own' : can ? ' can' : ''}${lock ? ' lock' : ''}" data-cxbuy="${a}${i}"${own || !can ? ' disabled' : ''}><b>${own ? '✓' : lock ? '🔒' : CX_COST[i] + ' pt'}</b><span>${t}</span><i>${d}</i></button>`; }).join('')}</div>`).join('')}</div>
      <p class="hint">Earn XP by winning (more for ranked opponents, rivals and postseason games), hitting AD goals, winning your conference, making the playoff and signing recruits. Each level gives a coach point. Perks stack with your coach profile.</p>${C.log.length ? `<details class="sec"><summary>Recent XP</summary><ul class="news">${C.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}</div>`;
    // AD expectations
    if (S.ad) h += `<div class="bc-card"><div class="bc-cht"><b>AD EXPECTATIONS</b><span>${S.ad.goals.filter((g) => { try { return goalMet(g); } catch (e) { return false; } }).length} of ${S.ad.goals.length} on track</span></div>
      <div class="bc-js"><span>Fired</span><u><em style="width:${sec}%;background:${jc}"></em></u><span>Safe</span></div>
      ${S.ad.goals.map((g) => { let ok = false; try { ok = goalMet(g); } catch (e) { } return `<div class="bc-goal${ok ? ' ok' : ''}"><span class="bc-cb">${ok ? '✓' : ''}</span><span>${esc(g.t)}</span><b>+300 XP</b></div>`; }).join('')}
      <p class="hint">Goals are judged at the end of the season. Meeting them raises job security; missing them lowers it.</p></div>`;
    // record by season
    const yrs = mine.map((x) => [x.year, x.w, x.l]).concat([[S.year, T.w, T.l]]).slice(-10), mx = Math.max(12, ...yrs.map((y) => y[1] + y[2]));
    h += `<div class="bc-card"><div class="bc-cht"><b>RECORD SINCE HIRED</b><span>${mine.length + 1} season${mine.length ? 's' : ''} at ${esc(S.team)}</span></div><div class="bc-rs"><div class="bc-rb">${rw}-${rl}</div><div class="bc-bars">${yrs.map(([y, w, l]) => `<div class="bc-bar${y === S.year ? ' now' : ''}"><i>${w}-${l}</i><em style="height:${Math.max(3, w / mx * 100)}%"></em><span>${y}</span></div>`).join('')}</div></div></div>`;
    h += ofSafe(() => { const t = treeUI(); return t ? `<div class="bc-card"><div class="bc-cht"><b>COACHING TREE</b><span>Your former assistants</span></div>${t}</div>` : ''; });
    h += `<div class="bc-links"><button class="btn" data-tab="tactics">📋 Schemes & playbook</button><button class="btn" data-oft="dr:me">🧢 Profile & résumé</button><button class="btn" data-tab="stats">📊 Stats & records</button></div>`;
    return h;
  }
  // ---- ESPN-style league desk (top of the League tab) ----
  function bcTicker() {
    const G = (currentGames() || []).filter((g) => isFbs(g.a) && isFbs(g.h)).map((g) => [Math.min(rankOf(g.a), rankOf(g.h)) - (g.a === S.team || g.h === S.team ? 99 : 0), g]).sort((a, b) => a[0] - b[0]).slice(0, 10).map((x) => x[1]);
    if (!G.length) return '';
    const row = (t, sc, win) => `<div class="bc-tkr${win ? ' w' : ''}">${bdg(t, 18)}<span>${rankOf(t) <= 25 ? `<em>${rankOf(t)}</em> ` : ''}${esc(bcAb(t))}</span><b>${sc}</b></div>`;
    return `<div class="bc-tick"><div class="bc-tkl">${esc(stepLabel() || '')}</div>${G.map((g) => { const r = g.res, aw = r && r[0] > r[1], hw = r && r[1] > r[0], Ta = TM(g.a) || { w: 0, l: 0 }, Th = TM(g.h) || { w: 0, l: 0 };
      return `<div class="bc-tg${g.a === S.team || g.h === S.team ? ' me' : ''}" style="--a:${bcCol(g.a)};--h:${bcCol(g.h)}">${row(g.a, r ? r[0] : `${Ta.w}-${Ta.l}`, aw)}${row(g.h, r ? r[1] : `${Th.w}-${Th.l}`, hw)}</div>`; }).join('')}</div>`;
  }
  function bcEspn() {
    let h = bcTicker();
    const top = apOrder().slice(0, 25), cf = (() => { try { return cmteOut() ? committee().slice(0, 25) : null; } catch (e) { return null; } })(), L = cf || top;
    h += `<div class="bc-grid"><div class="bc-card"><div class="bc-cht"><b>${cf ? 'CFP' : 'AP'} TOP 25</b><span>${cf ? 'Committee' : 'Media poll'}</span></div><ol class="bc-t25">${L.map((t, i) => `<li class="${t === S.team ? 'me' : ''}" style="--c:${bcCol(t)}"><em>${i + 1}</em>${bdg(t, 26)}<span>${esc(t)}</span><b>${esc(recStr(t))}</b></li>`).join('')}</ol></div>`;
    // playoff projection: the top 12 as seeded today
    const F = (cf || top).slice(0, 12);
    h += `<div><div class="bc-card"><div class="bc-cht"><b>PLAYOFF PICTURE</b><span>If the season ended today</span></div><div class="bc-po">${[[4, 11], [5, 10], [6, 9], [7, 8]].map(([a, b]) => F[a] && F[b] ? `<div class="bc-pm"><div>${bdg(F[b], 22)}<em>${b + 1}</em> ${esc(bcAb(F[b]))}</div><span>at</span><div>${bdg(F[a], 22)}<em>${a + 1}</em> ${esc(bcAb(F[a]))}</div></div>` : '').join('')}</div><div class="bc-bye">Byes: ${F.slice(0, 4).map((t, i) => `<span>${bdg(t, 20)} ${i + 1}. ${esc(bcAb(t))}</span>`).join('')}</div><p class="hint">Simplified: the real field reserves spots for the top conference champions.</p></div>`;
    const R = (() => { try { return race(5); } catch (e) { return []; } })();
    h += `<div class="bc-card"><div class="bc-cht"><b>PLAYER OF THE YEAR WATCH</b><span>${R.length ? 'Leaders' : 'Starts after week 2'}</span></div>${R.map((o, i) => `<div class="bc-hw" style="--c:${bcCol(o.team)}"><em>${i + 1}</em>${bdg(o.team, 24)}<div><b>${esc(o.n)}</b><span>${esc(o.pos)} · ${esc(o.team)} · ${esc(statTxt(o))}</span></div></div>`).join('')}</div>`;
    const NW = (S.news || []).filter((x) => !x.includes(S.team) && /[A-Z]/.test(x)).slice(0, 4);
    if (NW.length) h += `<div class="bc-card"><div class="bc-cht"><b>AROUND THE LEAGUE</b><span>Storylines</span></div>${NW.map((x) => `<div class="bc-story">${esc(x)}</div>`).join('')}</div>`;
    try { const B = (S.rec && S.rec.board || []).filter((p) => p.st === 'me').sort((a, b) => (a.rank || 9999) - (b.rank || 9999)).slice(0, 6); if (B.length) h += `<div class="bc-card"><div class="bc-cht"><b>RECRUITING BOARD</b><span>Your commits</span></div><table class="bc-rt"><tr><th>Rank</th><th>Pos</th><th>Name</th><th>Stars</th><th>St</th></tr>${B.map((p) => `<tr><td>${p.rank || '—'}</td><td>${esc(p.pos)}</td><td>${esc(p.n)}</td><td class="bc-st">${'★'.repeat(p.stars || 0)}<i>${'★'.repeat(Math.max(0, 5 - (p.stars || 0)))}</i></td><td>${esc(p.hs || '')}</td></tr>`).join('')}</table></div>`; } catch (e) { }
    return h + '</div></div>';
  }
  // ---- starting lineup cards (top of the Squad tab) ----
  function bcOvrC(v) { return v >= 85 ? '#2ecc71' : v >= 78 ? '#9bd35a' : v >= 70 ? '#f1c40f' : v >= 62 ? '#e67e22' : '#e74c3c'; }
  function bcLineup() {
    let d; try { d = depth(); } catch (e) { return ''; }
    const OFF = ['QB', 'RB', 'WR1', 'WR2', 'SLOT', 'TE', 'LT', 'LG', 'C', 'RG', 'RT'], DEF = ['EDGE', 'DT', 'DT2', 'EDGE2', 'LB', 'LB2', 'CB1', 'CB2', 'NB', 'S', 'S2'];
    const slots = (L) => L.filter((s) => d[s]).map((s) => [s, d[s].st]);
    const all = Object.keys(d).map((s) => d[s].st).filter(Boolean), avg = all.length ? Math.round(all.reduce((a, p) => a + p.ovr, 0) / all.length) : 0;
    const card = ([s, p]) => p ? `<button class="bc-pc" data-pf="${p.id}"><span>${esc(s === 'SLOT' ? 'WR' : s.replace(/\d$/, ''))} #${esc(String(p.num || ''))}</span><b>${esc(p.n.split(' ').slice(-1)[0])}</b><em style="background:${bcOvrC(p.ovr)}">${p.ovr}</em></button>` : `<div class="bc-pc empty"><span>${esc(s)}</span><b>—</b></div>`;
    let O = slots(OFF), Dd = slots(DEF); if (!O.length) { const ks = Object.keys(d); O = ks.slice(0, 11).map((s) => [s, d[s].st]); Dd = ks.slice(11, 22).map((s) => [s, d[s].st]); }
    let off = '', def = ''; try { off = offS().n; def = defS().n; } catch (e) { }
    return `<div class="bc-card bc-lu"><div class="bc-lh"><div><span>Offense</span><b>${esc(off)}</b></div><div><span>Defense</span><b>${esc(def)}</b></div><div><span>Starters OVR</span><b style="color:${bcOvrC(avg)}">${avg}</b></div></div>
      <div class="bc-cht"><b>STARTING OFFENSE</b></div><div class="bc-pcs">${O.map(card).join('')}</div><div class="bc-cht"><b>STARTING DEFENSE</b></div><div class="bc-pcs">${Dd.map(card).join('')}</div></div>`;
  }
  // ---- Stats & Records tab ----
  let BC_LT = 'py';
  function statsTab() {
    const T = TM(S.team) || { w: 0, l: 0, pf: 0, pa: 0 }, g = Math.max(1, T.w + T.l), so = (() => { try { return sideRank('off'); } catch (e) { return null; } })(), sd = (() => { try { return sideRank('def'); } catch (e) { return null; } })();
    const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    let h = `<div class="bc-sb" style="--tc:${bcCol(S.team)}">${bdg(S.team, 34)}<div><b>${esc(S.team)}</b><span>${esc(stepLabel() || String(S.year))} · ${T.w}-${T.l}</span></div><div><span>Offense</span><b>${so ? ord(so.rk) : '—'}</b></div><div><span>Pts/G</span><b>${(T.pf / g).toFixed(1)}</b></div><div><span>Defense</span><b>${sd ? ord(sd.rk) : '—'}</b></div><div><span>Pts allowed</span><b>${(T.pa / g).toFixed(1)}</b></div></div>`;
    const K = [['py', 'Pass'], ['ry', 'Rush'], ['recy', 'Rec'], ['tk', 'Tackles'], ['sk', 'Sacks'], ['dint', 'INT']];
    const A = awList().filter((o) => o.g), top = (L) => L.slice().sort((a, b) => (b[BC_LT] || 0) - (a[BC_LT] || 0)).filter((o) => o[BC_LT]).slice(0, 5);
    const lead = (L, me) => `<div class="bc-lt">${K.map(([k, t]) => `<button data-bclt="${k}" class="${BC_LT === k ? 'on' : ''}">${t}</button>`).join('')}</div>${top(L).map((o, i) => `<div class="bc-hw" style="--c:${bcCol(o.team)}"><em>${i + 1}</em>${bdg(o.team, 22)}<div><b>${o.team === S.team && o.pid ? `<a class="pf" data-pf="${o.pid}">${esc(o.n)}</a>` : esc(o.n)}</b><span>${esc(o.pos)} · ${esc(o.team)}</span></div><strong>${Math.round(o[BC_LT] || 0).toLocaleString('en-US')}</strong></div>`).join('') || '<p class="hint">No games yet.</p>'}`;
    h += `<div class="bc-grid"><div class="bc-card"><div class="bc-cht"><b>NATIONAL LEADERS</b></div>${lead(A)}</div><div class="bc-card"><div class="bc-cht"><b>${esc(bcAb(S.team))} LEADERS</b></div>${lead(A.filter((o) => o.team === S.team))}</div></div>`;
    // coach stats
    const H = S.hist || [], mine = H.filter((x) => x.team === S.team), sum = (L) => L.reduce((a, x) => [a[0] + x.w, a[1] + x.l], [0, 0]);
    const [tw, tl] = sum(mine), [cw, cl] = sum(H), riv = Object.values(S.riv || {}).reduce((a, x) => [a[0] + x.w, a[1] + x.l], [0, 0]);
    const bw = H.filter((x) => /bowl|Bowl/.test(x.result || '') && /won/i.test(x.result || '')).length, bl = H.filter((x) => /bowl|Bowl/.test(x.result || '') && /lost/i.test(x.result || '')).length;
    h += `<div class="bc-card"><div class="bc-cht"><b>COACH STATS</b><span>${esc(S.coach)}</span></div><div class="bc-cs"><div><span>Record at ${esc(bcAb(S.team))}</span><b>${tw + T.w}-${tl + T.l}</b></div><div><span>Career record</span><b>${cw + T.w}-${cl + T.l}</b></div><div><span>Vs rivals</span><b>${riv[0]}-${riv[1]}</b></div><div><span>Bowl record</span><b>${bw}-${bl}</b></div><div><span>This season</span><b>${T.w}-${T.l}</b></div><div><span>Coach level</span><b>${cx().lvl}</b></div></div></div>`;
    // record book
    const RB = S.rb || { s: {}, c: {} }, rbRow = (o, k) => o[k] ? `<div class="pl">${esc(RB_KEYS[k])}<span class="o">${o[k].v.toLocaleString('en-US')} · ${esc(o[k].n)} (${o[k].y})</span></div>` : '';
    const rbs = Object.keys(RB_KEYS).map((k) => rbRow(RB.s, k)).join(''), rbc = Object.keys(RB_KEYS).map((k) => rbRow(RB.c, k)).join('');
    h += `<div class="bc-grid"><div class="bc-card"><div class="bc-cht"><b>RECORDS</b><span>Since you arrived</span></div>${rbs ? '<div class="h3">Single season</div>' + rbs : ''}${rbc ? '<div class="h3">Career</div>' + rbc : ''}${rbs || rbc ? '' : '<p class="hint">Records are set at the end of each season.</p>'}</div>`;
    // trophy room
    const tro = [];
    for (const x of mine) { if (/National champions/.test(x.result || '')) tro.push(['🏆', `${x.year} national champions`]); if (x.conf) tro.push(['🥇', `${x.year} conference champions`]); if (/Bowl/.test(x.result || '') && /won/i.test(x.result || '')) tro.push(['🥣', `${x.year}: ${x.result}`]); }
    for (const r of Object.values(S.riv || {})) if (r.w) tro.push([r.e || '🏆', `${r.n}: won ${r.w} time${r.w > 1 ? 's' : ''}`]);
    for (const a of S.awHist || []) if (a.coy === S.team) tro.push(['🧢', `${a.y} Coach of the Year`]);
    h += `<div class="bc-card bc-tr"><div class="bc-cht"><b>TROPHY ROOM</b><span>${tro.length} piece${tro.length === 1 ? '' : 's'}</span></div>${tro.length ? `<div class="bc-trs">${tro.map(([e, t]) => `<div><span>${e}</span><b>${esc(t)}</b></div>`).join('')}</div>` : '<p class="hint">Empty shelves for now. Win something.</p>'}</div></div>`;
    return h;
  }
  // ---- cap sheet with raise requests (top of the Finances tab) ----
  function bcCap() {
    if (isAcad(S.team)) return '';
    const B = budget(), rc = revCap(), P = payroll(), room = B - P, pct = Math.min(100, P / Math.max(B, 0.1) * 100);
    const L = S.roster.filter((p) => (p.pay || 0) > 0 || p.ovr >= 78).map((p) => ({ p, v: value(p), pay: p.pay || 0 })).sort((a, b) => b.pay - a.pay);
    const asks = S.roster.filter((q) => q.ovr >= 80 && value(q) > 1.5 * (q.pay || 0) + 0.05 && !(S.raiseNo && S.raiseNo[q.id] === S.year)).sort((a, b) => value(b) - value(a)).slice(0, 4);
    const tag = (x) => x.pay > x.v * 1.35 ? '<i class="bc-ov">Overpaid</i>' : x.v > x.pay * 1.5 ? '<i class="bc-un">Bargain</i>' : '';
    return `<div class="bc-card"><div class="bc-cht"><b>CAP SHEET</b><span>Rev-share cap ${money(rc)} · your budget ${money(B)}</span></div>
      <div class="bc-capm"><u><em style="width:${pct}%;background:${room < 0 ? '#e74c3c' : '#2ecc71'}"></em></u><div><span>Payroll <b>${money(P)}</b></span><span>${room >= 0 ? 'Room' : 'Over by'} <b>${money(Math.abs(room))}</b></span></div></div>
      ${asks.length ? `<div class="h3">💬 Raise requests</div>${asks.map((q) => `<div class="bc-ask"><div><b>${esc(q.n)}</b> <span class="hint">${esc(q.pos)} · ${q.ovr} OVR · paid ${money(q.pay || 0)}, worth ${money(value(q))}</span></div><div><button class="btn" data-bcraise="${q.id}">Pay ${money(value(q))}</button><button class="btn" data-bcnoraise="${q.id}">Not now</button></div></div>`).join('')}<p class="hint">Underpaid stars lose a little morale every week until you pay them or tell them no (a no costs morale once, and unhappy players are likelier to hit the portal).</p>` : ''}
      <details class="sec"><summary>💰 Top of the payroll: pay vs market value</summary><table class="bc-rt"><tr><th>Player</th><th>Pos</th><th>OVR</th><th>Pay</th><th>Market</th><th></th></tr>${L.slice(0, 15).map((x) => `<tr><td>${esc(x.p.n)}</td><td>${esc(x.p.pos)}</td><td>${x.p.ovr}</td><td>${money(x.pay)}</td><td>${money(x.v)}</td><td>${tag(x)}</td></tr>`).join('')}</table></details></div>`;
  }
  document.addEventListener('click', (ev) => {
    if (!S || !ev.target.closest) return;
    const b = ev.target.closest('[data-cxbuy],[data-bclt],[data-bcraise],[data-bcnoraise],#bcAdvGo,[data-bcdock]'); if (!b) return;
    if (b.id === 'bcAdvGo') { const v = (document.getElementById('bcAdvTo') || {}).value || 'wk'; if (v === 'wk') { recMsg = ''; busyOn('advance'); advance(); render(); busyOff(); } else bcAdvance(v); return; }
    if (b.dataset.bcdock) { const d = document.querySelector('.of-dock'); if (d) { d.scrollIntoView({ behavior: 'smooth', block: 'end' }); d.classList.add('bc-flash'); setTimeout(() => d.classList.remove('bc-flash'), 1200); } return; }
    if (b.dataset.bclt) { BC_LT = b.dataset.bclt; render(); return; }
    if (b.dataset.cxbuy) { const C = cx(), a = b.dataset.cxbuy.slice(0, 3), i = +b.dataset.cxbuy.slice(3); if (cxHas(a, i) || C.pts < CX_COST[i] || (i && !cxHas(a, i - 1))) return; C.pts -= CX_COST[i]; C.own[a + i] = 1; S.news.unshift(`🧢 New coach ability: ${CX_ARCH[a][2][i][0]}.`); save(); render(); return; }
    if (b.dataset.bcraise) { const q = byId(+b.dataset.bcraise); if (!q) return; q.pay = value(q); q.m = clamp((q.m ?? 70) + 8, 5, 100); S.news.unshift(`💵 ${q.n} got his raise: ${money(q.pay)} a year.`); save(); render(); return; }
    if (b.dataset.bcnoraise) { const q = byId(+b.dataset.bcnoraise); if (!q) return; S.raiseNo = S.raiseNo || {}; S.raiseNo[q.id] = S.year; q.m = clamp((q.m ?? 70) - 6, 5, 100); S.news.unshift(`🙅 You told ${q.n} there's no raise this year. He isn't happy.`); save(); render(); return; }
  });
