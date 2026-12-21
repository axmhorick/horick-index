  /*LIFE*/
  // 📅 The real college football year, in Dynasty (Dec 21, 2026). Adds the beats the calendar already had room for:
  // • 📺 College GameDay: every week the show picks the biggest game. If it's yours: a home win lifts the fans and every
  //   recruit watching; a loss on that stage stings. The home tab shows where the show is each week.
  // • 🏆 Heisman watch on Home (top five, who's rising, your players highlighted).
  // • 📺 Tuesday night: once the committee starts ranking (late October) you get the reveal: the top 12, who moved,
  //   and whether you're in, on the bubble or out.
  // • 🌸 Spring: the spring game (full scrimmage, recruiting showcase or controlled) and draft season: combine numbers,
  //   pro day and draft night for every player you send to the NFL.
  // • ☀️ Summer: conference media days (the preseason prediction for your league and what you say at the podium) and
  //   the fall-camp count against the 105-man roster limit.
  const LF = () => (S.lf = S.lf || { gd: {}, hz: {}, cfp: {}, log: [] });
  const lfHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const lfRnd = (s) => (lfHash(s) % 10000) / 10000;

  // ---- 📺 College GameDay ----
  function lfGdPick() {
    if (S.phase !== 'regular') return null; const L = LF(), key = S.year + ':' + S.wi;
    if (L.gd[key] !== undefined) return L.gd[key];
    let best = null, bs = -1;
    for (const g of currentGames() || []) {
      if (g.res) continue; const ra = rankOf(g.a), rh = rankOf(g.h); if (!ra || !rh) continue;
      const v = (ra <= 25 ? 26 - ra : 0) + (rh <= 25 ? 26 - rh : 0) + (ra <= 25 && rh <= 25 ? 14 : 0) + ((() => { try { return rivalOf(g.a, g.h) ? 8 : 0; } catch (e) { return 0; } })()) + (g.n ? 2 : 0) + lfRnd(g.a + g.h + S.year) * 3;
      if (v > bs) { bs = v; best = { a: g.a, h: g.h, n: !!g.n }; }
    }
    // the show doesn't go back to the same campus twice in a row
    const last = L.gd[S.year + ':' + (S.wi - 1)]; if (best && last && last.h === best.h && bs < 40) best = null;
    L.gd[key] = best; return best;
  }
  function lfGame(gm) { // after your game
    const L = LF(), pk = L.gd[S.year + ':' + S.wi]; if (!pk || !gm || !gm.res || ![pk.a, pk.h].includes(S.team) || !(gm.a === pk.a && gm.h === pk.h)) return;
    const won = (() => { try { const r = gm.res, me = gm.h === S.team ? r[1] : r[0], op = gm.h === S.team ? r[0] : r[1]; return me > op; } catch (e) { return null; } })(); if (won == null) return;
    const home = gm.h === S.team && !gm.n;
    if (S.fans) S.fans.mood = clamp(S.fans.mood + (won ? (home ? 5 : 4) : -4), 0, 100);
    let n = 0; if (S.rec && S.rec.board) for (const p of S.rec.board) if (p.st === 'open' && (p.mi || 0) > 0) { p.mi = clamp((p.mi || 0) + (won ? (p.stars >= 4 ? 3 : 2) : -1), 0, 100); n++; }
    if (S.prog && won) S.prog.boost = clamp(S.prog.boost + 2, 0, 100);
    S.news.unshift(won ? `📺 College GameDay ${home ? 'came to town' : 'was there'} and ${S.team} delivered. ${n} recruit${n === 1 ? '' : 's'} on your board saw it.` : `📺 A loss in front of the College GameDay crowd. The fans and ${n} recruits on your board noticed.`);
    L.log.unshift({ y: S.year, w: S.wi + 1, k: 'gd', won });
  }
  function lfGdCard() {
    const pk = lfGdPick(); if (!pk) return '';
    const mine = [pk.a, pk.h].includes(S.team), site = pk.n ? 'a neutral site' : pk.h;
    const rk = (t) => { const r = rankOf(t); return r && r <= 25 ? `#${r} ` : ''; };
    return `<div class="lf-gd${mine ? ' mine' : ''}"><div class="lf-gdl"><b>College GameDay</b><span>Week ${S.wi + 1}</span></div><div class="lf-gdm">${bdg(pk.a, 26)}<div><b>${esc(rk(pk.a) + pk.a)} at ${esc(rk(pk.h) + pk.h)}</b><span>${mine ? (pk.h === S.team && !pk.n ? '🎉 The show is coming to your campus. Win and every recruit on your board hears about it.' : '📺 The show is at your game. A win on that stage moves the needle with recruits and fans.') : `The show is live from ${esc(site)}.`}</span></div>${bdg(pk.h, 26)}</div></div>`;
  }

  // ---- 🏆 Heisman watch ----
  function lfHeisman() {
    let R = []; try { R = race(5) || []; } catch (e) { return ''; } if (!R.length) return '';
    const L = LF(), key = S.year + ':' + S.wi, prev = L.hz.prev && L.hz.prevY === S.year ? L.hz.prev : {};
    if (L.hz.key !== key) { L.hz.prev = L.hz.cur || {}; L.hz.prevY = L.hz.curY || S.year; L.hz.cur = {}; R.forEach((o, i) => { L.hz.cur[o.k] = i + 1; }); L.hz.curY = S.year; L.hz.key = key; }
    const P = L.hz.prev || {};
    return `<div class="lf-hz"><div class="lf-hd"><b>🏆 Heisman watch</b><span>after week ${S.wi}</span></div>${R.map((o, i) => { const was = P[o.k], mv = was ? was - (i + 1) : null, me = o.team === S.team;
      let st = ''; try { st = statTxt(o); } catch (e) {}
      return `<div class="lf-hr${me ? ' me' : ''}" style="--c:${bcCol(o.team)}"><em>${i + 1}</em><div><b>${esc(o.n || o.name || '')}</b><span>${esc(o.pos || '')} · ${esc(o.team)}${st ? ' · ' + esc(String(st).replace(/<[^>]*>/g, '').slice(0, 70)) : ''}</span></div><i class="${mv > 0 ? 'up' : mv < 0 ? 'dn' : ''}">${mv == null ? 'NEW' : mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : '–'}</i></div>`; }).join('')}</div>`;
  }

  // ---- 📺 Tuesday night: the committee's reveal ----
  function lfCfp() {
    try { if (!cmteOut() || S.phase !== 'regular') return ''; } catch (e) { return ''; }
    const L = LF(), key = S.year + ':' + S.wi, O = committee().slice(0, 25);
    if (L.cfp.key !== key) { L.cfp.prev = L.cfp.cur || null; L.cfp.cur = O.slice(); L.cfp.key = key; }
    const prev = L.cfp.prev && L.cfp.prev.length ? L.cfp.prev : null, me = O.indexOf(S.team) + 1;
    const line = me && me <= 12 ? ['✅ You\'re in the field', 'ok'] : me && me <= 16 ? ['😬 First four out', 'watch'] : ['❌ Outside looking in', 'risk'];
    const row = (t, i) => { const was = prev ? prev.indexOf(t) + 1 : 0, mv = was ? was - (i + 1) : null; return `<div class="lf-cr${t === S.team ? ' me' : ''}${i === 11 ? ' cut' : ''}" style="--c:${bcCol(t)}"><em>${i + 1}</em>${bdg(t, 18)}<b>${esc(t)}</b><span>${(() => { const T = TM(t); return T ? T.w + '-' + T.l : ''; })()}</span><i class="${mv > 0 ? 'up' : mv < 0 ? 'dn' : ''}">${mv == null ? (prev ? 'NEW' : '') : mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : '–'}</i></div>`; };
    return `<details class="lf-cfp" open><summary class="lf-hd"><b>📺 Tuesday night: the committee's top 25</b><span class="lf-${line[1]}">${line[0]}${me ? ` · No. ${me}` : ''}</span></summary>${O.slice(0, 16).map(row).join('')}<p class="hint" style="margin:4px 0 0">Twelve teams make the playoff. The line marks the cut; seeds depend on conference champions, so your exact spot can still move.</p></details>`;
  }
  function lfHome() {
    if (!S || S.phase === 'offseason' || S.phase === 'review') return '';
    try { lfWarmBoard(); } catch (e) {}
    const a = lfGdCard(), b = lfCfp(), c = lfHeisman();
    if (!a && !b && !c) return '';
    return `<div class="bc-card lf-home"><div class="bc-cht"><b>AROUND THE COUNTRY</b><span>${esc(String(S.year))} · week ${S.wi + 1}</span></div>${a}${b}${c}</div>`;
  }

  // ---- 🌸 spring: spring game + draft season ----
  const LF_SG = { full: ['🏈 Full scrimmage', 'Backups and young players get real reps (a few develop faster), but someone could get hurt'], show: ['🎟️ Recruiting showcase', 'Open the stadium, fireworks, recruits on the sideline: fans and boosters love it; next year\'s board starts warmer'], ctrl: ['🧤 Controlled scrimmage', 'Thud tempo, no tackling to the ground: nobody gets hurt, nothing much learned'] };
  function lfCombine(x) { // combine numbers that fit the position (same numbers every time for the same player)
    const r = (k) => lfRnd(x.n + k + (x.y || S.year)), P = x.pos;
    const base40 = { QB: 4.78, RB: 4.50, WR: 4.46, TE: 4.68, OT: 5.18, IOL: 5.20, EDGE: 4.66, DT: 4.98, LB: 4.62, CB: 4.44, S: 4.50, K: 4.95, P: 4.95 }[P] || 4.7;
    const benchB = { QB: 0, RB: 18, WR: 13, TE: 19, OT: 25, IOL: 27, EDGE: 23, DT: 28, LB: 21, CB: 14, S: 16 }[P] || 0;
    const vertB = { QB: 31, RB: 35, WR: 36, TE: 33, OT: 28, IOL: 27, EDGE: 34, DT: 29, LB: 34, CB: 37, S: 36 }[P] || 30;
    const rd = x.rd || 4, eh = (5 - Math.min(rd, 7)) * 0.012;
    return { f: (base40 - eh + (r('40') - 0.5) * 0.16).toFixed(2), b: benchB ? Math.round(benchB + (r('b') - 0.4) * 8) : null, v: (vertB + (r('v') - 0.4) * 6).toFixed(1), pd: r('pd') < 0.35 ? 'Improved his 40 at pro day' : r('pd') < 0.55 ? 'Strong position drills at pro day' : 'Stood on his combine numbers' };
  }
  function lfDraft() {
    const O = S.offseason; if (!O) return ''; const L = (O.draft || []).slice().sort((a, b) => (a.pick || a.rd * 40) - (b.pick || b.rd * 40)); if (!L.length) return `<div class="gm lf-dn"><b>🏈 Draft season</b><p class="hint">No one from your roster heard his name called this year. NFL scouts were at your pro day anyway; development shows up on draft boards.</p></div>`;
    const tot = ((S.res && S.res.nfl) || []).filter((x) => !x.team || x.team === S.team).length;
    return `<div class="gm lf-dn"><div class="lf-hd"><b>🏈 Draft season: combine, pro day, draft night</b><span>${L.length} drafted · ${tot} in your time here</span></div>
      <div class="lf-dt"><div class="lf-dth"><span>Pick</span><span>Player</span><span>40</span><span>Bench</span><span>Vert</span></div>${L.map((x) => { const c = lfCombine(x);
        return `<div class="lf-dtr"><span class="lf-pk">R${x.rd}${x.pick ? `<small>#${x.pick}</small>` : ''}</span><span><b>${esc(x.n)}</b><small>${esc(x.pos)} → ${esc(x.team || 'NFL')} · ${esc(c.pd)}</small></span><span>${c.f}</span><span>${c.b == null ? '–' : c.b}</span><span>${c.v}"</span></div>`; }).join('')}</div>
      <p class="hint" style="margin:6px 0 0">Every pick goes on your recruiting pitch: prospects who want an NFL pipeline hear about these names.</p></div>`;
  }
  function lfSpring() {
    const L = LF(), cur = (L.sg && L.sg.y === S.year && L.sg.k) || 'ctrl';
    return lfDraft() + `<div class="gm lf-sg"><div class="lf-hd"><b>🌸 Spring game</b><span>${L.sg && L.sg.y === S.year && L.sg.done ? 'played' : 'pick the format'}</span></div>${Object.entries(LF_SG).map(([k, [t, d]]) => `<label class="pick"><input type="radio" name="lfsg" data-lfsg="${k}" ${cur === k ? 'checked' : ''}> <b>${t}</b><br><span class="hint">${d}</span></label>`).join('')}<p class="hint" style="margin:4px 0 0">It's played when you move on to summer.</p></div>`;
  }
  function lfSpringApply() {
    const L = LF(); const k = (L.sg && L.sg.y === S.year && L.sg.k) || 'ctrl'; if (L.sg && L.sg.y === S.year && L.sg.done) return;
    L.sg = { y: S.year, k, done: 1 };
    if (k === 'full') {
      const young = S.roster.filter((p) => p.cls <= 2 && p.pos !== 'K' && p.pos !== 'P').sort((a, b) => (b.pa || 0) - (a.pa || 0)).slice(0, 12), up = [];
      for (const p of young) if (lfRnd(p.n + S.year + 'sg') < 0.35) { p.ovr = Math.min(99, p.ovr + 1); up.push(p); }
      const hurt = S.roster.filter((p) => p.pos !== 'K' && p.pos !== 'P' && !p.inj)[Math.floor(lfRnd(S.team + S.year + 'inj') * 60)];
      if (hurt && lfRnd(S.year + 'sgi' + S.team) < 0.3) { hurt.inj = 2; hurt.injNote = 'Hurt in the spring game'; S.news.unshift(`🩹 ${hurt.pos} ${hurt.n} got hurt in the spring game and will miss the start of fall camp.`); }
      S.news.unshift(`🏈 Spring game: a full scrimmage. ${up.length ? up.map((p) => p.pos + ' ' + p.n).slice(0, 3).join(', ') + (up.length > 3 ? ` and ${up.length - 3} more` : '') + ' made the most of the reps (+1).' : 'Nobody broke out.'}`);
    } else if (k === 'show') {
      if (S.fans) S.fans.mood = clamp(S.fans.mood + 3, 0, 100); if (S.prog) { S.prog.boost = clamp(S.prog.boost + 3, 0, 100); S.prog.fund = +(S.prog.fund + 0.15).toFixed(2); }
      L.warm = S.year; S.news.unshift('🎟️ Spring game showcase: a packed stadium, fireworks and a sideline full of recruits. The boosters loved it.');
    } else S.news.unshift('🧤 Spring game: a controlled scrimmage. Everyone walked off healthy.');
  }
  // the showcase warms next year's board when it's built (called from newSeason's recruiting setup)
  function lfWarmBoard() { const L = LF(); if (L.warm !== S.year - 1 && L.warm !== S.year) return; if (!S.rec || !S.rec.board || L.warmed === S.year) return; L.warmed = S.year; for (const p of S.rec.board) if (p.st === 'open') p.mi = clamp((p.mi || 0) + 4, 0, 100); }

  // ---- ☀️ summer: media days + the 105 count ----
  const LF_MD = { embrace: ['🗣️ Embrace the expectations', '"We\'re here to win it all." Boosters and fans buy in; anything short of that hurts more'], humble: ['🙏 One game at a time', 'Nothing to put on a bulletin board; nothing gained either'], chip: ['🔥 Chip on our shoulder', '"Nobody believes in this team." The locker room rallies (chemistry up); the AD wishes you had been quieter'] };
  function lfPredict() {
    const c = confOf(S.team); const L = Object.keys(S.teams).filter((t) => confOf(t) === c);
    const sc = (t) => { const T = S.teams[t]; return (T.r != null ? T.r : T.base || 0) + (rankOf(t) && rankOf(t) <= 25 ? (26 - rankOf(t)) * 0.15 : 0); };
    return { c, L: L.sort((a, b) => sc(b) - sc(a)) };
  }
  function lfSummer() {
    const L = LF(), P = lfPredict(), me = P.L.indexOf(S.team) + 1, cur = (L.md && L.md.y === S.year && L.md.k) || 'humble';
    const n = S.roster.length, lim = 105, pct = Math.min(100, Math.round(n / lim * 100));
    const md = c => c === 'Independent' ? '' : `<div class="gm lf-md"><div class="lf-hd"><b>🎤 ${esc(c)} media days</b><span>Picked to finish <b>${me ? me + (me === 1 ? 'st' : me === 2 ? 'nd' : me === 3 ? 'rd' : 'th') : '—'}</b> of ${P.L.length}</span></div>
      <div class="lf-poll">${P.L.slice(0, 8).map((t, i) => `<span class="${t === S.team ? 'me' : ''}" style="--c:${bcCol(t)}"><em>${i + 1}</em>${bdg(t, 16)}${esc(t)}</span>`).join('')}</div>
      <div class="hint" style="margin:6px 0 2px">At the podium:</div>${Object.entries(LF_MD).map(([k, [t, d]]) => `<label class="pick"><input type="radio" name="lfmd" data-lfmd="${k}" ${cur === k ? 'checked' : ''}> <b>${t}</b><br><span class="hint">${d}</span></label>`).join('')}</div>`;
    return md(P.c) + `<div class="gm lf-105"><div class="lf-hd"><b>✂️ Fall camp roster</b><span>${n} of ${lim}</span></div><div class="lf-meter"><i style="width:${pct}%;background:${n > lim ? '#e74c3c' : n >= lim - 3 ? '#f1c40f' : '#2ecc71'}"></i></div><p class="hint" style="margin:4px 0 0">${n > lim ? `Over the limit: the ${n - lim} lowest-rated walk-ons are cut when camp opens.` : n >= lim - 3 ? 'Right at the limit: every spot counts, and preferred walk-ons wait their turn.' : `${lim - n} open spot${lim - n === 1 ? '' : 's'} under the 105-man limit for walk-ons and late adds.`}</p></div>`;
  }
  function lfSummerApply() {
    const L = LF(); if (L.md && L.md.y === S.year && L.md.done) return; const k = (L.md && L.md.y === S.year && L.md.k) || 'humble';
    L.md = { y: S.year, k, done: 1, pred: lfPredict().L.indexOf(S.team) + 1 };
    if (k === 'embrace') { if (S.fans) S.fans.mood = clamp(S.fans.mood + 3, 0, 100); if (S.prog) S.prog.boost = clamp(S.prog.boost + 3, 0, 100); S.news.unshift(`🗣️ Media days: ${S.coach} says ${S.team} is here to win it all. The fan base is fired up.`); }
    else if (k === 'chip') { try { const R2 = lr(); R2.chem = clamp(R2.chem + 4, 0, 100); } catch (e) {} if (S.ad) S.ad.sec = clamp(S.ad.sec - 1, 0, 100); S.news.unshift(`🔥 Media days: ${S.coach} says nobody believes in ${S.team}. The players loved it.`); }
    else S.news.unshift(`🙏 Media days: ${S.coach} keeps it to one game at a time.`);
    // the 105 limit: cut the lowest-rated walk-ons if over
    const over = S.roster.length - 105;
    if (over > 0) { const cut = S.roster.filter((p) => !p.stars && !p.rl && p.pos !== 'QB').sort((a, b) => a.ovr - b.ovr).slice(0, over); const ids = new Set(cut.map((p) => p.id)); S.roster = S.roster.filter((p) => !ids.has(p.id)); if (cut.length) S.news.unshift(`✂️ Fall camp: ${cut.length} walk-on${cut.length === 1 ? '' : 's'} cut to get to 105.`); }
  }
  // embrace-the-expectations hangover: finishing well below the prediction costs a little job security at season's end
  function lfSeasonEnd() { const L = LF(); if (!L.md || L.md.y !== S.year || L.md.k !== 'embrace' || L.md.settled) return; L.md.settled = 1; const P = lfPredict(), fin = P.L.slice().sort((a, b) => (TM(b).cw - TM(b).cl) - (TM(a).cw - TM(a).cl)).indexOf(S.team) + 1; if (fin > (L.md.pred || 1) + 2 && S.ad) { S.ad.sec = clamp(S.ad.sec - 4, 0, 100); S.news.unshift('🗣️ Those media-days promises came back around: fans and the AD expected more.'); } }

  if (!window.__lfWired) { window.__lfWired = 1; document.addEventListener('change', (ev) => {
    if (!S) return; const L = LF();
    const sg = ev.target.closest('[data-lfsg]'); if (sg) { L.sg = { y: S.year, k: sg.dataset.lfsg }; save(); return; }
    const md = ev.target.closest('[data-lfmd]'); if (md) { L.md = { y: S.year, k: md.dataset.lfmd }; save(); return; }
  }); }
  /*/LIFE*/
