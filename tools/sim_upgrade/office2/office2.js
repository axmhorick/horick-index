  // ==== 🏢 OFFICE HUB (Dec 18): the Home tab as a coach's office. A wall board (this week, schedule, standings,
  // Top 25, news), desk objects that open the other tabs, a to-do strip, folded drawers for everything else, and a
  // dock pinned to the bottom of every Dynasty tab with the game-day buttons. ====
  let OFV = 'wk'; const OFOPEN = new Set();
  const OF_OBJ = { inbox: ['☎️', 'Phone'], squad: ['📋', 'Roster'], tactics: ['📒', 'Playbook'], recruit: ['🗺️', 'Recruiting'], staff: ['💻', 'Staff'], money: ['💰', 'Budget'], awards: ['🏅', 'Awards'], league: ['📰', 'League'], hist: ['🏆', 'Trophy case'] };
  function ofSafe(f) { try { return f() || ''; } catch (e) { console.error(e); return ''; } }
  function ofMyGame() { const g = currentGames() || []; return g.find((x) => x.a === S.team || x.h === S.team) || null; }
  function ofSched() {
    let h = '';
    S.sched.forEach((wk, i) => {
      const g = myGame(wk), cur = i === S.wi && S.phase === 'regular', lbl = Y.labels[i] ?? i;
      if (!g) { h += `<div class="ofs-c bye${cur ? ' cur' : ''}"><b>${esc(String(lbl))}</b><span>Bye</span><i></i></div>`; return; }
      const L = gameLine(g), at = g.n ? 'vs' : g.h === S.team ? 'vs' : '@';
      let r = '', cls = '';
      if (g.res) { const home = g.h === S.team, my = home ? g.res[1] : g.res[0], th = home ? g.res[0] : g.res[1]; cls = my > th ? ' w' : ' l'; r = `${my > th ? 'W' : 'L'} ${my}-${th}`; }
      else r = (L.proj.split(' · ')[1] || '').replace(' to win', '');
      h += `<div class="ofs-c${cls}${cur ? ' cur' : ''}"${g.bid && S.boxes && S.boxes[g.bid] ? ` data-box="${g.bid}"` : ''}><b>${esc(String(lbl))}</b><span>${at} ${esc(L.opp)}</span><i>${esc(r)}</i></div>`;
    });
    if (S.post) for (const g of [...(S.post.ccg || []), ...(S.post.an ? [S.post.an] : []), ...((S.post.rounds || []).flatMap((x) => x.games)), ...(S.post.bowl ? [S.post.bowl] : [])]) {
      if (g.a !== S.team && g.h !== S.team) continue; const L = gameLine(g); let r = '', cls = '';
      if (g.res) { const home = g.h === S.team, my = home ? g.res[1] : g.res[0], th = home ? g.res[0] : g.res[1]; cls = my > th ? ' w' : ' l'; r = `${my > th ? 'W' : 'L'} ${my}-${th}`; } else r = (L.proj.split(' · ')[1] || '').replace(' to win', '');
      h += `<div class="ofs-c post${cls}"><b>${esc(g.label || 'Post')}</b><span>vs ${esc(L.opp)}</span><i>${esc(r)}</i></div>`;
    }
    return `<div class="ofs">${h}</div><p class="of-tip">Tap a result for the box score.</p>`;
  }
  function ofTop() {
    const o = apOrder().slice(0, 10);
    return `<ol class="of-t25">${o.map((t) => `<li class="${t === S.team ? 'me' : ''}"><span>${esc(t)}</span><i>${esc(recStr(t))}</i></li>`).join('')}</ol><button class="of-more" data-tab="league">Full poll, bracket and results →</button>`;
  }
  function ofWeek(mg) {
    const T = TM(S.team) || { w: 0, l: 0, cw: 0, cl: 0 }, rk = rankOf(S.team);
    const cfp = (() => { try { if (!cmteOut()) return 0; const c = committee().indexOf(S.team) + 1; return c > 0 && c <= 25 ? c : 0; } catch (e) { return 0; } })();
    let h = `<div class="of-rec"><div><b>${T.w}-${T.l}</b><span>Overall</span></div><div><b>${T.cw || 0}-${T.cl || 0}</b><span>${esc(confOf(S.team))}</span></div><div><b>${rk <= 25 ? '#' + rk : 'NR'}</b><span>AP</span></div>${cfp ? `<div><b>#${cfp}</b><span>CFP</span></div>` : ''}</div>`;
    if (mg) {
      const L = gameLine(mg);
      h += `<div class="of-next"><div class="of-k">${esc(stepLabel())}${dateLabel() ? ' · ' + esc(dateLabel()) : ''}</div><div class="of-opp">${esc(L.txt)}</div><div class="of-proj">${mg.res ? resText(mg) + boxBtn(mg) : esc(L.proj)}</div><div class="of-gd">${ofSafe(() => gameDayLine(mg))}</div></div>`;
    } else h += `<div class="of-next"><div class="of-k">${esc(stepLabel() || 'This week')}</div><div class="of-opp">${S.phase === 'regular' ? '💤 Bye week' : S.phase === 'ccg' ? 'No title game for you this year' : S.post && S.post.field && S.post.field.includes(S.team) ? 'Season over' : 'Your season is over: watching the playoff'}</div></div>`;
    return h;
  }
  function ofTodo() {
    const P = S.prog || {}, t = [], n = (S.inbox || []).filter((m) => !m.read).length;
    if (P.event) t.push(['⚠️', 'A decision needs you', 'tab', 'inbox', 1]);
    if (P.press) t.push(['🎤', 'Press conference waiting', 'tab', 'inbox', 1]);
    if (n) t.push(['📥', `${n} new message${n > 1 ? 's' : ''}`, 'tab', 'inbox', 0]);
    try { const Dk = dk(); const open = (Dk.items || []).filter((it) => it.done == null).length; if (open && !isCareer()) t.push(['🗂️', `${open} weekly decision${open > 1 ? 's' : ''}`, 'dr', 'week', 0]); } catch (e) { }
    try { const o = typeof prepOpp === 'function' && prepOpp(); if (o && !(S.prep && S.prep.k === prepKey(o)) && prepCard()) t.push(['🧠', `Prep quiz: ${o}`, 'dr', 'week', 0]); } catch (e) { }
    if (S.lure && !S.lure.now && !S.lure.later && S.phase !== 'regular') t.push(['📞', `${S.lure.team} wants an answer`, 'dr', 'todo', 1]);
    if (!t.length) return `<div class="of-todo none">✅ Nothing waiting on you. Set the week below or sim ahead.</div>`;
    return `<div class="of-todo">${t.map(([ic, tx, k, v, hot]) => `<button class="${hot ? 'hot' : ''}" data-oft="${k}:${v}">${ic} ${esc(tx)}</button>`).join('')}</div>`;
  }
  function ofDr(key, title, sub, body) {
    if (!body || !String(body).trim()) return '';
    return `<details class="of-dr" data-dr="${key}"${OFOPEN.has(key) ? ' open' : ''}><summary><span>${title}</span>${sub ? `<i>${esc(sub)}</i>` : ''}</summary><div class="of-drb">${body}</div></details>`;
  }
  function officeCard() {
    try {
      const col = (D.teams[S.team] && D.teams[S.team].color) || '#1e407c', mg = ofMyGame();
      const H = (S.hist || []).filter((h) => h.team === S.team);
      const titles = H.filter((h) => /National champions/.test(h.result || '')).length, cfp = H.filter((h) => /Playoff|National/.test(h.result || '')).length, bowls = H.filter((h) => /: won/.test(h.result || '')).length;
      const best = H.reduce((m, h) => (h.rank && (!m || h.rank < m) ? h.rank : m), 0);
      const shelf = (titles ? '🏆'.repeat(Math.min(5, titles)) : '') + (cfp ? '🎟️'.repeat(Math.min(4, cfp)) : '') + (bowls ? '🥣'.repeat(Math.min(6, bowls)) : '');
      const role = isCareer() && S.car ? (S.car.role === 'HC' ? 'Head coach' : S.car.role === 'OC' ? 'Offensive coordinator' : S.car.role === 'DC' ? 'Defensive coordinator' : 'Assistant') : 'Head coach';
      const V = [['wk', 'Week'], ['sch', 'Schedule'], ['std', 'Standings'], ['top', 'Top 25'], ['news', 'News']];
      const panes = { wk: ofWeek(mg), sch: ofSafe(ofSched), std: ofSafe(() => confTable(confOf(S.team))), top: ofSafe(ofTop), news: `<ul class="of-news">${(S.news || []).slice(0, 7).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` };
      const n = unread(), tabs = careerTabs().map(([k]) => k);
      const objs = Object.entries(OF_OBJ).filter(([k]) => tabs.includes(k)).map(([k, [ic, t]]) => `<button class="of-obj${k === 'inbox' && n ? ' ring' : ''}" data-tab="${k}"><span>${ic}</span><b>${t}</b>${k === 'inbox' && n ? `<i>${n}</i>` : ''}</button>`).join('');
      return `<div class="of2" style="--tc:${col}">
        <div class="of2-wall">
          <div class="of2-name"><div><b>${esc(S.team)}</b><span>${esc(S.coach)} · ${esc(role)} · ${S.year}</span></div><div class="of2-pen" title="${H.length ? H.length + ' season' + (H.length === 1 ? '' : 's') + ' here' : 'First season here'}${best ? ' · best finish #' + best : ''}">${shelf || '🏈'}</div></div>
          <div class="of2-tv"><div class="of2-tvbar">${V.map(([k, t]) => `<button data-ofv="${k}" class="${OFV === k ? 'on' : ''}">${t}</button>`).join('')}</div>
            ${V.map(([k]) => `<div class="of2-pane${OFV === k ? ' on' : ''}" data-ofp="${k}">${panes[k]}</div>`).join('')}</div>
        </div>
        <div class="of2-desk">${objs}</div>
      </div>`;
    } catch (e) { console.error(e); return ''; }
  }
  function homeTab() {
    const mg = ofMyGame();
    let h = officeCard() + ofTodo();
    h += `<div data-dr-anchor="todo">${ofSafe(lureCard)}</div>`;
    const P = S.prog || {}, W = (() => { try { return wkOn() ? wk() : null; } catch (e) { return null; } })();
    const wkSub = isCareer() ? 'Your weekly plan' : [P.prac ? `Practice: ${({ full: 'full pads', balanced: 'balanced', walk: 'walkthrough' })[P.prac.int] || P.prac.int}` : '', W ? `${(() => { try { return wkTot(); } catch (e) { return ''; } })()} hours planned` : ''].filter(Boolean).join(' · ');
    h += ofDr('week', '📅 Game week & practice', wkSub, ofSafe(() => (isCareer() ? careerWeekUI() : weekUI() + planUI())) + ofSafe(deskCard) + ofSafe(prepCard) + (mg && !mg.res ? '<p class="hint">Coaching uses the setup options below the dynasty card (coach mode, advanced mode, sound). Your depth chart, scheme and injuries carry into the game.</p>' : ''));
    if (S.phase === 'playoff' && S.post) h += ofDr('brk', '🎟️ Playoff bracket', '', ofSafe(bracket));
    const ad = ofSafe(() => `<div><div class="hint">🎯 ${esc(adName())}'s goals: ${S.ad.goals.map((g) => esc(g.t)).join(' · ')}</div><div class="hint">📋 ${esc(offS().n)} offense (${Math.round(S.tac.fo)}% learned) · ${esc(defS().n)} defense (${Math.round(S.tac.fd)}% learned)</div><div class="hint" style="margin:4px 0 2px">🔥 ${isCareer() ? esc(S.car.hc) + "'s job security" : 'Job security'}: ${S.ad.sec}/100${S.ad.sec < 30 ? ' (hot seat)' : ''}</div>${secMeter(S.ad.sec)}</div>`);
    h += ofDr('prog', '🏛️ Your job & program', S.ad ? `Job security ${S.ad.sec}/100${S.ad.sec < 30 ? ' · hot seat' : ''}` : '', ad + ofSafe(awMyLine) + ofSafe(bossCard) + ofSafe(careerCard) + ofSafe(coachLifeCard) + ofSafe(staffRelUI));
    const fo = [projCard, lrCard, rsCard, plannerCard, officeStaffCard].map((f) => ofSafe(f)).join('');
    h += ofDr('fo', '📊 Front office', 'Projection, locker room, redshirts, roster plan', fo);
    h += ofDr('me', '🧢 Coach profile & résumé', '', ofSafe(profCard) + ofSafe(resumeUI));
    return h;
  }
  function ofDock() {
    try {
      const mg = ofMyGame(), T = TM(S.team) || { w: 0, l: 0 }, home = tab === 'home' && view == null && !cview;
      let act;
      if (mg && !mg.res) {
        const L = gameLine(mg), can = isFbs(L.opp) && !(isCareer() && (S.car.role === 'POS' || S.car.role === 'ST'));
        act = (can ? `<button class="btn primary" id="dynPlay">🎮 ${isCareer() ? (S.car.role === 'OC' ? 'Call offense' : 'Call defense') : 'Coach game'}</button>` : `<button class="btn primary" disabled title="${isCareer() ? 'The head coach calls the plays' : 'FCS games are sim only'}">🎮 ${isCareer() ? 'HC calls it' : 'Sim only'}</button>`) + `<button class="btn" id="dynSim">⚡ Sim</button>`;
      } else act = `<button class="btn primary" id="dynAdv">⏭️ ${mg && mg.res ? 'Finish ' + esc(stepLabel().toLowerCase() || 'week') : S.phase === 'regular' ? 'Next week' : 'Sim this round'}</button>`;
      const opp = mg ? (mg.h === S.team ? mg.a : mg.h) : '';
      return `<div class="of-dock" style="--tc:${(D.teams[S.team] && D.teams[S.team].color) || '#1e407c'}"><div class="of-dk-i">${home ? '' : '<button class="of-home" data-tab="home" aria-label="Office">🏢</button>'}<div><b>${esc(dateLabel() || stepLabel() || String(S.year))}</b><span>${T.w}-${T.l}${opp ? (mg.h === S.team || mg.n ? ' · vs ' : ' · at ') + esc(opp) : ''}</span></div></div><div class="of-dk-a">${act}</div></div>`;
    } catch (e) { console.error(e); return ''; }
  }
  document.addEventListener('click', (ev) => {
    if (!S || !ev.target.closest) return;
    const v = ev.target.closest('[data-ofv]');
    if (v) { OFV = v.dataset.ofv; const w = v.closest('.of2'); if (w) { w.querySelectorAll('[data-ofv]').forEach((b) => b.classList.toggle('on', b === v)); w.querySelectorAll('[data-ofp]').forEach((p) => p.classList.toggle('on', p.dataset.ofp === OFV)); } return; }
    const t = ev.target.closest('[data-oft]');
    if (t) {
      const [k, x] = t.dataset.oft.split(':');
      if (k === 'tab') { tab = x; view = null; cview = null; render(); window.scrollTo(0, 0); return; }
      if (x !== 'todo') OFOPEN.add(x); render();
      const el = document.querySelector(x === 'todo' ? '[data-dr-anchor="todo"]' : `details[data-dr="${x}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  document.addEventListener('toggle', (ev) => { const d = ev.target; if (d && d.matches && d.matches('details.of-dr')) { if (d.open) OFOPEN.add(d.dataset.dr); else OFOPEN.delete(d.dataset.dr); } }, true);
