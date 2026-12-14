/*PRO*/
// 🧠 The No Name Index: the coaching staff's tools for the Game Sim.
// Self-scout (and defenses that key on your habits), an opponent scouting report, the officiating crew, a scripted
// opening 15, tempo (huddle / hurry-up / no-huddle / milk), a two-point chart and clock assistant from win
// probability, postgame EPA grades and hidden yardage. In Dynasty, your weekly install and your analytics staff count.
const NNIPRO = (() => {
  const E = SimEngine, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const pct = (x) => `${Math.round(x * 100)}%`;
  const OFFK = ['inside_run', 'outside_run', 'qb_sneak', 'screen', 'short_pass', 'medium_pass', 'deep_pass', 'play_action'];
  const DEFK = ['base', 'run_stop', 'blitz', 'cover2', 'prevent'];
  const LAB = (k) => (E.OFF_PLAYS[k] && E.OFF_PLAYS[k].label) || (E.DEF_CALLS && E.DEF_CALLS[k] && E.DEF_CALLS[k].label) || k;
  const kindOf = (k) => (E.OFF_PLAYS[k] ? E.OFF_PLAYS[k].kind : null);
  let cur = null;
  const dyn = () => (typeof window.NNIDYNPRO === 'object' ? window.NNIDYNPRO : null);

  // ---------- situations ----------
  const BK = { e: '1st down', l: '2nd & long', s: 'Short yardage', m: '3rd & medium', L: '3rd & long', rz: 'Red zone' };
  function bucket(down, togo, ball) { if (ball >= 80) return 'rz'; if (down >= 2 && togo <= 2) return 's'; if (down === 1) return 'e'; if (down === 2) return togo >= 7 ? 'l' : 'e'; return togo >= 7 ? 'L' : 'm'; }
  const myPlays = (g, side) => g.log.filter((e) => e.side === side && e.offKey && kindOf(e.offKey) && kindOf(e.offKey) !== 'st' && e.dd && e.down);

  // ---------- officiating crews ----------
  const REFS = ['Ron Snodgrass', 'Duane Heydt', 'Kevin Mar', 'Gary Patterson', 'Mike Defee', 'Ken Williamson', 'Tom Ritter', 'Jeff Servinski', 'Reggie Smith', 'Brad Van Vark', 'Jerry Magallanes', 'Scott Novak'];
  function crew() {
    const n = REFS[Math.floor(Math.random() * REFS.length)], m = +(0.82 + Math.random() * 0.45).toFixed(2), pi = +(0.75 + Math.random() * 0.6).toFixed(2);
    const t = m >= 1.12 ? 'flag-happy' : m <= 0.9 ? 'lets them play' : 'average flag count';
    return { n: `Referee ${n}'s crew`, m, pi, note: `${t}${pi >= 1.15 ? ', calls pass interference tight' : pi <= 0.88 ? ', lets DBs get physical' : ''}` };
  }

  // ---------- 📝 scripted opening 15 ----------
  const TPL = {
    bal: ['📋 Balanced', ['inside_run', 'short_pass', 'outside_run', 'play_action', 'screen', 'medium_pass', 'inside_run', 'deep_pass', 'short_pass', 'outside_run', 'play_action', 'screen', 'medium_pass', 'inside_run', 'deep_pass']],
    run: ['🏃 Establish the run', ['inside_run', 'inside_run', 'outside_run', 'play_action', 'inside_run', 'short_pass', 'outside_run', 'inside_run', 'play_action', 'screen', 'inside_run', 'outside_run', 'deep_pass', 'inside_run', 'medium_pass']],
    air: ['🛫 Spread them out', ['short_pass', 'screen', 'medium_pass', 'short_pass', 'inside_run', 'deep_pass', 'short_pass', 'screen', 'medium_pass', 'outside_run', 'short_pass', 'play_action', 'medium_pass', 'screen', 'deep_pass']],
    shot: ['🎯 Shots early', ['play_action', 'deep_pass', 'inside_run', 'short_pass', 'play_action', 'outside_run', 'deep_pass', 'screen', 'inside_run', 'medium_pass', 'play_action', 'short_pass', 'outside_run', 'deep_pass', 'inside_run']],
  };
  const scriptIdx = (g) => myPlays(g, cur.me).length;
  const scripted = (g) => { const P = g._pro; return P && P.script && scriptIdx(g) < P.script.length ? P.script[scriptIdx(g)] : null; };

  // ---------- the per-snap hook the engine calls (scripts, install, tempo, fatigue, chemistry) ----------
  globalThis.NNIPRO_BX = function (g, play, defCall) {
    const P = g._pro; if (!P || !cur || !g.poss) return null;
    const me = P.me, off = g.poss, bx = { comp: 0, pym: 1, rym: 1 };
    let any = false;
    if (off === me) {
      if (P.script && play && P.si < P.script.length && P.script[P.si] === play) { bx.comp += 0.02; bx.pym *= 1.05; bx.rym *= 1.05; any = true; } // rehearsed all week
      if (P.inst && play && OFFK.includes(play)) { if (P.inst.o.includes(play)) { bx.comp += 0.01; bx.pym *= 1.03; bx.rym *= 1.03; } else { bx.comp -= 0.03; bx.pym *= 0.93; bx.rym *= 0.93; } any = true; } // repped all week / never repped it
      const T = g.tempo && g.tempo[me];
      if ((T === 'fast' || T === 'nohud') && P.drv >= 2) { const k = T === 'nohud' ? 1.05 : 1.03; bx.pym *= k; bx.rym *= k; any = true; } // their defense can't catch its breath
      if (P.chem != null && g.qtr >= 4 && Math.abs(g.score.home - g.score.away) <= 8) { const k = 1 + (P.chem - 60) / 1000; bx.pym *= k; bx.rym *= k; bx.comp += (P.chem - 60) / 2000; any = true; } // chemistry shows up late in close games
    } else if (me === 'home' || me === 'away') {
      if (P.inst && defCall && DEFK.includes(defCall)) { if (P.inst.d.includes(defCall)) { bx.comp -= 0.01; bx.pym *= 0.97; bx.rym *= 0.97; } else { bx.comp += 0.02; bx.pym *= 1.05; bx.rym *= 1.05; } any = true; }
      if (P.gas > 0) { bx.pym *= 1.04; bx.rym *= 1.04; any = true; } // your defense is gassed after a quick three-and-out
      if (P.chem != null && g.qtr >= 4 && Math.abs(g.score.home - g.score.away) <= 8) { const k = 1 - (P.chem - 60) / 1000; bx.pym *= k; bx.rym *= k; any = true; }
    }
    return any ? bx : null;
  };

  // ---------- defenses that key on your habits; no-huddle stops substitutions ----------
  const aiD0 = E.aiDefense;
  E.aiDefense = function (g) {
    let d = aiD0.call(E, g);
    try {
      const P = g._pro; if (!P || g.poss !== P.me || g.ko || g.pat) return d;
      P.keyed = null;
      if (g.tempo && g.tempo[P.me] === 'nohud' && P.lastDef && g.rng() < 0.4) { P.stuck = true; return P.lastDef; } // caught in the wrong call
      P.stuck = false;
      const b = bucket(g.down, g.togo, g.ball), L = myPlays(g, P.me).filter((e) => bucket(e.down, e.togo, e.ball0 ?? g.ball) === b);
      if (L.length >= 5) {
        const runs = L.filter((e) => kindOf(e.offKey) === 'run').length / L.length, key = Math.abs(runs - 0.5);
        if (key > 0.2 && g.rng() < (key - 0.2) * 1.7 * P.dq) { d = runs > 0.5 ? 'run_stop' : g.togo >= 7 ? 'cover2' : 'blitz'; P.keyed = { b, runs, n: L.length }; }
      }
      P.lastDef = d;
    } catch (err) { /* keep the base call */ }
    return d;
  };
  // ---------- the 4th-down bot is only as good as your analytics staff (Dynasty) ----------
  const f4 = E.fourth;
  E.fourth = function (g) {
    const f = f4.call(E, g), P = g._pro; if (!P || P.an == null) return f;
    const sd = P.an ? Math.max(0.004, (95 - P.an) / 700) : 0.06, h = (k) => { let x = Math.sin((g.qtr * 977 + g.clock * 13 + g.ball * 7 + k * 101) % 10007) * 43758.5; x -= Math.floor(x); return (x - 0.5) * 3.4 * sd; };
    const o = Object.assign({}, f); for (const [i, k] of ['go', 'punt', 'fg'].entries()) if (o[k] != null) o[k] = Math.max(0, Math.min(1, o[k] + h(i)));
    let best = 'go'; for (const k of ['punt', 'fg']) if (o[k] != null && o[k] > o[best]) best = k; o.best = best; o.rough = !P.an || P.an < 70; return o;
  };

  // ---------- 🔎 scouting report: what the other team does, sampled from its own play-caller ----------
  function sample(g, side, fnName, b) {
    const set = { e: [1, 10, 35], l: [2, 9, 40], s: [3, 2, 45], m: [3, 5, 50], L: [3, 9, 45], rz: [1, 10, 85] }[b];
    let seed = 1234 + b.charCodeAt(0); const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const off = fnName === 'aiOffense' ? side : other(side), C = {};
    for (let i = 0; i < 60; i++) {
      const c = Object.assign({}, g, { rng, poss: off, down: set[0], togo: set[1], ball: set[2], ko: null, pat: null, over: false, qtr: 2, clock: 600, score: { home: 7, away: 7 }, _pro: null });
      const k = (fnName === 'aiOffense' ? E.aiOffense : aiD0).call(E, c); C[k] = (C[k] || 0) + 1;
    }
    return C;
  }
  function scoutHTML(g) {
    const me = cur.me, opp = me === 'home' || me === 'away' ? other(me) : 'away', T = g[opp], P = g._pro || {};
    const an = P.an, deep = an == null || an >= 75, mid = an == null || an >= 60;
    const rowsO = Object.keys(BK).map((b) => { const C = sample(g, opp, 'aiOffense', b), n = 60, run = Object.entries(C).filter(([k]) => kindOf(k) === 'run').reduce((a, [, v]) => a + v, 0) / n;
      const top = Object.entries(C).sort((a, b2) => b2[1] - a[1]).slice(0, mid ? 3 : 1).map(([k, v]) => `${esc(LAB(k))} ${pct(v / n)}`).join(' · ');
      return `<div class="pro-row"><b>${BK[b]}</b> <span class="pro-tag ${run >= 0.6 ? 'run' : run <= 0.4 ? 'pass' : ''}">${pct(run)} run</span><div class="pro-mut">${top}</div></div>`; }).join('');
    const rowsD = deep ? Object.keys(BK).map((b) => { const C = sample(g, opp, 'aiDefense', b), n = 60; const bl = (C.blitz || 0) / n;
      const top = Object.entries(C).sort((a, b2) => b2[1] - a[1]).slice(0, 2).map(([k, v]) => `${esc(LAB(k))} ${pct(v / n)}`).join(' · ');
      return `<div class="pro-row"><b>${BK[b]}</b> <span class="pro-tag ${bl >= 0.3 ? 'pass' : ''}">${pct(bl)} blitz</span><div class="pro-mut">${top}</div></div>`; }).join('') : '';
    const keys = [];
    try { const Cl = sample(g, opp, 'aiDefense', 'L'); if ((Cl.blitz || 0) / 60 >= 0.3) keys.push('They bring pressure on 3rd & long: screens and quick throws beat it.'); const Cs = sample(g, opp, 'aiDefense', 's'); if ((Cs.run_stop || 0) / 60 >= 0.45) keys.push('They load the box on short yardage: play-action over the top is open.'); const Co = sample(g, opp, 'aiOffense', 'e'); const r1 = Object.entries(Co).filter(([k]) => kindOf(k) === 'run').reduce((a, [, v]) => a + v, 0) / 60; if (r1 >= 0.62) keys.push(`They run ${pct(r1)} on 1st down: a run-stop call there is worth it.`); else if (r1 <= 0.38) keys.push(`They throw ${pct(1 - r1)} on 1st down: sit in coverage early in the series.`); } catch (e) {}
    const C = g._crew;
    return `<p class="pro-note">${an == null ? 'Built from how their staff calls it.' : an ? `Your analytics coordinator's report (rated ${an}).${!deep ? ' A better analyst would also break down their defense.' : ''}` : 'No analytics coordinator on staff, so this is the bare-bones version. Hire one in Dynasty → Program → Staff.'}</p>
      ${keys.length ? `<div class="pro-h">🔑 Keys to the game</div>${keys.map((k) => `<div class="pro-row">• ${esc(k)}</div>`).join('')}` : ''}
      <div class="pro-h">${esc(T.name)} offense: what they call</div>${rowsO}
      ${rowsD ? `<div class="pro-h">${esc(T.name)} defense: what they show</div>${rowsD}` : ''}
      ${C ? `<div class="pro-h">🦓 Officials</div><div class="pro-row"><b>${esc(C.n)}</b>: ${esc(C.note)}. Flags ${C.m >= 1 ? '+' : ''}${Math.round((C.m - 1) * 100)}% vs. average.</div>` : ''}`;
  }

  // ---------- 🪞 self-scout ----------
  function selfHTML(g) {
    const me = cur.me; if (me !== 'home' && me !== 'away') return '<p class="pro-note">Coach a team to see your own tendencies.</p>';
    const L = myPlays(g, me); if (L.length < 4) return '<p class="pro-note">After a few series, this shows what you call in each situation, how predictable you are, and whether their defense has started keying on it.</p>';
    const by = {}; for (const e of L) { const b = bucket(e.down, e.togo, e.ball0 ?? 50); (by[b] = by[b] || []).push(e); }
    const rows = Object.keys(BK).filter((b) => by[b]).map((b) => { const M = by[b], run = M.filter((e) => kindOf(e.offKey) === 'run').length / M.length, pr = Math.abs(run - 0.5) * 2;
      const C = {}; for (const e of M) C[e.offKey] = (C[e.offKey] || 0) + 1; const top = Object.entries(C).sort((a, b2) => b2[1] - a[1]).slice(0, 2).map(([k, v]) => `${esc(LAB(k))} ×${v}`).join(' · ');
      return `<div class="pro-row"><b>${BK[b]}</b> <span class="pro-mut">${M.length} plays</span> <span class="pro-tag ${run >= 0.6 ? 'run' : run <= 0.4 ? 'pass' : ''}">${pct(run)} run</span> <span class="pro-pred" title="Predictability"><i style="width:${Math.round(pr * 100)}%;background:${pr >= 0.6 ? '#ff6b6b' : pr >= 0.4 ? '#ffc46b' : '#35d07f'}"></i></span><div class="pro-mut">${top}${pr >= 0.6 && M.length >= 5 ? ' · <b style="color:#ff8a8a">they can sit on this</b>' : ''}</div></div>`; }).join('');
    const all = L.filter((e) => kindOf(e.offKey) === 'run').length / L.length;
    const P = g._pro || {}, S = P.script ? scriptReport(g) : '';
    return `<p class="pro-note">Predictability bar: green is balanced, red means a smart defense will key on it. ${P.keyed ? `<b style="color:#ff8a8a">They're already keying on your ${BK[P.keyed.b].toLowerCase()} calls (${pct(P.keyed.runs)} run).</b>` : ''}</p><div class="pro-row"><b>Overall</b> <span class="pro-tag">${pct(all)} run · ${L.length} plays</span></div>${rows}${S}`;
  }
  function scriptReport(g) {
    const P = g._pro, L = myPlays(g, cur.me).slice(0, P.script.length); if (!L.length) return '';
    const D = {}; for (const e of L) if (e.defKey) D[e.defKey] = (D[e.defKey] || 0) + 1;
    const hit = L.filter((e, i) => e.offKey === P.script[i]).length, ok = L.filter(success).length;
    return `<div class="pro-h">📝 Script report (${L.length} of ${P.script.length})</div><div class="pro-row">You stuck to the script on ${hit} of ${L.length} snaps; ${ok} were successful plays.</div><div class="pro-row pro-mut">What their defense showed you: ${Object.entries(D).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(LAB(k))} ×${v}`).join(' · ')}</div>`;
  }

  // ---------- 🧮 EPA grades and hidden yardage ----------
  function success(e) { const y = e.yards || 0; if (/TOUCHDOWN/.test(e.text || '') && !/would have been/.test(e.text || '') && e.res !== 'int') return true; if (['int', 'fumble'].includes(e.res) && e.type === 'turnover') return false; return e.down === 1 ? y >= 0.4 * e.togo : e.down === 2 ? y >= 0.6 * e.togo : y >= e.togo; }
  function epa(e) {
    const b0 = e.ball0 ?? 50, y = e.res === 'penalty' ? 0 : e.yards || 0, before = E.epv(b0, e.down, e.togo);
    if (/TOUCHDOWN/.test(e.text || '') && !/would have been/.test(e.text || '') && e.res !== 'int' && e.type !== 'turnover') return 7 - before - EPA_C;
    if (e.type === 'turnover') return -E.epv(Math.max(1, Math.min(99, 100 - (b0 + y))), 1, 10) - before - EPA_C;
    const nb = Math.max(1, Math.min(99, b0 + y));
    if (y >= e.togo) return E.epv(nb, 1, 10) - before - EPA_C;
    if (e.down === 4) return -E.epv(100 - nb, 1, 10) - before - EPA_C;
    if (e.down === 3) return fourthVal(nb) - before - EPA_C; // a failed 3rd down is worth the punt or field goal that follows
    return E.epv(nb, e.down + 1, e.togo - y) - before - EPA_C;
  }
  const EPA_C = 0.11; // centers the sim's average play at 0 EPA (measured over 400 simulated games)
  function fourthVal(nb) { return nb >= 63 ? 3 * Math.max(0.35, Math.min(0.95, 1.02 - Math.max(0, 117 - nb - 22) * 0.019)) - E.epv(25, 1, 10) : -E.epv(Math.max(20, Math.min(95, 100 - (nb + 40))), 1, 10); }
  function epaHTML(g) {
    const me = cur.me, sides = me === 'home' || me === 'away' ? [me, other(me)] : ['away', 'home'];
    const block = (side) => { const L = myPlays(g, side).filter((e) => e.res !== 'penalty'); if (!L.length) return '';
      const C = {}, Pp = {}; for (const e of L) { const v = epa(e), k = e.offKey; (C[k] = C[k] || { n: 0, s: 0, ep: 0 }); C[k].n++; C[k].ep += v; if (success(e)) C[k].s++;
        if (e.offRole) { const T = g[side], [rk] = e.offRole.split('~'), p = T.roster && T.roster[rk]; const nm = p ? p.n : rk; (Pp[nm] = Pp[nm] || { n: 0, ep: 0 }); Pp[nm].n++; Pp[nm].ep += v; } }
      const tot = L.reduce((a, e) => a + epa(e), 0), sr = L.filter(success).length / L.length;
      const g2 = (x) => (x >= 0.15 ? 'A' : x >= 0.05 ? 'B' : x >= -0.05 ? 'C' : x >= -0.15 ? 'D' : 'F');
      return `<div class="pro-h">${esc(g[side].name)}: ${(tot / L.length >= 0 ? '+' : '')}${(tot / L.length).toFixed(2)} EPA/play · ${pct(sr)} success <span class="pro-grade g${g2(tot / L.length)}">${g2(tot / L.length)}</span></div>
        ${Object.entries(C).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `<div class="pro-row">${esc(LAB(k))} <span class="pro-mut">×${v.n} · ${pct(v.s / v.n)} success · ${(v.ep / v.n >= 0 ? '+' : '')}${(v.ep / v.n).toFixed(2)} EPA</span> <span class="pro-grade g${g2(v.ep / v.n)}">${g2(v.ep / v.n)}</span></div>`).join('')}
        <div class="pro-mut" style="margin:6px 0 0">Top players by EPA: ${Object.entries(Pp).sort((a, b) => b[1].ep - a[1].ep).slice(0, 3).map(([n, v]) => `${esc(n)} ${(v.ep >= 0 ? '+' : '')}${v.ep.toFixed(1)}`).join(' · ')}</div>`; };
    return `<p class="pro-note">EPA = expected points added: how much each play changed the points a team could expect from that drive. Grades: A is elite, C average, F a drive-killer.</p>${block(sides[0])}${block(sides[1])}${hidden(g)}`;
  }
  function hidden(g) { // field position, penalties and returns: the yards that don't show up on the stat sheet
    const st = { home: [], away: [] }; let prev = null;
    for (const e of g.log) { if (!e.dd || !e.side) continue; if (e.side !== prev && e.offKey && kindOf(e.offKey) && kindOf(e.offKey) !== 'st' && e.ball0 != null) st[e.side].push(e.ball0); if (e.offKey && kindOf(e.offKey) !== 'st') prev = e.side; else prev = null; }
    const ret = { home: 0, away: 0 }; for (const e of g.log) { const m = /[Rr]eturn(?:ed|s)?(?: it)?(?: for| to the)? (\d+)/.exec(e.text || ''); if (m && e.side && (e.offKey === 'punt' || /kick/i.test(e.play || ''))) ret[other(e.side)] += /to the/.test(m[0]) ? 0 : +m[1]; }
    const P = g.pens || { home: { y: 0 }, away: { y: 0 } }, avg = (L) => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null);
    const row = (s) => { const a = avg(st[s]); return `<div class="pro-row"><b>${esc(g[s].name)}</b> <span class="pro-mut">avg start ${a == null ? '–' : a < 50 ? 'own ' + a : 'opp ' + (100 - a)} · return yards ${ret[s]} · penalty yards ${P[s].y || 0}</span></div>`; };
    const net = (s) => (avg(st[s]) || 0) - (avg(st[other(s)]) || 0) + (ret[s] - ret[other(s)]) / 4 - ((P[s].y || 0) - (P[other(s)].y || 0)) / 4;
    const w = net('home') >= net('away') ? 'home' : 'away';
    return `<div class="pro-h">🫥 Hidden yardage</div>${row('away')}${row('home')}<div class="pro-row pro-mut">Edge: <b>${esc(g[w].name)}</b> (field position, returns and flags).</div>`;
  }

  // ---------- the coaching strip above the calls: script, tempo, 2-point chart, clock ----------
  function strip() {
    if (!cur) return; const g = cur.g, me = cur.me, P = g._pro; if (!P) return;
    let box = $('proFlag'); if (!box) { const f = $('fmFlag') || $('calls'); if (!f) return; box = document.createElement('div'); box.id = 'proFlag'; f.after(box); }
    if (g.over || (me !== 'home' && me !== 'away')) { box.innerHTML = ''; return; }
    const out = [], onO = g.poss === me && !g.ko && !g.pat, adv = !!g.adv;
    if (!P.scriptAsked && !adv && myPlays(g, me).length === 0) out.push(`<div class="pro-card"><b>📝 Script your first 15?</b> <span class="pro-mut">Rehearsed all week: a scripted call that you actually call gets a small boost, and you learn how they defend you.</span><div class="pro-btns">${Object.entries(TPL).map(([k, [l]]) => `<button class="btn" data-pros="${k}">${l}</button>`).join('')}<button class="btn" data-pros="none">No script</button></div></div>`);
    const nx = P.script ? scripted(g) : null;
    if (onO && nx) out.push(`<div class="pro-card pro-scr">📝 Script ${scriptIdx(g) + 1} of ${P.script.length}: <b>${esc(LAB(nx))}</b> <span class="pro-mut">(highlighted below)</span></div>`);
    if (onO && !adv) { const T = (g.tempo && g.tempo[me]) || ((g.milk || {})[me] ? 'milk' : 'huddle');
      out.push(`<div class="pro-tempo" role="radiogroup" aria-label="Tempo">${[['milk', '🐢 Milk'], ['huddle', '🗣️ Huddle'], ['fast', '⚡ Hurry'], ['nohud', '🚀 No-huddle']].map(([k, l]) => `<button data-prot="${k}" class="${T === k ? 'on' : ''}">${l}</button>`).join('')}</div>${T === 'nohud' ? `<div class="pro-mut pro-tn">No-huddle: their defense can't substitute${P.stuck ? ' <b>(they’re stuck in the wrong call!)</b>' : ''}, but a quick 3-and-out leaves your defense gassed.</div>` : T === 'fast' ? '<div class="pro-mut pro-tn">Hurry-up: less time off the clock; tired defenders give up a little more.</div>' : ''}`); }
    if (P.keyed && onO) out.push(`<div class="pro-card pro-warn">⚠️ Their defense has your number on ${BK[P.keyed.b].toLowerCase()}: you've run it ${pct(P.keyed.runs)} of the time. Break the tendency.</div>`);
    if (P.gas > 0 && !onO && g.poss && g.poss !== me) out.push(`<div class="pro-card pro-warn">😮‍💨 Your defense is gassed after that quick series: they'll give up a bit more for a few plays.</div>`);
    if (g.pat && g.pat.side === me) { try { out.push(twoPt(g)); } catch (e) {} }
    else if (onO) { const c = clock(g); if (c) out.push(`<div class="pro-card">⏱️ <b>Clock:</b> ${c}</div>`); }
    box.innerHTML = out.join('');
  }
  function twoPt(g) {
    const me = cur.me, o = other(me), k = E.patProb(g, 'pat_kick', 'base'), r2 = E.patProb(g, 'two_run', 'base'), p2 = E.patProb(g, 'two_pass', 'base'), t = Math.max(r2, p2);
    const after = (pts) => { const s = Object.assign({}, g, { score: Object.assign({}, g.score), pat: null, ko: null, over: false, poss: o, ball: 25, down: 1, togo: 10 }); s.score[me] += pts; const w = E.wp(s); return me === 'home' ? w : 1 - w; };
    const wk = k * after(1) + (1 - k) * after(0), w2 = t * after(2) + (1 - t) * after(0), late = g.qtr >= 4 || (g.qtr === 3 && g.clock < 420);
    const go = w2 > wk + 0.004 && late, lead = g.score[me] - g.score[o];
    return `<div class="pro-card">🧮 <b>Two-point chart:</b> ${late ? (go ? `<b>go for 2</b>` : '<b>kick it</b>') : 'early in the game the chart says kick unless you’re chasing a specific number later'} (up ${lead} after the touchdown). Win % if you kick ${pct(wk)} · go for 2 ${pct(w2)} <span class="pro-mut">(${pct(t)} to convert, ${r2 >= p2 ? 'run' : 'pass'})</span></div>`;
  }
  function clock(g) {
    const me = cur.me, lead = g.score[me] - g.score[other(me)], q = g.qtr, c = g.clock, m = `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`;
    const downsLeft = 4 - g.down + 1;
    if (q === 4 && lead > 0 && c <= downsLeft * 40) return `<b>victory formation</b>: ${downsLeft} snap${downsLeft > 1 ? 's' : ''} at about 40 seconds each runs out the ${m}. Run it or kneel; don't throw.`;
    if (q === 4 && lead > 0 && c <= 360) return `protect the lead: run the ball and turn on 🐢 Milk. Every snap burns ~40 seconds; a first down here nearly ends it.`;
    if (q === 4 && lead < 0 && -lead > 8 && c <= 480) return `two scores down with ${m} left: ⚡ hurry-up, throw to the sidelines, and be ready to go for it on 4th inside their 40.`;
    if (q === 4 && lead <= 0 && lead >= -8 && c <= 150) return `${lead === 0 ? 'tied' : 'one score down'} with ${m}: ⚡ hurry-up, sideline routes${g.ball >= 60 ? '; you’re in field goal range, so make sure you get a kick off' : ''}.`;
    if (q === 2 && c <= 120 && g.ball >= 25) return `two-minute drill before the half: ⚡ hurry-up and take what they give underneath.${g.ball >= 62 ? ' Field goal range: don’t leave without points.' : ''}`;
    if (q === 2 && c <= 120 && g.ball < 25) return 'backed up late in the half: a couple of safe runs and go to the locker room is fine.';
    return '';
  }

  // ---------- marks on the call sheet ----------
  function marks() {
    if (!cur) return; const g = cur.g, P = g._pro, box = $('calls'); if (!P || !box) return;
    const nx = g.poss === cur.me && !g.ko && !g.pat ? scripted(g) : null;
    box.querySelectorAll('[data-o],[data-d]').forEach((b) => {
      const o = b.dataset.o, d = b.dataset.d;
      b.classList.toggle('pro-scrb', !!nx && o === nx);
      const noi = P.inst && ((o && OFFK.includes(o) && !P.inst.o.includes(o)) || (d && DEFK.includes(d) && !P.inst.d.includes(d)));
      b.classList.toggle('pro-noinst', !!noi);
      if (noi && !b.querySelector('.pro-ni')) b.insertAdjacentHTML('beforeend', '<span class="pro-ni">🚫 not installed this week</span>');
    });
  }
  let mo = null;
  function watch() { const box = $('calls'); if (!box || mo) return; mo = new MutationObserver(() => { if (!box.dataset.proBusy) { box.dataset.proBusy = '1'; try { marks(); } finally { delete box.dataset.proBusy; } } }); mo.observe(box, { childList: true, subtree: true }); }

  // ---------- events ----------
  function startGame(g, me) {
    const D = dyn(), mine = D && D.isGame && D.isGame(g);
    g._crew = crew();
    g._pro = { me, si: 0, drv: 0, gas: 0, dq: 0.7 + Math.random() * 0.4, scriptAsked: false, script: null, an: mine ? D.an() : null, chem: mine ? D.chem() : null, inst: mine ? D.inst() : null };
    g.tempo = g.tempo || {};
  }
  function afterSnap(g) {
    const P = g._pro; if (!P) return;
    P.si = myPlays(g, P.me).length;
    const last = g.log[g.log.length - 1];
    if (last && last.side === P.me && last.offKey && kindOf(last.offKey) !== 'st') { P.drv = (P.lastSide === P.me ? P.drv : 0) + 1; if (P.drv === 1) P.dStart = (Math.min(g.qtr, 4) - 1) * 900 + (900 - g.clock); }
    if (g.poss && g.poss !== P.me && P.lastPoss === P.me) { const T = g.tempo && g.tempo[P.me], el = (Math.min(g.qtr, 4) - 1) * 900 + (900 - g.clock) - (P.dStart || 0); P.gas = (T === 'fast' || T === 'nohud') && P.drv <= 4 && el < 120 ? 4 : 0; P.drv = 0; }
    else if (last && last.side && last.side !== P.me && P.gas > 0 && last.offKey && kindOf(last.offKey) !== 'st') P.gas--;
    P.lastPoss = g.poss; P.lastSide = last && last.side;
  }
  window.addEventListener('nni:start', (ev) => { const d = ev.detail || {}; if (!d.g) return; cur = { g: d.g, me: d.me }; startGame(d.g, d.me); requestAnimationFrame(() => { watch(); strip(); marks(); }); });
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}; if (!d.g) return; cur = { g: d.g, me: d.me }; if (!d.g._pro) startGame(d.g, d.me); afterSnap(d.g); requestAnimationFrame(() => { strip(); marks(); }); });
  document.addEventListener('click', (ev) => {
    if (!cur) return; const g = cur.g, P = g._pro;
    const s = ev.target.closest('[data-pros]'); if (s && P) { const k = s.dataset.pros; P.scriptAsked = true; P.script = k === 'none' ? null : TPL[k][1].slice(); strip(); marks(); return; }
    const t = ev.target.closest('[data-prot]'); if (t && P) { const k = t.dataset.prot; g.tempo = g.tempo || {}; g.milk = g.milk || {};
      g.milk[cur.me] = k === 'milk'; g.tempo[cur.me] = k === 'milk' ? 'huddle' : k; const mc = $('milkClk'); if (mc) mc.checked = k === 'milk'; strip(); }
  });
  document.addEventListener('change', (ev) => { if (ev.target && ev.target.id === 'milkClk' && cur) { const g = cur.g; g.tempo = g.tempo || {}; if (ev.target.checked) g.tempo[cur.me] = 'huddle'; strip(); } });
  function render(k, el) { if (!cur || !el) return; try { el.innerHTML = k === 'ss' ? selfHTML(cur.g) : k === 'sc' ? scoutHTML(cur.g) : epaHTML(cur.g); } catch (err) { console.error(err); el.innerHTML = '<p class="pro-note">—</p>'; } }
  return { render, strip, get game() { return cur && cur.g; } };
})();
