/*SCOUT*/
// 🔎 Scouting Lab (Dec 14): learn any team from our own data, then prove it with a quiz. Public build: season stats,
// pace and 4th-down habits, style, roster and NFL prospects. Private build adds PFF charting (personnel, formations,
// run and pass concepts, coverages, blitz rates, motion, RPOs). Ace the quiz on your opponent and your staff gets a
// small game-day edge against them.
const NNISCOUT = (() => {
  const E = SimEngine, D = window.__SIM__, N = D.nat, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const TEAMS = Object.keys(D.teams).filter((t) => D.teams[t].roster).sort();
  const PT = () => window.__TEND__ || null; // private build only
  const TDp = (typeof NNITACT === 'object' && NNITACT.coachOf) ? NNITACT.coachOf : null;
  const pct = (x) => Math.round(x * 100) + '%';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rk = (k, desc) => { const L = TEAMS.filter((t) => D.teams[t][k] != null).sort((a, b) => (desc ? D.teams[b][k] - D.teams[a][k] : D.teams[a][k] - D.teams[b][k])); const o = {}; L.forEach((t, i) => { o[t] = i + 1; }); return o; };
  const R = { ypc: rk('rush_ypc', true), ypa: rk('pass_ypa', true), ypcA: rk('rush_ypc_allowed', false), ypaA: rk('pass_ypa_allowed', false), comp: rk('comp_pct', true), rating: rk('rating', true), run: rk('run_share', true) };
  const NT = TEAMS.length;
  const style = (t) => E.STYLES[E.styleKey(D.teams[t], N)].label;
  const POSN = { QB: 'QB', RB: 'RB', WR1: 'WR', WR2: 'WR', SLOT: 'WR', TE: 'TE', EDGE: 'EDGE', EDGE2: 'EDGE', DT: 'DT', DT2: 'DT', LB: 'LB', LB2: 'LB', CB1: 'CB', CB2: 'CB', NB: 'CB', S: 'S', S2: 'S', K: 'K', P: 'P' };
  const ROLE = { QB: 'starting quarterback', RB: 'lead running back', WR1: 'No. 1 receiver', TE: 'starting tight end', EDGE: 'top edge rusher', CB1: 'No. 1 cornerback', LB: 'leading linebacker' };
  const bin = (v, cuts, labels) => { let i = 0; while (i < cuts.length && v >= cuts[i]) i++; return i; };
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  // PFF labels
  const PERS = { '10': '10 (1 back, 0 TE, 4 WR)', '11': '11 (1 back, 1 TE, 3 WR)', '12': '12 (1 back, 2 TE)', '13': '13 (1 back, 3 TE)', '20': '20 (2 backs, 0 TE)', '21': '21 (2 backs, 1 TE)', '22': '22 (2 backs, 2 TE)', '00': '00 (empty, no back or TE)', '01': '01 (no back, 1 TE)', '02': '02 (no back, 2 TE)' };
  const FORM = { ace: 'Ace (2x2, one back)', doubles: 'Doubles (2x2 spread)', trips: 'Trips (3x1)', trey: 'Trey (3x1 with the TE)', pro: 'Pro / I (under center)', iform: 'I-form', pistol: 'Pistol', empty: 'Empty', bunch: 'Bunch', jumbo: 'Jumbo', flexbone: 'Flexbone' };
  const RUNC = { iz: 'Inside zone', oz: 'Outside zone', power: 'Power', counter: 'Counter', duo: 'Duo', option: 'Option', draw: 'Draw', trap: 'Trap', iso: 'Iso', sweep: 'Sweep', qb: 'QB run', toss: 'Toss' };
  const PASC = { quick: 'Quick game (3-step)', mid: 'Intermediate dropback', deep: 'Deep shots', pa: 'Play action', screen: 'Screens', rpo: 'RPOs' };
  const COV = { c0: 'Cover 0', c1: 'Cover 1 (man, one deep)', c2: 'Cover 2', c2m: '2-Man', c3: 'Cover 3', c4: 'Cover 4 (quarters)', c6: 'Cover 6' };
  const top = (o) => { const e = Object.entries(o || {}).sort((a, b) => b[1] - a[1]); return e.length ? e[0] : null; };
  const lab = (M, k) => M[k] || k;

  // ---------- question bank: scheme, plays and tendencies ----------
  const A = typeof SimAdv === 'object' ? SimAdv : null;
  const CON = A ? A.CON : {}, ACOV = A ? A.COV : {};
  const COVK = ['c0', 'c1', 'c2', 'c2m', 'c3', 'c4', 'c6'];
  const covL = (k) => (ACOV[k] && ACOV[k].long) || COV[k] || k;
  const FRL = { over: 'Over (even) front', under: 'Under front', odd: 'Odd / Tite front', bear: 'Bear front (everyone covered up)' };
  const BK = { e: '1st & 10', l: '2nd & long', s: 'short yardage', m: '3rd & medium', L: '3rd & long', rz: 'the red zone', gl: 'the goal line' };
  const RMAP = { iz: 'iz', oz: 'oz', duo: 'duo', power: 'power', counter: 'counter', draw: 'draw', option: 'option', dive: 'iz', jet: 'jet', trap: 'trap', iso: 'iso', toss: 'toss' };
  const PFAM = { quick: ['slant', 'stick', 'spacing', 'snag', 'mesh'], mid: ['smash', 'flood', 'curlflat', 'dagger', 'ycross', 'levels', 'drive', 'hank'], deep: ['fourverts', 'postwheel', 'mills', 'cornerpost', 'shot'], pa: ['pa_boot', 'pa_naked', 'pa_shot', 'pa_yankee'], screen: ['bubble', 'screen_rb', 'jailbreak', 'te_screen'], rpo: ['rpo', 'rpo_glance', 'rpo_stick'] };
  const sk = (t) => E.styleKey(D.teams[t], N);
  const passId = (t) => ({ option: 'pa', power: 'pa', airraid: 'quick', spread: 'quick', vertical: 'deep', balanced: 'mid' })[sk(t)];
  const PASSID = { quick: 'Quick game and screens: get it out fast, high completion rate', deep: 'Vertical shots: big yards per throw, lower completion rate', pa: 'Play action off the run game', mid: 'Balanced dropback: intermediate timing routes' };
  const projRun = (t) => { const p = A && A.profile({ name: t, style: sk(t) }, 'e'); return p ? top(p.runc) : null; };
  const projPers = (t) => { const p = A && A.profile({ name: t, style: sk(t) }, 'e'); return p ? top(p.pers) : null; };
  // the coverage that gives a pass concept the most (or least) trouble, from the sim's concept-vs-coverage matrix
  const covVs = (c, worst) => { const m = CON[c] && CON[c].mat; if (!m) return null; const L = COVK.slice().sort((a, b) => (worst ? m[a] - m[b] : m[b] - m[a])); return (worst ? m[L[0]] < m[L[1]] : m[L[0]] > m[L[1]]) ? L[0] : null; };
  const frontVs = (c, worst) => { const f = CON[c] && CON[c].front; if (!f) return null; const L = Object.keys(FRL).sort((a, b) => (worst ? (f[a] || 0) - (f[b] || 0) : (f[b] || 0) - (f[a] || 0))); const v = (k) => f[k] || 0; return (worst ? v(L[0]) < v(L[1]) : v(L[0]) > v(L[1])) ? L[0] : null; };
  const conL = (c) => (CON[c] && CON[c].label) || lab(RUNC, c);
  function stopRun(t, c, src) { // what front shuts down their favorite run?
    const k = frontVs(c, true); if (!k) return null; const o = Object.keys(FRL); const m = { opts: o.map((x) => FRL[x]), a: o.indexOf(k) };
    return { cat: 'Game plan', q: `${t}'s go-to run is ${conL(c)}${src}. Which front gives it the most trouble?`, ...m, ordered: 1, why: `${conL(c)} beats ${CON[c].beats} and struggles against ${CON[c].fails}.` }; }
  function beatCov(t, cov, share, sit, src) { // which of four concepts attacks their coverage best?
    const pool = shuffle(Object.keys(CON).filter((c) => CON[c].mat)); let pick4 = null;
    for (let i = 0; i < 30 && !pick4; i++) { const s4 = shuffle(pool).slice(0, 4); const v = s4.map((c) => CON[c].mat[cov]); const mx = Math.max(...v); if (v.filter((x) => x === mx).length === 1 && mx >= 1) pick4 = s4; }
    if (!pick4) return null; const best = pick4.reduce((a, c) => (CON[c].mat[cov] > CON[a].mat[cov] ? c : a), pick4[0]);
    return { cat: 'Game plan', q: `${t} plays ${covL(cov)} on ${share} of ${sit}${src}. Which pass concept attacks it best?`, opts: pick4.map(conL), a: pick4.indexOf(best), why: `${conL(best)} beats ${CON[best].beats}.${pick4.filter((c) => c !== best).slice(0, 1).map((c) => ` ${conL(c)} struggles against ${CON[c].fails}.`).join('')}` }; }
  function covForConcept(t, c, sit, src) { // which coverage should you call against their favorite pass concept?
    const k = covVs(c, true); if (!k) return null; const opts = shuffle([k, ...shuffle(COVK.filter((x) => x !== k && CON[c].mat[x] > CON[c].mat[k])).slice(0, 3)]);
    return { cat: 'Game plan', q: `${t} leans on ${conL(c)} ${sit}${src}. Which coverage takes it away best?`, opts: opts.map(covL), a: opts.indexOf(k), why: `${conL(c)} beats ${CON[c].beats}; it struggles against ${CON[c].fails}.` }; }
  function mcNames(right, pool) { const opts = shuffle([right, ...shuffle([...new Set(pool)].filter((x) => x && x !== right)).slice(0, 3)]); return { opts, a: opts.indexOf(right) }; }
  const BANK = [
    (t, T) => { const s = style(t), all = [...new Set(Object.values(E.STYLES).map((x) => x.label))]; const m = mcNames(s, all); return { cat: 'Scheme', q: `What offensive system does ${t} run?`, ...m, why: `${t} runs ${pct(T.run_share)} of the time and completes ${T.comp_pct}% at ${T.pass_ypa} yards an attempt: that profile is ${s}.` }; },
    (t, T) => ({ cat: 'Tendencies', q: `How run-heavy is ${t}?`, opts: ['Pass-first: under 45% runs', 'Leans pass: 45–52%', 'Leans run: 52–58%', 'Run-first: over 58%'], a: bin(T.run_share, [0.45, 0.52, 0.58]), ordered: 1, why: `${pct(T.run_share)} runs, ${ord(R.run[t])} most run-heavy of ${NT}.` }),
    (t, T) => { const k = passId(t), o = Object.keys(PASSID); return { cat: 'Scheme', q: `What is ${t}'s passing game built on?`, opts: o.map((x) => PASSID[x]), a: o.indexOf(k), ordered: 1, why: `${T.comp_pct}% completions (FBS ${N.comp.toFixed(1)}%) at ${T.pass_ypa} yards an attempt (FBS ${N.ypa.toFixed(1)}), with runs on ${pct(T.run_share)} of plays.` }; },
    (t, T) => { if (PT() && PT()[t]) return null; const x = projPers(t); if (!x) return null; const m = mcNames(lab(PERS, x[0]), Object.values(PERS)); return { cat: 'Scheme', q: `What personnel group does a ${style(t)} offense like ${t}'s live in?`, ...m, why: `${style(t)} offenses are built around ${lab(PERS, x[0])}. (Projection from their real run/pass profile; the private site has their charted personnel.)` }; },
    (t, T) => { if (PT() && PT()[t]) return null; const x = projRun(t); if (!x) return null; const m = mcNames(conL(x[0]), Object.keys(CON).filter((c) => CON[c].kind === 'run').map(conL)); return { cat: 'Plays', q: `What run is the core of a ${style(t)} offense like ${t}'s?`, ...m, why: `${conL(x[0])}: it beats ${CON[x[0]] ? CON[x[0]].beats : ''}. (Projected from their style.)` }; },
    (t, T) => { if (PT() && PT()[t]) return null; const p = A && A.profile({ name: t, style: sk(t) }, 'e'); if (!p) return null; for (const [c] of Object.entries(p.runc).sort((a, b) => b[1] - a[1])) { const q = stopRun(t, c, ' (projected from their style)'); if (q) return q; } return null; },
    (t, T) => { if (PT() && PT()[t]) return null; const k = passId(t); for (const c of shuffle(PFAM[k] || [])) { const q = covForConcept(t, c, `in its ${k === 'pa' ? 'play-action' : k === 'deep' ? 'vertical' : k === 'quick' ? 'quick' : 'dropback'} game`, ' (projected from their style)'); if (q) return q; } return null; },
    (t, T) => { const a = R.ypcA[t], b = R.ypaA[t]; const i = a <= 25 && b <= 25 ? 2 : a > 98 && b > 98 ? 3 : a > b ? 0 : 1;
      return { cat: 'Game plan', q: `What's your plan of attack against ${t}'s defense?`, opts: ['Run it: the run defense is the weaker unit', 'Throw it: the pass defense is the weaker unit', 'Be patient: top 25 against both', 'Pick your poison: bottom 40 against both'], a: i, ordered: 1, why: `Run defense allows ${T.rush_ypc_allowed} a carry (${ord(a)}); pass defense allows ${T.pass_ypa_allowed} an attempt (${ord(b)}).` }; },
    (t, T) => { const c = TDp && TDp(t); if (!c) return null; return { cat: 'Tendencies', q: `4th & 2 at your 38. What does ${t}'s head coach do?`, opts: ['Punt it, almost every time', 'Usually punts, goes for it now and then', 'Coin flip: depends on the score', 'Goes for it'], a: bin(c.f4, [1.3, 1.9, 2.5]), ordered: 1, why: `He goes for it ${c.f4.toFixed(1)} times a game, ${ord(c.r4)} most of ${NT}.` }; },
    (t, T) => { const c = TDp && TDp(t); if (!c) return null; return { cat: 'Tendencies', q: `What tempo does ${t} play at?`, opts: ['Slow, milks the clock: under 63 plays a game', 'Average: 63–68', 'Up-tempo: 68–73', 'Fast, no-huddle: 73+'], a: bin(c.ppg, [63, 68, 73]), ordered: 1, why: `${c.ppg.toFixed(0)} offensive plays a game, ${ord(c.rp)} of ${NT}. ${c.ppg >= 70 ? 'Rotate your D-line and keep calls simple.' : c.ppg <= 63 ? 'Fewer possessions: every drive counts more.' : ''}` }; },
    (t, T) => { const s = sk(t), opt = s === 'option', run = T.run_share >= 0.55 || s === 'power';
      return { cat: 'Tendencies', q: `3rd & 2 against ${t}. What's coming?`, opts: ['A downhill run: QB sneak, power, duo', 'The option: keep or pitch', 'A quick throw to the sticks', 'A shot downfield'], a: opt ? 1 : run ? 0 : 2, ordered: 1, why: `${t} runs ${pct(T.run_share)} of the time${opt ? ' out of an option offense' : ''}. ${run || opt ? 'Load the box and win the line of scrimmage.' : 'They trust the quick game here: squeeze the short routes.'}` }; },
    (t, T) => { const k = passId(t); const C = { quick: ['Press man and squeeze the short routes', 'Quick game dies against tight man coverage on the outside.'], deep: ['Two-high safeties: keep everything in front', 'Vertical offenses need one-on-ones deep; two-high shells take them away.'], pa: ['Stay disciplined: eyes on your keys, not the mesh', 'Play action works when linebackers and safeties bite on the run fake.'], mid: ['Mix coverages and disguise', 'Timing offenses read the coverage pre-snap; make them guess.'] };
      const o = Object.keys(C); return { cat: 'Game plan', q: `How should your defense play ${t}'s passing game?`, opts: o.map((x) => C[x][0]), a: o.indexOf(k), ordered: 1, why: `${t}'s passing game is built on ${PASSID[k].split(':')[0].toLowerCase()}. ${C[k][1]}` }; },
  ];
  // private: PFF charting by situation, and how to beat it
  const BKS = ['e', 'l', 's', 'm', 'L', 'rz'];
  const sitN = (o, b) => o && o[b] && o[b].n >= 8;
  const PBANK = [
    (t, P) => { const b = pick(BKS.filter((x) => sitN(P.off, x))); if (!b) return null; const x = top(P.off[b].pers); if (!x) return null; const m = mcNames(lab(PERS, x[0]), Object.values(PERS)); return { cat: 'Film (PFF)', q: `On ${BK[b]}, what personnel does ${t} use most?`, ...m, why: `${lab(PERS, x[0])} on ${pct(x[1])} of ${BK[b]} snaps (${P.off[b].n} charted).` }; },
    (t, P) => { const b = pick(BKS.filter((x) => sitN(P.off, x))); if (!b) return null; const x = top(P.off[b].form); if (!x) return null; const m = mcNames(lab(FORM, x[0]), Object.values(FORM)); return { cat: 'Film (PFF)', q: `On ${BK[b]}, what's ${t}'s favorite formation?`, ...m, why: `${lab(FORM, x[0])}, ${pct(x[1])} of ${BK[b]} snaps.` }; },
    (t, P) => { const b = pick(['e', 'l', 's', 'rz'].filter((x) => sitN(P.off, x) && P.off[x].runc)); if (!b) return null; const x = top(P.off[b].runc); if (!x) return null; const m = mcNames(conL(RMAP[x[0]] || x[0]), Object.values(RUNC)); return { cat: 'Film (PFF)', q: `On ${BK[b]}, what run does ${t} call most?`, ...m, why: `${conL(RMAP[x[0]] || x[0])}, ${pct(x[1])} of their ${BK[b]} runs.` }; },
    (t, P) => { const b = pick(['e', 'l', 'm', 'L', 'rz'].filter((x) => sitN(P.off, x) && P.off[x].passc)); if (!b) return null; const x = top(P.off[b].passc); if (!x) return null; const m = mcNames(lab(PASC, x[0]), Object.values(PASC)); return { cat: 'Film (PFF)', q: `On ${BK[b]}, what does ${t}'s passing game go to?`, ...m, why: `${lab(PASC, x[0])} on ${pct(x[1])} of ${BK[b]} throws.` }; },
    (t, P) => { const b = pick(BKS.filter((x) => sitN(P.off, x))); if (!b) return null; const r = P.off[b].run; return { cat: 'Film (PFF)', q: `On ${BK[b]}, how often does ${t} run?`, opts: ['Under 30%', '30–50%', '50–70%', 'Over 70%'], a: bin(r, [0.3, 0.5, 0.7]), ordered: 1, why: `${pct(r)} runs on ${P.off[b].n} ${BK[b]} snaps.` }; },
    (t, P) => { const L = BKS.filter((x) => sitN(P.off, x)); if (L.length < 4) return null; const s4 = shuffle(L).slice(0, 4), bst = s4.reduce((a, x) => (P.off[x].run > P.off[a].run ? x : a), s4[0]); if (s4.some((x) => x !== bst && P.off[bst].run - P.off[x].run < 0.04)) return null;
      return { cat: 'Film (PFF)', q: `In which situation is ${t} most likely to run?`, opts: s4.map((x) => BK[x].replace(/^the /, '')), a: s4.indexOf(bst), why: s4.map((x) => `${BK[x]} ${pct(P.off[x].run)}`).join(', ') + '.' }; },
    (t, P) => { const b = pick(BKS.filter((x) => P.def && sitN(P.def, x))); if (!b) return null; const x = top(P.def[b].cov); if (!x) return null; const m = mcNames(covL(x[0]), COVK.map(covL)); return { cat: 'Film (PFF)', q: `On ${BK[b]}, what coverage does ${t}'s defense play most?`, ...m, why: `${covL(x[0])} on ${pct(x[1])} of ${BK[b]} snaps.` }; },
    (t, P) => { const b = pick(BKS.filter((x) => P.def && sitN(P.def, x))); if (!b) return null; const v = P.def[b].blitz; return { cat: 'Film (PFF)', q: `On ${BK[b]}, how often does ${t} blitz?`, opts: ['Under 15%', '15–25%', '25–35%', 'Over 35%'], a: bin(v, [0.15, 0.25, 0.35]), ordered: 1, why: `${pct(v)} of ${BK[b]} snaps. ${v >= 0.3 ? 'Have hot routes and screens ready.' : 'Expect four-man rushes and coverage.'}` }; },
    (t, P) => { const L = BKS.filter((x) => P.def && sitN(P.def, x)); if (L.length < 4) return null; const s4 = shuffle(L).slice(0, 4), bst = s4.reduce((a, x) => (P.def[x].blitz > P.def[a].blitz ? x : a), s4[0]); if (s4.some((x) => x !== bst && P.def[bst].blitz - P.def[x].blitz < 0.04)) return null;
      return { cat: 'Film (PFF)', q: `When does ${t}'s defense blitz the most?`, opts: s4.map((x) => BK[x].replace(/^the /, '')), a: s4.indexOf(bst), why: s4.map((x) => `${BK[x]} ${pct(P.def[x].blitz)}`).join(', ') + '.' }; },
    (t, P) => { const b = pick(['e', 'l', 'L', 'm'].filter((x) => P.def && sitN(P.def, x))); if (!b) return null; const x = top(P.def[b].cov); return x ? beatCov(t, x[0], pct(x[1]), BK[b] + ' snaps', ' (PFF)') : null; },
    (t, P) => { const x = top(P.off.e && P.off.e.runc); return x && CON[RMAP[x[0]]] ? stopRun(t, RMAP[x[0]], ' (PFF: ' + pct(x[1]) + ' of early-down runs)') : null; },
    (t, P) => { const b = pick(['L', 'm'].filter((x) => sitN(P.off, x) && P.off[x].passc)); if (!b) return null; const x = top(P.off[b].passc); const c = x && pick(PFAM[x[0]] || []); return c ? covForConcept(t, c, `on ${BK[b]} (${lab(PASC, x[0]).toLowerCase()}, ${pct(x[1])} of throws, PFF)`, '') : null; },
    (t, P) => { const f = top(P.front); if (!f || !FRL[f[0]]) return null; const runs = shuffle(Object.keys(CON).filter((c) => CON[c].kind === 'run' && CON[c].front && CON[c].front[f[0]] != null)); let s4 = null;
      for (let i = 0; i < 20 && !s4; i++) { const c4 = shuffle(runs.concat(shuffle(Object.keys(CON).filter((c) => CON[c].kind === 'run')))).filter((v, j, a) => a.indexOf(v) === j).slice(0, 4); const v = c4.map((c) => (CON[c].front || {})[f[0]] || 0), mx = Math.max(...v); if (mx > 0 && v.filter((y) => y === mx).length === 1) s4 = c4; }
      if (!s4) return null; const bst = s4.reduce((a, c) => (((CON[c].front || {})[f[0]] || 0) > ((CON[a].front || {})[f[0]] || 0) ? c : a), s4[0]);
      return { cat: 'Game plan', q: `${t} lines up in ${/^[AEIOU]/.test(FRL[f[0]]) ? 'an' : 'a'} ${FRL[f[0]]} ${pct(f[1])} of the time (PFF). Which run attacks that front best?`, opts: s4.map(conL), a: s4.indexOf(bst), why: `${conL(bst)} beats ${CON[bst].beats}.` }; },
    (t, P) => { if (P.motion == null) return null; return { cat: 'Film (PFF)', q: `How often does ${t} use pre-snap motion?`, opts: ['Under 25% of snaps', '25–40%', '40–55%', 'Over 55%'], a: bin(P.motion, [0.25, 0.4, 0.55]), ordered: 1, why: `${pct(P.motion)} of snaps. ${P.motion >= 0.45 ? 'Communicate on every shift: they use motion to find out if you’re in man.' : ''}` }; },
    (t, P) => { if (P.rpo == null) return null; return { cat: 'Film (PFF)', q: `How much of ${t}'s offense is RPOs?`, opts: ['Barely any (under 5%)', '5–12%', '12–20%', 'A lot (20%+)'], a: bin(P.rpo, [0.05, 0.12, 0.2]), ordered: 1, why: `${pct(P.rpo)} of plays. ${P.rpo >= 0.12 ? 'Your overhang defenders have to play their keys, not the mesh.' : ''}` }; },
    (t, P) => { const x = top(P.pkg && P.pkg.light); if (!x) return null; const L = { nickel: 'Nickel (5 DBs)', dime: 'Dime (6 DBs)', base: 'Base (4 DBs)', heavy: 'Heavy' }; const m = mcNames(L[x[0]] || x[0], Object.values(L)); return { cat: 'Film (PFF)', q: `When you go to three receivers, what does ${t}'s defense match with?`, ...m, why: `${L[x[0]] || x[0]} ${pct(x[1])} of the time.` }; },
    (t, P) => { if (P.tempo == null) return null; return { cat: 'Film (PFF)', q: `How often does ${t} go no-huddle?`, opts: ['Almost never (under 5%)', 'Sometimes (5–20%)', 'Often (20–40%)', 'It’s their base (40%+)'], a: bin(P.tempo, [0.05, 0.2, 0.4]), ordered: 1, why: `${pct(P.tempo)} of snaps.` }; },
  ];
  function build(t, n) {
    const T = D.teams[t], P = PT() && PT()[t], qs = [];
    const pub = shuffle(BANK).map((f) => { try { return f(t, T); } catch (e) { return null; } }).filter(Boolean);
    const prv = P ? shuffle(PBANK).map((f) => { try { return f(t, P); } catch (e) { return null; } }).filter(Boolean) : [];
    const want = P ? Math.min(prv.length, n - 4) : 0;
    qs.push(...prv.slice(0, want), ...pub.slice(0, n - want));
    return shuffle(qs).slice(0, n);
  }
  function report(t) {
    const T = D.teams[t], P = PT() && PT()[t], c = TDp ? TDp(t) : null, L = [];
    L.push(['Big picture', `${ord(R.rating[t])} in the No Name Index (${T.record}), rating ${T.rating > 0 ? '+' : ''}${T.rating}.`]);
    L.push(['Offense', `${style(t)}: runs ${pct(T.run_share)} of the time. ${T.rush_ypc} a carry (${ord(R.ypc[t])}), ${T.pass_ypa} an attempt (${ord(R.ypa[t])}), ${T.comp_pct}% completions.`]);
    L.push(['Defense', `Allows ${T.rush_ypc_allowed} a carry (${ord(R.ypcA[t])}) and ${T.pass_ypa_allowed} an attempt (${ord(R.ypaA[t])}). Attack ${R.ypcA[t] > R.ypaA[t] ? 'on the ground' : 'through the air'}.`]);
    if (c) L.push(['Coaching', `${c.f4.toFixed(1)} fourth-down tries a game (${ord(c.r4)}), ${c.ppg.toFixed(0)} plays a game (${ord(c.rp)}).`]);
    { const k = passId(t), pr = !P && projPers(t), rr = !P && projRun(t);
      L.push(['Scheme', `${style(t)}. Passing game: ${PASSID[k].toLowerCase()}.${pr ? ` Lives in ${lab(PERS, pr[0])}; core run ${conL(rr[0])} (projected from their style).` : ''}`]);
      const c0 = P ? (top(P.off.e && P.off.e.runc) || [])[0] : rr && rr[0], c = c0 && (RMAP[c0] || c0), fr = c && frontVs(c, true);
      if (c && CON[c]) L.push(['How to stop the run', `${conL(c)} beats ${CON[c].beats}; it struggles against ${CON[c].fails}.${fr ? ` Call the ${FRL[fr]}.` : ''}`]); }
    const R0 = T.roster, who = (k) => R0[k] && R0[k].n ? `${POSN[k]} ${R0[k].n}${R0[k].bb ? ` (No. ${R0[k].bb} prospect)` : ''}` : null;
    L.push(['Key players', ['QB', 'RB', 'WR1', 'TE', 'EDGE', 'DT', 'LB', 'CB1', 'S'].map(who).filter(Boolean).join(' · ')]);
    if (P) {
      const e = P.off.e || {}, f = (o, M) => { const x = top(o); return x ? `${lab(M, x[0])} ${pct(x[1])}` : '—'; };
      L.push(['Film: offense (PFF)', `Early downs: ${f(e.pers, PERS)} personnel, ${f(e.form, FORM)}; runs ${f(e.runc, RUNC)}; passes ${f(e.passc, PASC)}. 3rd & long: ${f(P.off.L && P.off.L.passc, PASC)}. Short yardage runs ${P.off.s ? pct(P.off.s.run) : '—'}, red zone ${P.off.rz ? pct(P.off.rz.run) : '—'}. Motion ${P.motion != null ? pct(P.motion) : '—'}, RPO ${P.rpo != null ? pct(P.rpo) : '—'}.`]);
      L.push(['Film: defense (PFF)', `1st down: ${f(P.def.e && P.def.e.cov, COV)}, blitz ${P.def.e ? pct(P.def.e.blitz) : '—'}. 3rd & long: ${f(P.def.L && P.def.L.cov, COV)}, blitz ${P.def.L ? pct(P.def.L.blitz) : '—'}. Vs 3 WR: ${f(P.pkg && P.pkg.light, { nickel: 'Nickel', dime: 'Dime', base: 'Base', heavy: 'Heavy' })}. Front: ${f(P.front, { over: 'Over', under: 'Under', odd: 'Odd / Tite' })}.`]);
    }
    return L;
  }

  // ---------- saved results ----------
  const KEY = 'nniScout';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const store = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  const best = (t) => load()[t] || null;
  const ACE = 0.8;
  const aced = (t) => { const b = best(t); return !!(b && b.s / b.n >= ACE); };
  const grade = (f) => (f >= 0.93 ? 'A+' : f >= 0.85 ? 'A' : f >= 0.75 ? 'B' : f >= 0.65 ? 'C' : f >= 0.5 ? 'D' : 'F');

  // ---------- UI ----------
  let Q = null; // { t, qs, i, s, ans: [] }
  function oppGuess() {
    const sd = document.querySelector('#side .on'), s = sd ? sd.dataset.s : 'home';
    const mode = document.querySelector('#mode .on'), any = mode && mode.dataset.m === 'any';
    let away, home;
    if (any) { away = ($('away') || {}).value; home = ($('home') || {}).value; }
    else { const sl = $('slate'); const g = sl && D.games && D.games[+sl.value]; if (g) { away = g.away; home = g.home; } }
    return s === 'away' ? home : s === 'home' ? away : home;
  }
  function card() {
    let c = $('scoutCard'); if (!c) { const st = $('setup'); if (!st) return; c = document.createElement('div'); c.id = 'scoutCard'; st.appendChild(c); }
    return c;
  }
  function home(t) {
    const c = card(); if (!c) return; t = t && D.teams[t] ? t : oppGuess() || TEAMS[0]; const b = best(t), P = PT() && PT()[t];
    const n = P ? 15 : 12, sc = load(), done = Object.keys(sc).length;
    c.innerHTML = `<div class="h2">🔎 Scouting Lab</div>
      <p class="hint">Study any team, then take an in-depth quiz on it${P ? ': season stats, the head coach’s habits, key players, and PFF film tendencies' : ': season stats, the head coach’s habits and key players'}. Score ${Math.round(ACE * 100)}% or better on your opponent and your staff gets a small edge against them on game day.</p>
      <div class="sc-row"><select id="scTeam" aria-label="Team to scout">${TEAMS.map((x) => `<option${x === t ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>
      <button class="btn" data-sc="rep">📋 Scouting report</button><button class="btn primary" data-sc="quiz">🧠 Quiz: ${n} questions</button></div>
      <div class="hint">${b ? `Your best on ${esc(t)}: ${b.s}/${b.n} (${grade(b.s / b.n)})${aced(t) ? ' · 📼 scouted' : ''}` : `You haven’t scouted ${esc(t)} yet.`}${done ? ` · ${done} team${done > 1 ? 's' : ''} scouted` : ''}</div>
      <div id="scBody"></div>`;
  }
  function showReport(t) {
    const B = $('scBody'); if (!B) return;
    B.innerHTML = `<div class="sc-rep">${report(t).map(([h, x]) => `<div><b>${esc(h)}</b><div>${esc(x)}</div></div>`).join('')}</div><button class="btn primary" data-sc="quiz" style="width:100%;margin-top:8px">🧠 Ready: take the quiz</button>`;
  }
  function startQuiz(t) { const P = PT() && PT()[t]; Q = { t, qs: build(t, P ? 15 : 12), i: 0, s: 0, ans: [] }; renderQ(); }
  function renderQ() {
    const B = $('scBody'); if (!B || !Q) return; const q = Q.qs[Q.i], a = Q.ans[Q.i];
    if (!q) return finish();
    B.innerHTML = `<div class="sc-q"><div class="sc-meta"><span>${esc(q.cat)}</span><span>Question ${Q.i + 1} of ${Q.qs.length} · ${Q.s} right</span></div>
      <div class="sc-bar"><div style="width:${100 * Q.i / Q.qs.length}%"></div></div>
      <b class="sc-qt">${esc(q.q)}</b>
      ${q.opts.map((o, i) => `<button class="sc-opt${a != null ? (i === q.a ? ' ok' : i === a ? ' no' : '') : ''}" data-sco="${i}" ${a != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
      ${a != null ? `<div class="sc-why">${a === q.a ? '✅ Right.' : '❌ Not quite.'} ${esc(q.why)}</div><button class="btn primary" data-sc="next" style="width:100%">${Q.i + 1 < Q.qs.length ? 'Next question ➡️' : 'See your grade'}</button>` : ''}</div>`;
  }
  function finish() {
    const B = $('scBody'), f = Q.s / Q.qs.length, sc = load(), prev = sc[Q.t];
    if (!prev || Q.s / Q.qs.length > prev.s / prev.n) { sc[Q.t] = { s: Q.s, n: Q.qs.length, at: Date.now() }; store(sc); }
    const cats = {}; Q.qs.forEach((q, i) => { const c = cats[q.cat] || (cats[q.cat] = [0, 0]); c[1]++; if (Q.ans[i] === q.a) c[0]++; });
    const miss = Q.qs.map((q, i) => (Q.ans[i] !== q.a ? q : null)).filter(Boolean);
    B.innerHTML = `<div class="sc-done"><div class="sc-grade">${grade(f)}</div><b>${Q.s}/${Q.qs.length} on ${esc(Q.t)}</b>
      <div class="hint">${f >= ACE ? `📼 Scouted. When you play ${esc(Q.t)} in the Game Sim, your staff knows their tendencies: a small edge on both sides of the ball.` : `Get to ${Math.round(ACE * 100)}% to earn the game-day edge.`}</div>
      <div class="sc-cats">${Object.entries(cats).map(([k, [r, n]]) => `<span class="tact-tag">${esc(k)} ${r}/${n}</span>`).join('')}</div>
      ${miss.length ? `<details><summary>Review the ${miss.length} you missed</summary>${miss.map((q) => `<div class="sc-miss"><b>${esc(q.q)}</b><div>${esc(q.opts[q.a])}: ${esc(q.why)}</div></div>`).join('')}</details>` : ''}
      <div class="sc-row"><button class="btn" data-sc="rep">📋 Study the report</button><button class="btn primary" data-sc="quiz">🔁 New quiz</button></div></div>`;
    Q = null;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sc], [data-sco]'); if (!b || !b.closest('#scoutCard')) return;
    const t = ($('scTeam') || {}).value;
    if (b.dataset.sco != null && Q) { const i = +b.dataset.sco; if (Q.ans[Q.i] != null) return; Q.ans[Q.i] = i; if (i === Q.qs[Q.i].a) Q.s++; renderQ(); return; }
    const k = b.dataset.sc;
    if (k === 'rep') { Q = null; showReport(t); }
    if (k === 'quiz') startQuiz(t);
    if (k === 'next') { Q.i++; renderQ(); }
    const c = $('scBody'); if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'scTeam') { Q = null; home(e.target.value); return; }
    if (['slate', 'away', 'home', 'neutral'].includes(e.target.id)) setTimeout(() => { if (!Q) home(); }, 30);
  });
  document.addEventListener('click', (e) => { if (e.target.closest('#side [data-s], #mode [data-m]') && !Q) setTimeout(() => home(), 30); });

  // ---------- game day: a scouted opponent ----------
  let G = null;
  window.addEventListener('nni:start', (ev) => {
    const d = ev.detail || {}; G = d.g ? { g: d.g, me: d.me } : null;
    if (!G || !G.me || G.me === 'watch') return; const opp = G.me === 'home' ? 'away' : 'home', t = G.g[opp].name;
    G.g._scouted = aced(t) ? G.me : null;
    if (G.g._scouted) G.g.log.push({ q: G.g.qtr, clock: G.g.clock, type: 'info', text: `📼 You scouted ${t} (${best(t).s}/${best(t).n}): your staff knows their tendencies.` });
  });
  const prevBX = globalThis.NNIPRO_BX;
  globalThis.NNIPRO_BX = function (g, play, def) {
    let a = null; if (typeof prevBX === 'function') { try { a = prevBX(g, play, def); } catch (e) { a = null; } }
    const me = g && g._scouted; if (!me || !g.poss || !play || g.ko || g.pat || !E.OFF_PLAYS[play] || E.OFF_PLAYS[play].kind === 'st') return a;
    const b = g.poss === me ? { comp: 0.006, rym: 1.01, pym: 1.01 } : { comp: -0.006, rym: 0.99, pym: 0.99 };
    if (!a) return b; const o = Object.assign({}, a); o.comp = (a.comp || 0) + b.comp; o.rym = (a.rym || 1) * b.rym; o.pym = (a.pym || 1) * b.pym; return o;
  };
  const boot = () => { if ($('setup')) home(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 50)); else setTimeout(boot, 50);
  // a pop-up quiz (Dynasty weekly prep): done(score, total) when closed
  function modal(t, n, done, intro) {
    const qs = build(t, n); let i = 0, s = 0, ans = null; const w = document.createElement('div'); w.className = 'sc-modal'; document.body.appendChild(w);
    const draw = () => {
      const q = qs[i];
      if (!q) { const f = s / qs.length, sc = load(), pr = sc[t]; if (!pr || f > pr.s / pr.n) { sc[t] = { s, n: qs.length, at: Date.now() }; store(sc); }
        w.innerHTML = `<div class="sc-mbox"><div class="sc-done"><div class="sc-grade">${grade(f)}</div><b>${s}/${qs.length} on ${esc(t)}</b><div class="hint">${esc(intro && intro.done ? intro.done(s, qs.length) : '')}</div><button class="btn primary" data-mx="1" style="width:100%">✅ Back to the office</button></div></div>`; return; }
      w.innerHTML = `<div class="sc-mbox"><div class="sc-q"><div class="sc-meta"><span>${esc(intro && intro.title || 'Scouting quiz')} · ${esc(q.cat)}</span><span>${i + 1}/${qs.length} · ${s} right</span></div><div class="sc-bar"><div style="width:${100 * i / qs.length}%"></div></div>
        <b class="sc-qt">${esc(q.q)}</b>${q.opts.map((o, k) => `<button class="sc-opt${ans != null ? (k === q.a ? ' ok' : k === ans ? ' no' : '') : ''}" data-mo="${k}" ${ans != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
        ${ans != null ? `<div class="sc-why">${ans === q.a ? '✅ Right.' : '❌ Not quite.'} ${esc(q.why)}</div><button class="btn primary" data-mn="1" style="width:100%">${i + 1 < qs.length ? 'Next ➡️' : 'Finish'}</button>` : '<button class="btn" data-mx="0" style="width:100%;opacity:.7">✕ Skip the rest</button>'}</div></div>`;
    };
    w.addEventListener('click', (e) => {
      const o = e.target.closest('[data-mo]'), nx = e.target.closest('[data-mn]'), x = e.target.closest('[data-mx]');
      if (o && ans == null) { ans = +o.dataset.mo; if (ans === qs[i].a) s++; draw(); }
      else if (nx) { i++; ans = null; draw(); }
      else if (x) { if (x.dataset.mx === '0') i = qs.length; if (i < qs.length) { draw(); return; } w.remove(); try { done && done(s, qs.length); } catch (err) { console.error(err); } }
      else if (e.target === w) { /* stay open */ }
    });
    draw(); return w;
  }
  return { build, report, best, aced, modal };
})();
/*/SCOUT*/
