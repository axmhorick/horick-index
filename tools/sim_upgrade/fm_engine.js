
  // ==== 🧠 Match engine depth (Dec 14): player matchups, penalties, win probability, 4th-down model ====
  // ---- player ratings (0-99). Dynasty players carry a real overall (p.ovr); everyone else is rated from his
  // unit's strength, his NFL big-board standing and a small personal edge, so every name plays like somebody.
  const OFFR = { QB: 1, RB: 1, WR1: 1, WR2: 1, SLOT: 1, TE: 1, K: 1, P: 1 };
  const hs32 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function unitBase(g, T, offense) { const N = g.nat; return offense ? 72 + (T.off - N.Loff) * 0.55 : 72 + (N.Ldef - T.def) * 0.55; }
  function prt(g, side, roleF) {
    const T = g[side], [k, b] = String(roleF).split('~'), p = player(T, roleF);
    const key = side + '|' + roleF + '|' + (p ? p.n : '');
    const C = g._prt || hide(g, '_prt', {}); if (C[key] != null) return C[key];
    let v;
    if (p && p.ovr) v = p.ovr;
    else {
      v = unitBase(g, T, !!OFFR[k]);
      if (p && p.bb) v += p.bb <= 50 ? 13 : p.bb <= 150 ? 8 : p.bb <= 300 ? 4 : 1;
      if (p && p.n) v += (hs32(p.n) % 9) - 4; // his own edge: same player, same number every game
      v += b === 'c' ? -6 : b === 'b' ? -3 : 3;
    }
    return (C[key] = Math.max(45, Math.min(99, Math.round(v))));
  }
  function unitAvg(g, side, offense) { // the team's own starting level: matchups only reward individual edges
    const C = g._ua || hide(g, '_ua', {}), key = side + (offense ? 'o' : 'd'); if (C[key] != null) return C[key];
    const R = offense ? ['QB', 'RB', 'WR1', 'WR2', 'SLOT', 'TE'] : ['EDGE', 'EDGE2', 'DT', 'DT2', 'LB', 'LB2', 'CB1', 'CB2', 'NB', 'S', 'S2'];
    const L = R.filter((k) => player(g[side], k)).map((k) => prt(g, side, k));
    return (C[key] = L.length ? L.reduce((a, b) => a + b, 0) / L.length : unitBase(g, g[side], offense) + 3);
  }
  const COVER = { WR1: 'CB1', WR2: 'CB2', SLOT: 'NB', TE: 'S', RB: 'LB' };
  const FRONT = ['EDGE', 'EDGE2', 'DT', 'DT2'];
  function frontEdge(g, dside) { const L = FRONT.filter((k) => player(g[dside], k)).map((k) => prt(g, dside, onField(g, dside, k))); return L.length ? L.reduce((a, b) => a + b, 0) / L.length - unitAvg(g, dside, false) : 0; }
  function mu(g, side, dside, offRole, defRole, kind) { // individual edge of this snap's matchup -> play multiplier
    const e = (prt(g, side, offRole) - unitAvg(g, side, true)) - (prt(g, dside, defRole) - unitAvg(g, dside, false));
    let v = 0.06 * e / 10;
    if (kind === 'run') v -= 0.03 * frontEdge(g, dside) / 10; // a great front blows up runs
    return Math.max(-0.2, Math.min(0.2, v));
  }
  function retarget(g, side, dside, roles, offRole, defRole, kind, r) { // the QB looks for his best matchup
    if (kind !== 'pass' || roles.length < 2) return [offRole, defRole];
    const L = roles.map(([k, w]) => { const o = onField(g, side, k), c = COVER[k] && player(g[dside], COVER[k]) ? onField(g, dside, COVER[k]) : null;
      const edge = c ? (prt(g, side, o) - unitAvg(g, side, true)) - (prt(g, dside, c) - unitAvg(g, dside, false)) : 0;
      return [o, c, w * Math.exp(0.06 * edge)]; });
    const t = L.reduce((a, x) => a + x[2], 0); let x = r() * t, pick = L[L.length - 1];
    for (const it of L) { x -= it[2]; if (x <= 0) { pick = it; break; } }
    return [pick[0], pick[1] && r() < 0.62 ? pick[1] : defRole]; // usually his man is the one in coverage
  }
  function rushMult(g, dside) { return Math.max(0.6, Math.min(1.7, Math.exp(0.035 * frontEdge(g, dside)))); }

  // ---- penalties. Rates per snap, tuned to ~6 accepted flags / ~55 yards per team per game (2025 FBS).
  const PEN = {
    fs:   { n: 'False start', o: 1, pre: 1, y: 5, p: 0.0165, who: ['OL', 'OL', 'OL', 'TE', 'WR1', 'WR2'] },
    dog:  { n: 'Delay of game', o: 1, pre: 1, y: 5, p: 0.0032, who: ['QB'] },
    form: { n: 'Illegal formation', o: 1, pre: 1, y: 5, p: 0.0038, who: ['OL', 'WR2', 'SLOT'] },
    offs: { n: 'Offside', o: 0, pre: 1, y: 5, p: 0.0085, who: ['EDGE', 'EDGE2', 'DT', 'DT2'] },
    hold: { n: 'Holding', o: 1, y: 10, p: 0.0175, who: ['OL', 'OL', 'OL', 'TE'] },
    opi:  { n: 'Offensive pass interference', o: 1, y: 15, p: 0.003, pass: 1, who: ['@'] },
    imd:  { n: 'Ineligible man downfield', o: 1, y: 5, p: 0.0035, pass: 1, only: ['screen', 'play_action'], who: ['OL'] },
    dpi:  { n: 'Pass interference', o: 0, y: 15, fd: 1, spot: 1, p: 0.013, pass: 1, who: ['#'] },
    dh:   { n: 'Defensive holding', o: 0, y: 10, fd: 1, p: 0.006, pass: 1, who: ['CB1', 'CB2', 'NB'] },
    rtp:  { n: 'Roughing the passer', o: 0, y: 15, fd: 1, p: 0.0042, pass: 1, who: ['EDGE', 'EDGE2', 'DT'] },
    ur:   { n: 'Unnecessary roughness', o: 0, y: 15, fd: 1, after: 1, p: 0.0036, who: ['LB', 'LB2', 'S', 'S2'] },
    fm:   { n: 'Face mask', o: 0, y: 15, fd: 1, after: 1, p: 0.0024, who: ['#'] },
    tgt:  { n: 'Targeting', o: 0, y: 15, fd: 1, after: 1, p: 0.0007, eject: 1, who: ['S', 'S2', 'LB', 'LB2'] },
  };
  const DPI_BY = { deep_pass: 3.2, play_action: 1.8, medium_pass: 1.3, short_pass: 0.45, screen: 0.1 };
  const OLPOS = ['left tackle', 'left guard', 'center', 'right guard', 'right tackle'];
  function disc(T) { return T.disc || (0.78 + (hs32(T.name || '') % 50) / 100); } // each program's discipline (0.78-1.27)
  function crowd(g, side) { if (g.neutral) return 1; const L = (g._fx && g._fx.loud) || 1; return side === 'home' ? 0.85 : 1.4 * L; } // false starts on the road
  const SNAPKEYS = ['score', 'qtr', 'clock', 'poss', 'ball', 'down', 'togo', 'stats', 'pat', 'ko', 'drive', 'over', 'halfFlag', 'ot', 'otIdx', 'otOrder', 'calls', 'qb2', 'pens'];
  function saveS(g) { const o = { logLen: g.log.length }; for (const k of SNAPKEYS) o[k] = g[k] == null || typeof g[k] !== 'object' ? g[k] : JSON.parse(JSON.stringify(g[k])); return o; }
  function restoreS(g, s) { for (const k of SNAPKEYS) g[k] = s[k] == null || typeof s[k] !== 'object' ? s[k] : JSON.parse(JSON.stringify(s[k])); if (g.log.length > s.logLen) g.log.length = s.logLen; } // the log is only ever cut back; callers rebuild its tail
  function who(g, side, dside, key, e) {
    const P = PEN[key], w = P.who[Math.floor(g.rng() * P.who.length)];
    if (w === 'OL') return { n: OLPOS[Math.floor(g.rng() * 5)], ol: 1 };
    const role = w === '@' ? (e && e.offRole) : w === '#' ? (e && e.defRole) : onField(g, P.o ? side : dside, w);
    const p = role ? player(g[P.o ? side : dside], role) : null;
    return p ? { n: p.n, num: p.num, role } : { n: P.o ? 'the offense' : 'the defense' };
  }
  const whoTxt = (x) => x.ol ? `the ${x.n}` : `${x.num ? '#' + x.num + ' ' : ''}${x.n}`;
  function epv(ball, down, togo) { return -1.2 + 0.07 * ball - [0, 0, 0.3, 0.8, 1.6][down || 1] - Math.max(-0.4, Math.min(1, 0.06 * ((togo || 10) - 10))); }
  function value(g, side) { // how good this state is for `side` (points-ish)
    const o = other(side); let v = g.score[side] - g.score[o];
    if (g.over) return v * 10;
    if (g.pat) return v + (g.pat.side === side ? 0.95 : -0.95);
    if (g.ko) return v + (g.poss === side ? 0.4 : -0.4);
    if (g.poss) v += (g.poss === side ? 1 : -1) * epv(g.ball, g.down, g.togo);
    return v;
  }
  function enforce(g, side, P, dist) { // from the previous spot (g is the pre-snap state)
    const offFoul = !!P.o; let d;
    if (offFoul) { d = Math.min(dist, Math.floor(g.ball / 2)); g.ball -= d; g.togo += d; }
    else { const room = 100 - g.ball; d = Math.min(dist, Math.max(0, Math.floor(room / 2))); if (d >= room) d = room - 1; g.ball += d; g.togo -= d; if (P.fd || g.togo <= 0) { g.down = 1; g.togo = Math.min(10, 100 - g.ball); } }
    if (g.togo > 99 - g.ball + 1) g.togo = 100 - g.ball;
    return d;
  }
  const ylT = (b) => (b < 50 ? `own ${b}` : b === 50 ? 'midfield' : `opp ${100 - b}`);
  const ddTxt = (g) => `${['', '1st', '2nd', '3rd', '4th'][g.down]} & ${g.togo >= 100 - g.ball ? 'goal' : g.togo}`;
  function countPen(g, foulSide, yds) { const P = (g.pens = g.pens || { home: { n: 0, y: 0 }, away: { n: 0, y: 0 } }); P[foulSide].n++; P[foulSide].y += yds; }
  function eject(g, side, role, name) {
    const R = g[side].roster; if (!R || !role) return '';
    const [k] = role.split('~'), cur = R[k]; if (!cur || cur.n !== name) return '';
    R[k] = Object.assign({}, cur.b || { n: 'Walk-on', num: '', c: '' }, { b: cur.t3 || null, _orig: cur, _ej: 1 });
    if (g._prt) for (const key of Object.keys(g._prt)) if (key.startsWith(side + '|' + k)) delete g._prt[key];
    if (g._ua) delete g._ua[side + 'd'];
    return ` ${name} is EJECTED for targeting.`;
  }
  const PRE_KEYS = ['fs', 'dog', 'form', 'offs'], LIVE_KEYS = ['hold', 'opi', 'imd', 'dpi', 'dh', 'rtp', 'ur', 'fm', 'tgt'];
  const PENM = 1.28;
  function roll(g, side, dside, keys, play, kind) {
    const r = g.rng;
    for (const key of keys) { const P = PEN[key];
      if (P.pass && kind !== 'pass') continue; if (P.only && !P.only.includes(play)) continue;
      let p = P.p * PENM * disc(g[P.o ? side : dside]);
      if (key === 'fs') p *= crowd(g, side);
      if (key === 'dog') p *= g.clock < 120 && g.qtr % 2 === 0 ? 0.3 : 1;
      if (key === 'dpi') p *= DPI_BY[play] || 1;
      if (key === 'hold') p *= play === 'screen' ? 0.4 : kind === 'pass' ? 1 : 0.9;
      if (r() < p) return key;
    }
    return null;
  }

  // ---- 📈 win probability (home team's chance) and the 4th-down model
  const Phi = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - q : q; };
  function wp(g) {
    if (g.over) return g.score.home > g.score.away ? 1 : g.score.home < g.score.away ? 0 : 0.5;
    const N = g.nat, left = g.qtr <= 4 ? (4 - g.qtr) * 900 + g.clock : 0, f = Math.max(1, left) / 3600;
    const spread = (matchupMult(g, 'home') - matchupMult(g, 'away')) * N.L;
    let m = g.score.home - g.score.away;
    if (g.pat) m += g.pat.side === 'home' ? 0.95 : -0.95;
    else if (g.poss && !g.ko) m += (g.poss === 'home' ? 1 : -1) * epv(g.ball, g.down, g.togo);
    if (g.qtr >= 5) return Math.max(0.01, Math.min(0.99, Phi((m + spread * 0.05) / 6.5)));
    return Math.max(0.001, Math.min(0.999, Phi((m + spread * f) / (13.5 * Math.sqrt(f) + 0.5))));
  }
  function goProb(g, togo) { const side = g.poss, m = matchupMult(g, side) / Math.max(0.45, matchupMult(g, other(side)) * 0.5 + 0.5); return Math.max(0.1, Math.min(0.85, 0.72 * Math.exp(-0.078 * (togo - 1)) * Math.pow(m, 0.45))); }
  function fourth(g) { // win probability for the side with the ball after going for it / punting / kicking
    const side = g.poss, o = other(side), mine = (x) => side === 'home' ? x : 1 - x;
    const st = (ch) => Object.assign({}, g, { score: Object.assign({}, g.score), pat: null, ko: null, over: false }, ch);
    const tl = { clock: Math.max(0, g.clock - 6) };
    const p = goProb(g, g.togo), gain = g.ball + g.togo + 3;
    const succ = gain >= 100 ? (() => { const s = st(tl); s.score[side] += 7; s.poss = o; s.ball = 25; s.down = 1; s.togo = 10; return wp(s); })() : wp(st(Object.assign({ ball: Math.min(99, gain), down: 1, togo: Math.min(10, 100 - Math.min(99, gain)) }, tl)));
    const fail = wp(st(Object.assign({ poss: o, ball: 100 - g.ball, down: 1, togo: 10 }, tl)));
    const go = mine(p * succ + (1 - p) * fail);
    const nb = g.ball + 39, punt = g.ball > 62 ? null : mine(wp(st(Object.assign({ poss: o, ball: nb >= 100 ? 20 : Math.max(5, 100 - Math.min(nb, 93)), down: 1, togo: 10 }, tl))));
    const dist = 117 - g.ball; let fg = null, pfg = 0;
    if (dist <= 62) { pfg = fgProb(g, side); const mk = st(Object.assign({ poss: o, ball: 25, down: 1, togo: 10 }, tl)); mk.score[side] += 3; fg = mine(pfg * wp(mk) + (1 - pfg) * wp(st(Object.assign({ poss: o, ball: Math.max(20, 100 - g.ball - 7), down: 1, togo: 10 }, tl)))); }
    const opts = { go, punt, fg }; let best = 'go'; for (const k of ['punt', 'fg']) if (opts[k] != null && opts[k] > opts[best]) best = k;
    return { go, punt, fg, best, pGo: p, pFG: pfg, side };
  }

  // ---- the snap, with flags
  function snap(g, play, defCall) {
    if (!g || g.over || g.ko || g.pat || !g.poss || g._noPen) {
      const w0 = g && !g.over && !g._noPen ? wp(g) : null, sc0 = g ? { home: g.score.home, away: g.score.away } : null;
      const e0 = snap0(g, play, defCall); if (e0 && g && !g._noPen) track(g, e0, w0, sc0); return e0;
    }
    const side = g.poss, dside = other(side), r = g.rng, w0 = wp(g), sc0 = { home: g.score.home, away: g.score.away };
    const k4 = g.down === 4 ? fourth(g) : null;
    // pre-snap: nothing happens but the flag
    const willPlay = play || null, kindGuess = willPlay && OFF_PLAYS[willPlay] ? OFF_PLAYS[willPlay].kind : 'run';
    const pk = roll(g, side, dside, PRE_KEYS, willPlay, kindGuess);
    if (pk && !(g.clock <= 0)) {
      const P = PEN[pk], x = who(g, side, dside, pk, null), foul = P.o ? side : dside, before = ddTxt(g) + ' at ' + ylT(g.ball);
      const tg0 = g.togo, d = enforce(g, side, P, P.y); countPen(g, foul, d); const fdNow = !P.o && tg0 - d <= 0;
      const e = { q: g.qtr, clock: g.clock, dd: before, off: g[side].name, play: 'Pre-snap', def: '—', side, type: 'penalty', res: 'penalty',
        pen: { key: pk, n: P.n, foul, by: x, yds: d, pre: 1 },
        text: `🚩 ${P.n}, ${g[foul].name}: ${whoTxt(x)}. ${d} yard${d === 1 ? '' : 's'}${fdNow ? ', first down' : ''}. Now ${ddTxt(g)}.` };
      g.log.push(e); track(g, e, w0, sc0); return e;
    }
    const S0 = saveS(g);
    const W = g._wx, prevA = g._adv; // weather rides on the play's multipliers
    if (W && !play) play = aiOffense(g);
    if (W) { const kd = play && OFF_PLAYS[play] ? OFF_PLAYS[play].kind : null, deep = play === 'deep_pass' || play === 'play_action';
      const A = Object.assign({ ym: 1, cadd: 0, sackm: 1, intm: 1, bigm: 1 }, prevA || {});
      if (kd !== 'run') { A.cadd += (W.comp || 0) + (deep ? W.deep || 0 : 0); A.ym *= W.pym || 1; A.intm *= W.intm || 1; } else A.ym *= W.rym || 1;
      A.bigm *= W.bigm || 1; g._adv = A; }
    let e; try { e = snap0(g, play, defCall); } finally { if (W) g._adv = prevA; }
    if (!e) return e;
    if (k4) { const ch = e.offKey === 'punt' ? 'punt' : e.offKey === 'field_goal' ? 'fg' : 'go'; e.fd4 = Object.assign({}, k4, { chose: ch }); }
    const kind = e.offKey && OFF_PLAYS[e.offKey] ? OFF_PLAYS[e.offKey].kind : 'st';
    if (kind === 'st' || !e.offRole) { track(g, e, w0, sc0); return e; }
    const lk = roll(g, side, dside, LIVE_KEYS, e.offKey, kind);
    if (!lk) { track(g, e, w0, sc0); return e; }
    const P = PEN[lk], x = who(g, side, dside, lk, e), foul = P.o ? side : dside, chooser = P.o ? dside : side;
    const turnover = e.type === 'turnover' || (g.poss && g.poss !== side && !g.pat && !g.ko);
    // end-of-play personal fouls: tacked on after a play that stands
    if (P.after) {
      if (turnover || e.res === 'inc') { track(g, e, w0, sc0); return e; }
      let add = 0;
      if (!g.pat && !g.ko && g.poss === side && !g.over) { const room = 100 - g.ball; add = Math.min(15, Math.max(1, Math.floor(room / 2))); if (add >= room) add = room - 1; g.ball += add; g.down = 1; g.togo = Math.min(10, 100 - g.ball); }
      else add = 15;
      countPen(g, foul, add);
      const ej = P.eject ? eject(g, dside, x.role, x.n) : '';
      e.pen = { key: lk, n: P.n, foul, by: x, yds: add, after: 1 };
      e.text += ` 🚩 ${P.n} on ${g[foul].name} (${whoTxt(x)})${g.pat || g.ko ? ', enforced on the kick' : `: ${add} more yards and a first down`}.${ej}`;
      track(g, e, w0, sc0); return e;
    }
    // a foul during the play: the other side picks the play or the penalty
    const decState = saveS(g), decTail = g.log.slice(S0.logLen);
    restoreS(g, S0);
    let dist = P.y;
    if (P.spot) dist = Math.min(15, Math.max(5, e.offKey === 'deep_pass' ? 15 + Math.round(r() * 10) : e.offKey === 'screen' ? 3 + Math.round(r() * 4) : 6 + Math.round(r() * 12)));
    const d = enforce(g, side, P, dist);
    if (g.clock > 6) tick(g, 5);
    const pe = { q: S0.qtr, clock: S0.clock, dd: e.dd, off: e.off, play: e.play, def: e.def, side, type: 'penalty', res: 'penalty', down: e.down, togo: e.togo, ball0: e.ball0,
      pen: { key: lk, n: P.n, foul, by: x, yds: d, acc: 1, play: e.text },
      text: `${e.text.replace(/ TOUCHDOWN!/, ' (would have been a touchdown)').replace(/ SAFETY!/, ' (would have been a safety)')} 🚩 ${P.n} on ${g[foul].name} (${whoTxt(x)}). Accepted: ${d} yard${d === 1 ? '' : 's'}${P.o ? ', replay the down' : ', first down'}. ${ddTxt(g)}.` };
    g.log.push(pe);
    const accState = saveS(g); countPen(g, foul, d); const accState2 = saveS(g);
    const vAcc = value(g, chooser);
    restoreS(g, decState); g.log.length = S0.logLen; for (const t of decTail) g.log.push(t);
    const vDec = value(g, chooser);
    const accept = vAcc >= vDec - 0.05;
    const decEntry = e; decEntry.pen = { key: lk, n: P.n, foul, by: x, yds: d, dec: 1 };
    const decNote = ` 🚩 ${P.n} on ${g[foul].name} (${whoTxt(x)}), declined.`;
    decEntry.text += decNote;
    const decState2 = saveS(g), decTail2 = g.log.slice(S0.logLen).map((t) => t);
    hide(g, '_pen', { id: (g._penId = (g._penId || 0) + 1), chooser, n: P.n, foul, by: x, yds: d,
      acc: { s: accState2, tail: [pe] }, dec: { s: decState2, tail: decTail2 }, chosen: accept ? 'acc' : 'dec', logLen: S0.logLen,
      accTxt: `${d}-yard penalty, ${ddTxt({ down: accState.down, togo: accState.togo, ball: accState.ball })}`, decTxt: e.text.replace(decNote, '') });
    let ret;
    if (accept) { restoreS(g, accState2); g.log.length = S0.logLen; g.log.push(pe); ret = Object.assign({}, e, { type: 'penalty', res: 'penalty', pres: e.res, text: pe.text, pen: pe.pen }); }
    else ret = decEntry;
    g._pen.at = g.log.length; ret.penId = g._pen.id;
    track(g, ret, w0, sc0); return ret;
  }
  function flipPen(g) { // the coach overrides the accept/decline call before the next snap
    const X = g._pen; if (!X || X.at !== g.log.length) return null;
    const to = X.chosen === 'acc' ? 'dec' : 'acc', T = X[to];
    restoreS(g, T.s); g.log.length = X.logLen; for (const t of T.tail) g.log.push(t);
    X.chosen = to; X.at = g.log.length; g.wph && g.wph.length && (g.wph[g.wph.length - 1][1] = wp(g));
    return to;
  }
  function hide(g, k, v) { Object.defineProperty(g, k, { value: v, writable: true, configurable: true, enumerable: false }); return v; }
  function track(g, e, w0, sc0) { // win-probability history and each play's swing
    try {
      const w = wp(g), el = (Math.min(g.qtr, 5) - 1) * 900 + (g.qtr <= 4 ? 900 - g.clock : 0);
      (g.wph || hide(g, 'wph', [[0, w0 == null ? w : w0]])).push([el, w]);
      if (e && w0 != null) { e.wpa = +(w - w0).toFixed(4); e._t = el; e._w = w; if (sc0 && !e._sc) e._sc = sc0; }
    } catch (err) { /* never break a snap */ }
  }
