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

  // ---------- question bank ----------
  // each returns { cat, q, opts: [...], a: index, why } or null; `ordered` keeps bins in order
  function mcNames(right, pool) { const opts = shuffle([right, ...shuffle([...new Set(pool)].filter((x) => x && x !== right)).slice(0, 3)]); return { opts, a: opts.indexOf(right) }; }
  const BANK = [
    (t, T) => { const s = style(t), all = [...new Set(Object.values(E.STYLES).map((x) => x.label))]; const m = mcNames(s, all); return { cat: 'Offense', q: `What kind of offense does ${t} run?`, ...m, why: `${t} runs the ball ${pct(T.run_share)} of the time and completes ${T.comp_pct}% at ${T.pass_ypa} yards an attempt: that profile reads as ${s}.` }; },
    (t, T) => ({ cat: 'Offense', q: `About how often does ${t} run the ball?`, opts: ['Under 45% of plays', '45–52%', '52–58%', 'Over 58%'], a: bin(T.run_share, [0.45, 0.52, 0.58]), ordered: 1, why: `${pct(T.run_share)} runs, ${ord(R.run[t])} most run-heavy of ${NT}.` }),
    (t, T) => ({ cat: 'Offense', q: `Where does ${t}'s run game rank nationally in yards per carry?`, opts: ['Top 25', '26th–60th', '61st–100th', '101st or worse'], a: bin(R.ypc[t], [26, 61, 101]), ordered: 1, why: `${T.rush_ypc} yards a carry, ${ord(R.ypc[t])} of ${NT}.` }),
    (t, T) => ({ cat: 'Offense', q: `Where does ${t}'s passing game rank in yards per attempt?`, opts: ['Top 25', '26th–60th', '61st–100th', '101st or worse'], a: bin(R.ypa[t], [26, 61, 101]), ordered: 1, why: `${T.pass_ypa} yards an attempt, ${ord(R.ypa[t])} of ${NT}.` }),
    (t, T) => ({ cat: 'Offense', q: `What's ${t}'s completion rate?`, opts: ['Under 58%', '58–62%', '62–66%', 'Over 66%'], a: bin(T.comp_pct, [58, 62, 66]), ordered: 1, why: `${T.comp_pct}%, ${ord(R.comp[t])} nationally (FBS average ${N.comp.toFixed(1)}%).` }),
    (t, T) => { const a = R.ypcA[t], b = R.ypaA[t]; const i = a <= 25 && b <= 25 ? 2 : a > 98 && b > 98 ? 3 : a > b ? 0 : 1;
      return { cat: 'Defense', q: `Where should you attack ${t}'s defense?`, opts: ['On the ground: the run defense is the weaker unit', 'Through the air: the pass defense is the weaker unit', 'Neither: top 25 against both', 'Anywhere: bottom 40 against both'], a: i, ordered: 1, why: `Run defense allows ${T.rush_ypc_allowed} a carry (${ord(a)}); pass defense allows ${T.pass_ypa_allowed} an attempt (${ord(b)}).` }; },
    (t, T) => ({ cat: 'Defense', q: `How many yards a carry does ${t}'s defense allow?`, opts: ['Under 3.5', '3.5–4.2', '4.2–5.0', '5.0 or more'], a: bin(T.rush_ypc_allowed, [3.5, 4.2, 5.0]), ordered: 1, why: `${T.rush_ypc_allowed} a carry, ${ord(R.ypcA[t])} of ${NT} (FBS average ${N.rush.toFixed(2)}).` }),
    (t, T) => { const c = TDp && TDp(t); if (!c) return null; return { cat: 'Coaching', q: `How often does ${t}'s head coach go for it on 4th down?`, opts: ['Rarely: under 1.3 tries a game', 'Normal: 1.3–2.0', 'Aggressive: 2.0–2.7', 'One of the most aggressive: 2.7+'], a: bin(c.f4, [1.3, 2.0, 2.7]), ordered: 1, why: `${c.f4.toFixed(1)} fourth-down tries a game, ${ord(c.r4)} of ${NT}. Expect ${c.f4 >= 2 ? 'them to go for it from your side of the 50' : 'punts and field goals'}.` }; },
    (t, T) => { const c = TDp && TDp(t); if (!c) return null; return { cat: 'Coaching', q: `What pace does ${t} play at?`, opts: ['Slow: under 63 plays a game', 'Average: 63–68', 'Up-tempo: 68–73', 'Fast: 73+'], a: bin(c.ppg, [63, 68, 73]), ordered: 1, why: `${c.ppg.toFixed(0)} offensive plays a game, ${ord(c.rp)} of ${NT}. ${c.ppg >= 70 ? 'Sub fast and have your D-line rotation ready.' : c.ppg <= 63 ? 'Fewer possessions: every drive counts more.' : ''}` }; },
    (t, T) => { const qb = T.roster.QB && T.roster.QB.n; if (!qb) return null; const m = mcNames(qb, TEAMS.map((x) => D.teams[x].roster && D.teams[x].roster.QB && D.teams[x].roster.QB.n)); return { cat: 'Personnel', q: `Who's ${t}'s starting quarterback?`, ...m, why: `#${T.roster.QB.num || '?'} ${qb} (${T.roster.QB.c || ''}).` }; },
    (t, T) => { const k = pick(['RB', 'WR1', 'TE', 'EDGE', 'CB1', 'LB']), p = T.roster[k]; if (!p || !p.n) return null; const m = mcNames(p.n, TEAMS.map((x) => D.teams[x].roster && D.teams[x].roster[k] && D.teams[x].roster[k].n)); return { cat: 'Personnel', q: `Who's ${t}'s ${ROLE[k]}?`, ...m, why: `#${p.num || '?'} ${p.n}${p.c ? ' (' + p.c + ')' : ''}.` }; },
    (t, T) => { const L = Object.entries(T.roster).filter(([k, p]) => p && p.bb > 0).sort((a, b) => a[1].bb - b[1].bb); if (!L.length) return null; const [k, p] = L[0];
      const others = Object.entries(T.roster).filter(([k2, q]) => q && q.n && q.n !== p.n && !['K', 'P'].includes(k2)).map(([k2, q]) => `${POSN[k2] || k2} ${q.n}`);
      const m = mcNames(`${POSN[k] || k} ${p.n}`, others); return { cat: 'Personnel', q: `Which ${t} player is the highest-rated NFL draft prospect?`, ...m, why: `${p.n} is No. ${p.bb} on the 2027 big board${L[1] ? `; next is ${L[1][1].n} (No. ${L[1][1].bb})` : ''}. Know where he lines up every snap.` }; },
    (t, T) => ({ cat: 'Big picture', q: `Where is ${t} in the No Name Index?`, opts: ['Top 10', '11th–25th', '26th–60th', '61st or lower'], a: bin(R.rating[t], [11, 26, 61]), ordered: 1, why: `${ord(R.rating[t])}, rating ${T.rating > 0 ? '+' : ''}${T.rating} (${T.record}).` }),
    (t, T) => { const m = mcNames(T.record, shuffle(TEAMS).map((x) => D.teams[x].record)); return { cat: 'Big picture', q: `What's ${t}'s record?`, ...m, why: `${t} is ${T.record}.` }; },
    (t, T) => { const run = T.run_share >= 0.55 || ['Option', 'Power run'].includes(style(t)); const opt = style(t) === 'Option';
      const opts = ['Run it: QB sneak or inside run', 'Option keep or pitch', 'Quick pass to the sticks', 'Take a deep shot'];
      return { cat: 'Situations', q: `3rd & 2 against ${t}. What do they most likely call?`, opts, a: opt ? 1 : run ? 0 : 2, ordered: 1, why: `${t} runs ${pct(T.run_share)} of the time${opt ? ' out of an option offense' : ''}. ${run ? 'Load the box.' : 'They trust the quick game here: squeeze the short routes.'}` }; },
  ];
  // private: PFF charting
  const PBANK = [
    (t, P) => { const x = top(P.off.e && P.off.e.pers); if (!x) return null; const m = mcNames(lab(PERS, x[0]), Object.values(PERS)); return { cat: 'Film (PFF)', q: `On early downs, which personnel group does ${t} use most?`, ...m, why: `${lab(PERS, x[0])} on ${pct(x[1])} of 1st-and-10 snaps.` }; },
    (t, P) => { const x = top(P.off.e && P.off.e.form); if (!x) return null; const m = mcNames(lab(FORM, x[0]), Object.values(FORM)); return { cat: 'Film (PFF)', q: `${t}'s favorite formation on early downs?`, ...m, why: `${lab(FORM, x[0])}, ${pct(x[1])} of early-down snaps.` }; },
    (t, P) => { const x = top(P.off.e && P.off.e.runc); if (!x) return null; const m = mcNames(lab(RUNC, x[0]), Object.values(RUNC)); return { cat: 'Film (PFF)', q: `What's ${t}'s bread-and-butter run?`, ...m, why: `${lab(RUNC, x[0])} is ${pct(x[1])} of their early-down runs.` }; },
    (t, P) => { const x = top(P.off.L && P.off.L.passc); if (!x) return null; const m = mcNames(lab(PASC, x[0]), Object.values(PASC)); return { cat: 'Film (PFF)', q: `3rd & long: what does ${t}'s passing game go to?`, ...m, why: `${lab(PASC, x[0])} on ${pct(x[1])} of 3rd-and-long throws (${P.off.L.n} snaps charted).` }; },
    (t, P) => { const s = P.off.s; if (!s || s.n < 5) return null; return { cat: 'Film (PFF)', q: `Short yardage: how often does ${t} run?`, opts: ['Under 50%', '50–65%', '65–80%', 'Over 80%'], a: bin(s.run, [0.5, 0.65, 0.8]), ordered: 1, why: `${pct(s.run)} runs on ${s.n} short-yardage snaps.` }; },
    (t, P) => { const s = P.off.rz; if (!s || s.n < 5) return null; return { cat: 'Film (PFF)', q: `In the red zone, how often does ${t} run?`, opts: ['Under 40%', '40–55%', '55–70%', 'Over 70%'], a: bin(s.run, [0.4, 0.55, 0.7]), ordered: 1, why: `${pct(s.run)} runs inside the 20 (${s.n} snaps).` }; },
    (t, P) => { const s = P.def && P.def.L; if (!s) return null; return { cat: 'Film (PFF)', q: `3rd & long: how often does ${t}'s defense blitz?`, opts: ['Under 15%', '15–25%', '25–35%', 'Over 35%'], a: bin(s.blitz, [0.15, 0.25, 0.35]), ordered: 1, why: `${pct(s.blitz)} of 3rd-and-long snaps. ${s.blitz >= 0.3 ? 'Have your hot routes and screens ready.' : 'Expect four-man rushes and coverage: be patient.'}` }; },
    (t, P) => { const x = top(P.def && P.def.e && P.def.e.cov); if (!x) return null; const m = mcNames(lab(COV, x[0]), Object.values(COV)); return { cat: 'Film (PFF)', q: `On 1st & 10, what's ${t}'s favorite coverage?`, ...m, why: `${lab(COV, x[0])} on ${pct(x[1])} of early downs.` }; },
    (t, P) => { const x = top(P.def && P.def.L && P.def.L.cov); if (!x) return null; const m = mcNames(lab(COV, x[0]), Object.values(COV)); return { cat: 'Film (PFF)', q: `On 3rd & long, what coverage does ${t} trust most?`, ...m, why: `${lab(COV, x[0])}, ${pct(x[1])} of 3rd-and-long snaps.` }; },
    (t, P) => { if (P.motion == null) return null; return { cat: 'Film (PFF)', q: `How often does ${t} use pre-snap motion?`, opts: ['Under 25% of snaps', '25–40%', '40–55%', 'Over 55%'], a: bin(P.motion, [0.25, 0.4, 0.55]), ordered: 1, why: `${pct(P.motion)} of snaps.` }; },
    (t, P) => { if (P.rpo == null) return null; return { cat: 'Film (PFF)', q: `How much of ${t}'s offense is RPOs?`, opts: ['Barely any (under 5%)', '5–12%', '12–20%', 'A lot (20%+)'], a: bin(P.rpo, [0.05, 0.12, 0.2]), ordered: 1, why: `${pct(P.rpo)} of plays. ${P.rpo >= 0.12 ? 'Your linebackers and overhang defenders have to stay disciplined.' : ''}` }; },
    (t, P) => { const x = top(P.pkg && P.pkg.light); if (!x) return null; const m = mcNames({ nickel: 'Nickel (5 DBs)', dime: 'Dime (6 DBs)', base: 'Base (4 DBs)', heavy: 'Heavy' }[x[0]] || x[0], ['Nickel (5 DBs)', 'Dime (6 DBs)', 'Base (4 DBs)', 'Heavy']); return { cat: 'Film (PFF)', q: `When you go to three receivers, what does ${t}'s defense match with?`, ...m, why: `${pct(x[1])} of the time.` }; },
  ];
  function build(t, n) {
    const T = D.teams[t], P = PT() && PT()[t], qs = [];
    const pub = shuffle(BANK).map((f) => { try { return f(t, T); } catch (e) { return null; } }).filter(Boolean);
    const prv = P ? shuffle(PBANK).map((f) => { try { return f(t, P); } catch (e) { return null; } }).filter(Boolean) : [];
    const want = P ? Math.min(prv.length, Math.ceil(n / 2)) : 0;
    qs.push(...prv.slice(0, want), ...pub.slice(0, n - want));
    return shuffle(qs).slice(0, n);
  }
  function report(t) {
    const T = D.teams[t], P = PT() && PT()[t], c = TDp ? TDp(t) : null, L = [];
    L.push(['Big picture', `${ord(R.rating[t])} in the No Name Index (${T.record}), rating ${T.rating > 0 ? '+' : ''}${T.rating}.`]);
    L.push(['Offense', `${style(t)}: runs ${pct(T.run_share)} of the time. ${T.rush_ypc} a carry (${ord(R.ypc[t])}), ${T.pass_ypa} an attempt (${ord(R.ypa[t])}), ${T.comp_pct}% completions.`]);
    L.push(['Defense', `Allows ${T.rush_ypc_allowed} a carry (${ord(R.ypcA[t])}) and ${T.pass_ypa_allowed} an attempt (${ord(R.ypaA[t])}). Attack ${R.ypcA[t] > R.ypaA[t] ? 'on the ground' : 'through the air'}.`]);
    if (c) L.push(['Coaching', `${c.f4.toFixed(1)} fourth-down tries a game (${ord(c.r4)}), ${c.ppg.toFixed(0)} plays a game (${ord(c.rp)}).`]);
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
  return { build, report, best, aced };
})();
/*/SCOUT*/
