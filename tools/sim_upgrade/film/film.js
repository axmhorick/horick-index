/*FILMX*/
// 🎬 Postgame film room (Dec 14): your three costliest calls of the game, what the defense (or offense) showed, what
// would have worked better and why. 🪞 Dynasty self-scout: your season-long tendencies by situation are on film, and
// opponents' staffs study it: stay predictable and they're waiting for it; break your tendency and they guess wrong.
const NNIFILM = (() => {
  const E = SimEngine, $ = (id) => document.getElementById(id), A = typeof SimAdv === 'object' ? SimAdv : null;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const KIND = { inside_run: 'run', outside_run: 'run', qb_sneak: 'run', screen: 'screen', short_pass: 'short', medium_pass: 'medium', deep_pass: 'deep', play_action: 'pa' };
  const OFFK = Object.keys(KIND);
  const isPlay = (e) => e && e.offKey && KIND[e.offKey] && e.down && e.res !== 'penalty';
  // expected points added (same idea as the EPA grades in the hub)
  function epa(e) {
    const b0 = e.ball0 ?? 50, y = e.yards || 0, before = E.epv(b0, e.down, e.togo), td = /TOUCHDOWN/.test(e.text || '') && !/would have been/.test(e.text || '');
    if (td && e.type !== 'turnover') return 7 - before;
    if (e.type === 'turnover') return -E.epv(Math.max(1, Math.min(99, 100 - (b0 + y))), 1, 10) - before;
    const nb = Math.max(1, Math.min(99, b0 + y));
    if (y >= e.togo) return E.epv(nb, 1, 10) - before;
    if (e.down === 4) return -E.epv(100 - nb, 1, 10) - before;
    if (e.down === 3) return (nb >= 63 ? 1.5 : -E.epv(Math.max(20, Math.min(95, 100 - (nb + 40))), 1, 10)) - before;
    return E.epv(nb, e.down + 1, e.togo - y) - before;
  }
  // ---- "what would have worked": basic calls use the engine's call-vs-defense table; advanced calls the concept matrix ----
  const M = E.MATCH || null;
  const val = (d, k, e) => { const m = M && M[d] && M[d][k]; if (!m) return 0; let v = m[0] * (1 + 3 * m[1]) / (1 + 0.15 * (m[2] - 1)) * Math.pow(m[4], 0.25) / (1 + 0.1 * (m[3] - 1)); if (k === 'run' && e.togo >= 8 && e.down >= 2) v *= 0.75; if (k !== 'run' && e.togo <= 1) v *= 0.85; return v; };
  const WHY_D = { base: 'a base defense: nothing to exploit, so go with your best matchup', run_stop: 'eight in the box: the throws behind it are open, especially play action', blitz: 'a blitz: get the ball out fast (screens and quick throws) before the rush gets there', cover2: 'two deep safeties: run it, or throw underneath and into the seams; deep shots die', prevent: 'prevent: they give you everything underneath, so run it and throw short' };
  const WHY_O = { run: 'a run', screen: 'a screen', short: 'quick throws', medium: 'intermediate routes', deep: 'deep shots', pa: 'play action' };
  const DEFK = ['base', 'run_stop', 'blitz', 'cover2', 'prevent'];
  function altOff(e) {
    const a = e.adv;
    if (A && a && a.oc && a.dc && A.CON[a.oc.concept]) { // advanced: best concept against the coverage they played
      const cov = a.dc.cov, C = A.CON, cur = C[a.oc.concept];
      const L = Object.keys(C).filter((c) => C[c].mat && c !== a.oc.concept && (e.togo <= 3 || C[c].fam !== 'screen')).sort((x, y) => C[y].mat[cov] - C[x].mat[cov]);
      if (cur.kind !== 'run' && cur.mat && L[0] && C[L[0]].mat[cov] > cur.mat[cov]) return `<b>${esc(C[L[0]].label)}</b> was the better call: it beats ${esc(C[L[0]].beats)}. ${esc(cur.label)} struggles against ${esc(cur.fails)}.`;
      if (cur.kind === 'run') { const fr = a.dc.front; const R = Object.keys(C).filter((c) => C[c].kind === 'run' && C[c].front && c !== a.oc.concept).sort((x, y) => ((C[y].front || {})[fr] || 0) - ((C[x].front || {})[fr] || 0))[0];
        const covL = A.COV[cov] ? A.COV[cov].label : cov, pa = Object.keys(C).filter((c) => C[c].fam === 'pa' && C[c].mat).sort((x, y) => C[y].mat[cov] - C[x].mat[cov])[0];
        return `${R && (C[R].front || {})[fr] > 0 ? `<b>${esc(C[R].label)}</b> attacks that front better (it beats ${esc(C[R].beats)}). ` : ''}${pa && /box|run/i.test(e.def || '') ? `With the box loaded, <b>${esc(C[pa].label)}</b> against ${esc(covL)} was there.` : `${esc(cur.label)} struggles against ${esc(cur.fails)}.`}`; }
    }
    const d = e.defKey; if (!M || !M[d]) return '';
    const mine = KIND[e.offKey], L = OFFK.filter((k) => k !== 'qb_sneak' || e.togo <= 1).map((k) => [k, val(d, KIND[k], e)]).sort((x, y) => y[1] - x[1]);
    const best = L.find(([k]) => KIND[k] !== mine);
    if (!best || best[1] <= val(d, mine, e) * 1.02) return `Against ${WHY_D[d]}, that was a reasonable call: it just didn't work this time.`;
    return `Against ${WHY_D[d]}, <b>${esc(E.OFF_PLAYS[best[0]].label.toLowerCase())}</b> was the better call.`;
  }
  function altDef(e) {
    const a = e.adv, k = KIND[e.offKey];
    if (A && a && a.oc && a.dc && A.CON[a.oc.concept]) { const C = A.CON[a.oc.concept];
      if (C.mat) { const cv = Object.keys(C.mat).sort((x, y) => C.mat[x] - C.mat[y])[0]; return `They called <b>${esc(C.label)}</b>, which beats ${esc(C.beats)}. <b>${esc(A.COV[cv].long)}</b> takes it away: it struggles against ${esc(C.fails)}.`; }
      if (C.front) { const fr = Object.keys(C.front).sort((x, y) => C.front[x] - C.front[y])[0]; return `They ran <b>${esc(C.label)}</b>, which beats ${esc(C.beats)}. A <b>${esc(A.FRONT[fr] || fr)}</b> front makes it hard: it struggles against ${esc(C.fails)}.`; }
      return `They ran <b>${esc(C.label)}</b>; it struggles against ${esc(C.fails)}.`; }
    if (!M) return ''; const L = DEFK.map((d) => [d, val(d, k, e)]).sort((x, y) => x[1] - y[1]), best = L[0];
    if (best[0] === e.defKey) return `You had the right call against ${WHY_O[k]}; they just executed.`;
    return `They went to ${WHY_O[k]}. <b>${esc(E.DEF_CALLS[best[0]].label)}</b> was the call that slows ${WHY_O[k]} down the most.`;
  }
  function worst(g, me) {
    const L = [];
    for (const e of g.log) { if (!isPlay(e)) continue; const v = epa(e); if (e.side === me) L.push({ e, v, side: 'off' }); else if (e.side === other(me)) L.push({ e, v: -v, side: 'def' }); }
    return L.filter((x) => x.v < -1).sort((a, b) => a.v - b.v).slice(0, 3);
  }
  const clk = (c) => `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`;
  function filmHTML(g, me) {
    const W = worst(g, me); if (!W.length) return '<p class="hint">No costly calls this game. Clean film.</p>';
    return W.map((x, i) => { const e = x.e, yl = e.ball0 < 50 ? `own ${e.ball0}` : e.ball0 === 50 ? 'midfield' : `opp ${100 - e.ball0}`;
      const sit = `Q${e.q} ${clk(e.clock)} · ${['', '1st', '2nd', '3rd', '4th'][e.down]} & ${e.togo} at ${x.side === 'off' ? yl : (e.ball0 < 50 ? `their ${e.ball0}` : `your ${100 - e.ball0}`)}`;
      const call = x.side === 'off' ? `You called <b>${esc(e.play)}</b>; they were in <b>${esc(e.def)}</b>.` : `You called <b>${esc(e.def)}</b>; they ran <b>${esc(e.play)}</b>.`;
      return `<div class="fx-item"><div class="fx-h"><span>${i + 1}. ${x.side === 'off' ? '🏈 Offense' : '🛡️ Defense'}</span><span class="fx-ep">${x.v.toFixed(1)} pts</span></div><div class="hint">${sit}</div><div>${call}</div><div class="fx-res">${esc((e.text || '').replace(/<[^>]+>/g, '').slice(0, 160))}</div><div class="fx-alt">💡 ${x.side === 'off' ? altOff(e) : altDef(e)}</div></div>`; }).join('');
  }
  function inject(g, me) {
    const r = $('report'); if (!r || !g.over || me === 'watch' || r.querySelector('.fx-box')) return;
    const box = document.createElement('details'); box.className = 'sec fx-box'; box.open = true;
    box.innerHTML = `<summary class="h3">🎬 Film room: your 3 costliest calls</summary><p class="hint">Ranked by expected points lost (how much each play cost your chances of scoring, or helped theirs).</p>${filmHTML(g, me)}${g._ssy ? ssLine(g) : ''}`;
    const d = r.querySelector('details'); (d || r).appendChild(box); r.classList.remove('hidden');
  }

  // ---------- 🪞 Dynasty season self-scout: they've studied your film ----------
  const bucket = (down, togo, ball) => (ball >= 80 ? 'rz' : down >= 2 && togo <= 2 ? 's' : down === 1 ? 'e' : down === 2 ? (togo >= 7 ? 'l' : 'e') : togo >= 7 ? 'L' : 'm');
  const BK = { e: '1st & 10 / 2nd & medium', l: '2nd & long', s: 'short yardage', m: '3rd & medium', L: '3rd & long', rz: 'the red zone' };
  const dyn = () => (typeof NNIDynasty === 'object' && NNIDynasty.state ? NNIDynasty.state() : null);
  const lean = (o) => (o && o.n >= 15 ? o.r / o.n : null);
  function ssLine(g) { const k = g._ssKeyed; return k ? `<p class="hint">🪞 Their staff had your film: they keyed on your ${BK[k.b]} tendency (${Math.round(k.p * 100)}% ${k.run ? 'runs' : 'passes'}) ${k.hit}× and guessed wrong ${k.miss}×.</p>` : ''; }
  window.addEventListener('nni:start', (ev) => {
    const d = ev.detail || {}, g = d.g, me = d.me; if (!g || !me || me === 'watch') return; const S = dyn();
    if (!S || !S.team || g[me].name !== S.team) return; g._ssy = S.ss || { o: {}, d: {} }; g._ssMe = me;
  });
  const prevBX = globalThis.NNIPRO_BX;
  globalThis.NNIPRO_BX = function (g, play, def) {
    let a = null; if (typeof prevBX === 'function') { try { a = prevBX(g, play, def); } catch (e) { a = null; } }
    const me = g && g._ssMe; if (!me || g.poss !== me || !play || !KIND[play] || g.ko || g.pat) return a;
    const b = bucket(g.down, g.togo, g.ball), o = g._ssy.o && g._ssy.o[b], p = lean(o); if (p == null || (p > 0.32 && p < 0.68)) return a;
    const runT = p >= 0.68, isRun = KIND[play] === 'run', K = g._ssKeyed || (g._ssKeyed = { b, p: runT ? p : 1 - p, run: runT, hit: 0, miss: 0 });
    let x; if (isRun === runT) { x = isRun ? { rym: 0.95 } : { comp: -0.015, pym: 0.97 }; if (K.b === b) K.hit++; } else { x = isRun ? { rym: 1.04 } : { comp: 0.01, pym: 1.03 }; if (K.b === b) K.miss++; }
    if (!a) return x; const out = Object.assign({}, a); for (const k in x) out[k] = k === 'comp' ? (a.comp || 0) + x.comp : (a[k] || 1) * x[k]; return out;
  };
  function record(g) { // add this game's calls to the season tendencies
    const S = dyn(), me = g._ssMe; if (!S || !me || g._ssDone) return; g._ssDone = 1; if (!g.log.some((e) => e.byUser)) return; S.ss = S.ss || { y: S.year, o: {}, d: {} }; if (S.ss.y !== S.year) { for (const side of ['o', 'd']) for (const v of Object.values(S.ss[side])) for (const k in v) v[k] = Math.round(v[k] / 2); S.ss.y = S.year; } // last year's film still counts, half as much
    const mineOnly = g.log.some((e) => e.byUser); if (!mineOnly) return; // only games you actually called
    for (const e of g.log) { if (!isPlay(e) || !e.byUser) continue; const b = bucket(e.down, e.togo, e.ball0 ?? 50);
      if (e.side === me) { const o = S.ss.o[b] || (S.ss.o[b] = { n: 0, r: 0 }); o.n++; if (KIND[e.offKey] === 'run') o.r++; }
      else if (e.side === other(me) && e.defKey) { const o = S.ss.d[b] || (S.ss.d[b] = { n: 0, bl: 0, sh: 0 }); o.n++; if (e.defKey === 'blitz' || (e.adv && e.adv.dc && ['fire', 'all'].includes(e.adv.dc.pres))) o.bl++; if (e.defKey === 'cover2' || e.defKey === 'prevent') o.sh++; } }
  }
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}, g = d.g; if (!g || !g.over) return; try { record(g); } catch (e) { console.error(e); } requestAnimationFrame(() => { try { inject(g, d.me); } catch (e) { console.error(e); } }); });
  return { worst, filmHTML, epa, bucket, BK };
})();
/*/FILMX*/
