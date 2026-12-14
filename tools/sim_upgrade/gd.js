/*GD*/
// 🎧 The No Name Index: game-day coaching layer for the Game Sim (Dynasty games too).
// • Headset: your coordinator suggests a call every snap. He "sims" the options in his head (quick Monte Carlo of
//   this exact situation against what the other side tends to call); a better coordinator thinks it through more
//   and gets it right more often. In Dynasty it is your real OC/DC and his rating.
// • Fatigue: a defense that has been on the field for a long drive wears down (more yards, more big plays).
// • In-game injuries: players get hurt; the backup comes in. The trainer reports and you decide whether he goes
//   back in when cleared (with some re-injury risk) or sits.
// • Replay challenges: challenge an opponent's catch or a fumble you lost. One per game, kept if you win it.
// • Halftime adjustments: see what worked in the first half and pick an offensive and a defensive adjustment for
//   the second half; the other sideline adjusts too.
const NNIGD = (() => {
  const E = SimEngine, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const OADJ = { none: ['➖ Stay the course', 'No change'], run: ['🏃 Lean on the run game', 'Runs a bit better, passes a bit worse'], protect: ['🛡️ Max protect', 'Far fewer sacks, slightly shorter throws'], shots: ['🚀 Push it downfield', 'More big plays, more picks'], quick: ['⚡ Get it out quick', 'Fewer sacks, more completions, fewer big plays'] };
  const DADJ = { none: ['➖ Stay the course', 'No change'], run: ['🧱 Sell out vs the run', 'Stops the run, softer vs the pass'], front: ['🔒 Keep it in front', 'Fewer big plays, more underneath'], heat: ['🔥 Bring more heat', 'More sacks, more big plays allowed'] };
  let me = 'home', cur = null;

  // ---------- engine wrapper: fatigue, halftime adjustments, injuries, snapshot for review ----------
  const baseSnap = E.snap;
  function kindOf(play) { const P = E.OFF_PLAYS[play]; return P ? P.kind : 'run'; }
  E.snap = function (g, play, defCall) {
    const X = g && g._gd;
    if (!X || g.over || g.ko || g.pat) return baseSnap.apply(this, arguments);
    X.snap = save(g);
    const off = g.poss, def = other(off), prev = g._adv;
    const A = Object.assign({ ym: 1, cadd: 0, sackm: 1, intm: 1, bigm: 1 }, prev || {});
    // fatigue: the defense on the field for a long drive
    const n = g.drive && g.drive.side === off ? g.drive.plays : 0;
    if (n >= 7) { A.ym *= 1 + Math.min(0.08, 0.012 * (n - 6)); A.bigm *= 1 + Math.min(0.12, 0.018 * (n - 6)); }
    // halftime adjustments (second half and overtime)
    if (g.qtr >= 3) {
      const ao = (X.adj[off] || {}).o, ad = (X.adj[def] || {}).d, k = play ? kindOf(play) : null;
      if (ao === 'run') { if (k === 'run') A.ym *= 1.05; else if (k === 'pass') A.ym *= 0.98; }
      if (ao === 'protect') { A.sackm *= 0.6; if (k === 'pass') A.ym *= 0.96; A.bigm *= 0.9; }
      if (ao === 'shots') { A.bigm *= 1.2; A.intm *= 1.15; A.cadd -= 0.02; }
      if (ao === 'quick') { A.sackm *= 0.7; A.cadd += 0.03; A.bigm *= 0.85; }
      if (ad === 'run') { if (k === 'run') A.ym *= 0.9; else A.ym *= 1.05; }
      if (ad === 'front') { A.bigm *= 0.75; if (k === 'run') A.ym *= 1.05; else A.cadd += 0.02; }
      if (ad === 'heat') { A.sackm *= 1.3; A.bigm *= 1.12; }
    }
    g._adv = A;
    let e;
    try { e = baseSnap.call(this, g, play, defCall); } finally { g._adv = prev; }
    try { if (e && e.offRole) injuries(g, e); } catch (err) { console.error(err); }
    return e;
  };
  function save(g) {
    const J = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
    return { score: J(g.score), qtr: g.qtr, clock: g.clock, poss: g.poss, ball: g.ball, down: g.down, togo: g.togo, stats: J(g.stats), logLen: g.log.length, pat: J(g.pat), ko: J(g.ko), drive: J(g.drive), over: g.over, halfFlag: g.halfFlag, ot: g.ot, otIdx: g.otIdx, otOrder: J(g.otOrder), calls: J(g.calls), qb2: J(g.qb2) };
  }
  function restore(g, s) { for (const k of Object.keys(s)) if (k !== 'logLen') g[k] = s[k]; g.log.length = s.logLen; }

  // ---------- 🚑 injuries ----------
  const PART = ['ankle', 'knee', 'shoulder', 'hamstring', 'hand', 'head (evaluated for a concussion)', 'hip', 'foot'];
  function injuries(g, e) {
    const X = g._gd, r = g.rng;
    for (const [side, roleF, p] of [[e.side, e.offRole, 0.0042], [other(e.side), e.defRole, 0.0032]]) {
      if (!roleF || r() > p) continue;
      const [role, b] = roleF.split('~'), R = g[side].roster, cur0 = R && R[role]; if (!cur0) continue;
      const hurt = b === 'b' ? cur0.b : b === 'c' ? cur0.t3 : cur0; if (!hurt || !hurt.n) continue;
      const serious = r() < 0.38, part = PART[Math.floor(r() * PART.length)], conc = /concussion/.test(part);
      const inj = { side, role, n: hurt.n, num: hurt.num, part, out: serious || conc, back: g.qtr + 1, hold: false, q: g.qtr, id: X.inj.length };
      if (b) { if (b === 'b') cur0.b = cur0.t3 || cur0.b; else cur0.t3 = null; inj.backup = true; }
      else { R[role] = Object.assign({}, cur0.b || { n: 'Walk-on', num: '', c: '' }, { b: cur0.t3 || null, _orig: cur0 }); }
      X.inj.push(inj);
      g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🚑 ${hurt.num ? '#' + hurt.num + ' ' : ''}${hurt.n} (${g[side].name}) is down with a${/^[aeiou]/.test(part) ? 'n' : ''} ${part} injury. ${inj.out ? 'Out for the game.' : 'Questionable to return.'}` });
    }
  }
  function returns(g) { // cleared players come back at the start of the next quarter unless held out
    const X = g._gd;
    for (const inj of X.inj) {
      if (inj.out || inj.hold || inj.backup || inj.done || g.qtr < inj.back) continue;
      const R = g[inj.side].roster, c = R[inj.role];
      if (c && c._orig) { inj.done = true;
        if (g.rng() < 0.15) { inj.out = true; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🚑 ${inj.n} tried to go back in for ${g[inj.side].name} but aggravated the injury. Done for the day.` }); continue; }
        R[inj.role] = c._orig; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `✅ ${inj.n} is back in for ${g[inj.side].name}.` }); }
    }
  }

  // ---------- 🚩 replay review ----------
  function reviewable(g, e) {
    const X = g._gd; if (!X || !X.snap || me === 'watch' || (X.ch[me] || 0) < 1 || !e || e.reviewed) return null;
    if (e.side !== me && e.res === 'comp' && (e.yards >= 6 || /TOUCHDOWN/.test(e.text || ''))) return { kind: 'catch', p: 0.27, txt: `🚩 Challenge the catch (${Math.round(0.27 * 100)}% of these get overturned)` };
    if (e.side === me && e.res === 'fumble') return { kind: 'fumble', p: 0.36, txt: '🚩 Challenge the fumble: was he down? (~36% overturned)' };
    return null;
  }
  function challenge(g, e, rv) {
    const X = g._gd, s = X.snap, side = e.side, def = other(side);
    const win = g.rng() < rv.p;
    e.reviewed = true;
    if (!win) { X.ch[me] = 0; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🚩 ${g[me].name} challenges. After review, the ruling on the field STANDS. ${g[me].name} is out of challenges.` }); return false; }
    restore(g, s); const S = g.stats[side];
    const ent = Object.assign({}, e, { reviewed: true });
    if (rv.kind === 'catch') {
      ent.res = 'inc'; ent.yards = 0; ent.text = 'Incomplete. (Catch overturned on review.)'; S.plays++; S.att++; g.log.push(ent);
      g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🚩 ${g[me].name} challenges: the ruling is OVERTURNED. Incomplete pass. ${g[me].name} keeps its challenge.` });
      if (g.down === 4) { ent.text += ' Turnover on downs.'; E.tick(g, 7); if (!g.over) E.changePoss(g, def, 100 - g.ball, null); }
      else { g.down += 1; E.tick(g, 7); }
    } else {
      const y = Math.min(99 - g.ball, e.yards || 0), run = /Run|SACKED/.test(e.text || '') && !/Complete/.test(e.text || '');
      ent.res = run ? 'run' : 'comp'; ent.yards = y; ent.text = String(e.text || '').replace(/\s*FUMBLE.*$/, '') + ' (Fumble overturned: he was down.)';
      S.plays++; S.yards += y; if (run) { S.rushAtt++; S.rushYds += y; } else { S.att++; S.comp++; S.passYds += y; } S.to = Math.max(0, S.to);
      g.ball += y; g.log.push(ent);
      g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🚩 ${g[me].name} challenges: OVERTURNED. The runner was down; ${g[me].name} keeps the ball and its challenge.` });
      if (y >= g.togo) { S.fd++; g.down = 1; g.togo = Math.min(10, 100 - g.ball); } else if (g.down === 4) { E.tick(g, 25); if (!g.over) E.changePoss(g, def, 100 - g.ball, null); return true; } else { g.down += 1; g.togo -= y; }
      E.tick(g, 25);
    }
    return true;
  }

  // ---------- 🎧 headset ----------
  function staffRating(g, unit) {
    try { const N = window.NNIDynasty && NNIDynasty.state && NNIDynasty.state(); if (N && N.team && (g.home.name === N.team || g.away.name === N.team)) { const st = N.prog && N.prog.staff && N.prog.staff[unit]; if (st && st.r) return { r: st.r, n: st.n }; } } catch (e) {}
    return { r: 72, n: unit === 'OC' ? 'Your offensive coordinator' : 'Your defensive coordinator' };
  }
  const OFF_LIST = ['inside_run', 'outside_run', 'qb_sneak', 'screen', 'short_pass', 'medium_pass', 'deep_pass', 'play_action'];
  function value(g0, s0, e, off) {
    if (!e) return 0;
    const need = s0.down === 1 ? 0.4 * s0.togo : s0.down === 2 ? 0.6 * s0.togo : s0.togo, y = e.yards || 0;
    let v = (y >= need ? 1 : 0) + Math.max(-0.5, Math.min(0.8, y / 25));
    if (/TOUCHDOWN/.test(e.text || '')) v += 1.5;
    if (e.type === 'turnover' || /INTERCEPTED|FUMBLE|Turnover on downs/.test(e.text || '')) v -= 2;
    if (e.res === 'sack') v -= 0.4;
    return off ? v : -v;
  }
  function think(g) {
    if (!g || g.over || g.ko || g.pat || me === 'watch' || g.down === 4 && g.poss === me) return null;
    const offense = g.poss === me, unit = offense ? 'OC' : 'DC', st = staffRating(g, unit);
    const keep = g.log, kd = g._gd; g.log = keep.slice(-4); g._gd = null;
    let tmpl; try { tmpl = JSON.stringify(g, (k, v) => (typeof v === 'function' ? undefined : v)); } finally { g.log = keep; g._gd = kd; }
    const s0 = { down: g.down, togo: g.togo };
    const cands = offense ? OFF_LIST.filter((k) => k !== 'qb_sneak' || g.togo <= 2) : E.DEF_KEYS.slice();
    const n = Math.max(6, Math.round(st.r / 4));
    const res = cands.map((c) => { let t = 0; for (let i = 0; i < n; i++) { const c2 = JSON.parse(tmpl); c2.rng = Math.random; let e = null; try { e = offense ? E.snap(c2, c, null) : E.snap(c2, null, c); } catch (er) {} t += value(c2, s0, e, offense); } return [c, t / n]; }).sort((a, b) => b[1] - a[1]);
    // a lesser coordinator misreads it more often
    const miss = Math.max(0, (90 - st.r) / 100), pick = Math.random() < miss ? res[Math.min(res.length - 1, 1 + Math.floor(Math.random() * 2))] : res[0];
    const conf = res[0][1] - res[1][1] > 0.25 ? 2 : res[0][1] - res[1][1] > 0.1 ? 1 : 0;
    return { unit, st, call: pick[0], conf, offense };
  }
  const LABEL = (k, off) => (off ? E.OFF_PLAYS[k].label : E.DEF_CALLS[k].label);
  function headsetUI(g) {
    const box = $('gdHead'); if (!box) return;
    const H = cur && cur.head;
    const fat = !g.ko && !g.pat && g.drive && g.drive.side === g.poss && g.drive.plays >= 7 ? (g.poss === me ? `🥵 Their defense has been out there for ${g.drive.plays} plays: keep the tempo up.` : `🥵 Your defense has been on the field for ${g.drive.plays} plays and is wearing down.`) : '';
    box.innerHTML = (H ? `<div class="gd-head">🎧 <b>${esc(H.st.n.split(' ').slice(-1)[0] === 'coordinator' ? H.st.n : 'Coach ' + H.st.n.split(' ').slice(-1)[0])}</b> <span class="gd-r">${H.unit} · ${H.st.r}</span>: “${(() => { const L = esc(LABEL(H.call, H.offense).toLowerCase()); return H.conf === 2 ? `Give me the ${L}. Love it here.` : H.conf === 1 ? `I like the ${L} here.` : `Coin flip, but I'd go ${L}.`; })()}”</div>` : '') + (fat ? `<div class="hint" style="margin:2px 0 4px">${fat}</div>` : '');
    document.querySelectorAll('#calls .gd-sug').forEach((b) => b.classList.remove('gd-sug'));
    if (H) { const b = document.querySelector(`#calls [data-${H.offense ? 'o' : 'd'}="${H.call}"]`); if (b) b.classList.add('gd-sug'); }
  }

  // ---------- panel: trainer reports, review, halftime ----------
  function firstHalf(g, side) {
    const L = g.log.filter((e) => e.q <= 2 && e.offKey && e.side === side && !/^ko_|^pat_|^two_|punt|field_goal/.test(e.offKey));
    const sr = (arr) => { if (!arr.length) return '—'; const ok = arr.filter((e) => (e.yards || 0) >= (e.down === 1 ? 0.4 * e.togo : e.down === 2 ? 0.6 * e.togo : e.togo)).length; return Math.round(100 * ok / arr.length) + '%'; };
    const run = L.filter((e) => kindOf(e.offKey) === 'run' || /Run/.test(e.text || '')), pass = L.filter((e) => !run.includes(e));
    return { run: sr(run), pass: sr(pass), nr: run.length, np: pass.length, ypp: L.length ? (L.reduce((a, e) => a + (e.yards || 0), 0) / L.length).toFixed(1) : '—' };
  }
  function panel(g) {
    const box = $('gdPanel'); if (!box || !g._gd) return;
    const X = g._gd; let h = '';
    // trainer
    for (const inj of X.inj.filter((i) => i.side === me && !i.ack)) {
      h += `<div class="gd-card"><b>🚑 Trainer:</b> ${inj.num ? '#' + esc(inj.num) + ' ' : ''}${esc(inj.n)} (${esc(inj.role)}) hurt his ${esc(inj.part)}. ${inj.out ? 'He is out for the game.' : inj.backup ? 'He was a backup; the next man is in.' : 'He could go back in next quarter (about a 15% chance he aggravates it).'}
        ${inj.out || inj.backup ? `<button class="btn" data-gdi="${inj.id}:ok">👍 Got it</button>` : `<div class="row2"><button class="btn" data-gdi="${inj.id}:clear">✅ Clear him when ready</button><button class="btn" data-gdi="${inj.id}:hold">🪑 Hold him out today</button></div>`}</div>`;
    }
    // review
    const last = g.log.slice().reverse().find((e) => e.offKey);
    const rv = last && !g.over ? reviewable(g, last) : null;
    if (rv && X.snap && X.snap.logLen <= g.log.length) h += `<div class="gd-card"><button class="btn primary" data-gdr="1" style="width:100%">${esc(rv.txt)}</button><div class="hint">You have ${X.ch[me]} challenge. Lose it and it's gone; win it and you keep it.</div></div>`;
    // halftime
    if (g.qtr === 3 && !X.adjDone && me !== 'watch' && !g.over) {
      const mo = firstHalf(g, me), th = firstHalf(g, other(me));
      h += `<div class="gd-card gd-half"><b>🧠 Halftime adjustments</b>
        <div class="hint">Your offense in the first half: runs ${mo.run} successful (${mo.nr}), passes ${mo.pass} (${mo.np}), ${mo.ypp} yards a play. Theirs: runs ${th.run} (${th.nr}), passes ${th.pass} (${th.np}), ${th.ypp} a play.</div>
        <label>Offense</label><select id="gdO">${Object.entries(OADJ).map(([k, v]) => `<option value="${k}">${v[0]}: ${v[1]}</option>`).join('')}</select>
        <label>Defense</label><select id="gdD">${Object.entries(DADJ).map(([k, v]) => `<option value="${k}"${k === (th.run !== '—' && parseInt(th.run) > parseInt(th.pass) ? 'run' : 'none') ? ' selected' : ''}>${v[0]}: ${v[1]}</option>`).join('')}</select>
        <button class="btn primary" data-gdh="1" style="width:100%;margin-top:6px">✅ Make the adjustments</button></div>`;
    }
    box.innerHTML = h;
  }
  function aiAdjust(g) { // the other sideline adjusts to what hurt it
    const opp = other(me), mo = firstHalf(g, me), th = firstHalf(g, opp);
    const d = parseInt(mo.run) > parseInt(mo.pass) + 8 ? 'run' : parseInt(mo.pass) > 50 ? 'front' : 'heat';
    const o = parseInt(th.run) > parseInt(th.pass) + 8 ? 'run' : parseInt(th.pass) > parseInt(th.run) + 8 ? 'shots' : 'quick';
    g._gd.adj[opp] = { o, d };
    return `${g[opp].name} adjusted at the half: ${OADJ[o][0].replace(/^\S+\s/, '').toLowerCase()} on offense, ${DADJ[d][0].replace(/^\S+\s/, '').toLowerCase()} on defense.`;
  }
  document.addEventListener('click', (ev) => {
    const g = cur && cur.g; if (!g || !g._gd) return;
    const i = ev.target.closest('[data-gdi]'), r = ev.target.closest('[data-gdr]'), hh = ev.target.closest('[data-gdh]');
    if (i) { const [id, k] = i.dataset.gdi.split(':'), inj = g._gd.inj[+id]; if (inj) { inj.ack = true; if (k === 'hold') inj.hold = true; } panel(g); }
    if (r) { const last = g.log.slice().reverse().find((e) => e.offKey), rv = reviewable(g, last); if (rv) { challenge(g, last, rv); if (window.__nniRefresh) window.__nniRefresh(); panel(g); cur.head = null; setTimeout(() => { cur.head = think(g); headsetUI(g); }, 30); } }
    if (hh) { g._gd.adj[me] = { o: $('gdO').value, d: $('gdD').value }; g._gd.adjDone = true; const msg = aiAdjust(g); g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🧠 ${g[me].name} adjusted at the half: ${OADJ[g._gd.adj[me].o][0].replace(/^\S+\s/, '').toLowerCase()} on offense, ${DADJ[g._gd.adj[me].d][0].replace(/^\S+\s/, '').toLowerCase()} on defense. ${msg}` }); if (window.__nniRefresh) window.__nniRefresh(); panel(g); }
  });
  function ensureBoxes() {
    if (!$('gdPanel')) { const c = $('calls'); if (!c) return; const p = document.createElement('div'); p.id = 'gdPanel'; c.parentNode.insertBefore(p, c); const h = document.createElement('div'); h.id = 'gdHead'; c.parentNode.insertBefore(h, c); }
  }
  window.addEventListener('nni:start', (ev) => {
    const g = ev.detail && ev.detail.g; if (!g) return; me = ev.detail.me || 'home';
    const clone = (R) => (R ? JSON.parse(JSON.stringify(R)) : R);
    g.home.roster = clone(g.home.roster); g.away.roster = clone(g.away.roster); // in-game injuries never touch the real depth chart
    g._gd = { inj: [], ch: { home: 1, away: 1 }, adj: { home: {}, away: {} }, adjDone: false, snap: null };
    cur = { g, head: null }; ensureBoxes(); const p = $('gdPanel'); if (p) p.innerHTML = ''; const hd = $('gdHead'); if (hd) hd.innerHTML = '';
    setTimeout(() => { if (cur && cur.g === g) { cur.head = think(g); headsetUI(g); } }, 60);
  });
  window.addEventListener('nni:after', (ev) => {
    const { g, me: m } = ev.detail || {}; if (!g || !g._gd) return; if (m) me = m;
    cur = { g, head: null }; ensureBoxes();
    try { returns(g); } catch (e) {}
    try { panel(g); } catch (e) { console.error(e); }
    const hd = $('gdHead'); if (hd) hd.innerHTML = '';
    if (!($('gdHeadOn') ? $('gdHeadOn').checked : true)) return;
    setTimeout(() => { if (cur && cur.g === g) { try { cur.head = think(g); } catch (e) { console.error(e); cur.head = null; } headsetUI(g); } }, 40);
  });
  return { think, challenge, reviewable, firstHalf, OADJ, DADJ };
})();
/*/GD*/
