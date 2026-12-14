# Dynasty (Dec 14): 📅 the game week (Phase 3). For a head coach, every week is now planned like a real staff week:
# • Day strip Sunday → Saturday: film, scouting report, practice (the existing intensity/focus), Friday walkthrough
#   (or official-visit weekend at home), game day.
# • Your 80-hour week: split it between film & game planning, recruiting, donors & media, player meetings and rest.
#   Film adds preparation points and unlocks more of the scouting report; recruiting adds recruiting hours; donors
#   lift booster mood; player meetings lift morale; too little rest builds burnout, which eats into everything.
# • Scouting report on this week's opponent: identity, key players, where they're soft, and (with enough film) a tell.
# • Recruiting calendar: home games are official-visit weekends (+15 recruiting hours); title week is the early
#   signing period.
# • Return to play: a starter due back next week can be cleared early by the trainer, with an 18% chance he
#   re-injures it in the game. Idempotent.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function planUI(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function progAdj() { // points this week's preparation, staff, morale, fatigue and home crowd add to your team",
    "  function progAdj() { const a = progAdj0(), w = wkAdj(); return { off: a.off + w, def: a.def - w }; }\n  function progAdj0() { // points this week's preparation, staff, morale, fatigue and home crowd add to your team")
rep("  const hours = () => Math.round(90 + (sr('RC') - 70)) + profHours();",
    "  const hours = () => Math.round(90 + (sr('RC') - 70)) + profHours() + wkHours();")
rep("  function progWeek(mg, res) {\n    if (!S.prog) initProg();\n    const P = S.prog;",
    "  function progWeek(mg, res) {\n    if (!S.prog) initProg();\n    const P = S.prog; try { wkWeek(mg, res); } catch (e) { console.error(e); }")
# return-to-play re-injury risk
rep("      if (!starters.has(p.id) || R() > 0.022 * injMult()) continue;",
    "      if (p.rtp) { p.rtp = 0; if (starters.has(p.id) && R() < 0.18) { const wks = 3 + Math.floor(R() * 3); p.inj = wks; p.injNew = 1; p.injYr = S.year; p.injNote = `re-injured after coming back early (out ${wks} wks)`; out.push(`🩹 ${p.pos} ${p.n} came back early and re-injured it: out ${wks} weeks.`); continue; } }\n      if (!starters.has(p.id) || R() > 0.022 * injMult()) continue;")
rep("    h += isCareer() ? careerWeekUI() : weekUI();", "    h += isCareer() ? careerWeekUI() : weekUI() + planUI();")

rep("  function homeTab() {", r"""  // ---------- 📅 the game week ----------
  const WK_CATS = [['film', '📼', 'Film & game plan', 'Prep points and a deeper scouting report'], ['rec', '📞', 'Recruiting', 'More recruiting hours this week'], ['don', '🤝', 'Donors & media', 'Booster mood (and NIL money later)'], ['ply', '🧑‍🤝‍🧑', 'Player meetings', 'Team morale'], ['rest', '🛌', 'Rest & family', 'Keeps burnout down']];
  function wk() { if (!S.wk) S.wk = { alloc: { film: 25, rec: 20, don: 8, ply: 12, rest: 15 }, burn: 15 }; return S.wk; }
  const wkTot = () => Object.values(wk().alloc).reduce((a, b) => a + b, 0);
  const wkOn = () => !!(S.prog && !isCareer() && (S.phase === 'regular' || S.phase === 'ccg' || S.phase === 'playoff'));
  function wkAdj() { // preparation points from film study, minus burnout
    if (!wkOn()) return 0; const W = wk(), f = W.alloc.film;
    const film = Math.min(1.1, Math.max(-0.5, (f - 15) * 0.04)), burn = W.burn > 60 ? (W.burn - 60) / 40 : 0;
    return (film * (1 - W.burn / 160) - burn) / 2;
  }
  function wkHours() {
    if (!S.prog || isCareer()) return 0; const W = wk();
    return Math.round((W.alloc.rec - 20) * 1.5 * (1 - W.burn / 200)) + (S.phase === 'regular' && myHomeGame() ? 15 : 0);
  }
  function wkWeek(mg, res) {
    if (!wkOn()) return; const W = wk(), A = W.alloc, P = S.prog;
    P.boost = clamp(P.boost + (A.don - 10) * 0.15, 0, 100);
    for (const pl of S.roster) pl.m = clamp(Math.round((pl.m ?? 70) + (A.ply - 15) * 0.08), 5, 100);
    W.burn = clamp(W.burn + (A.rest < 15 ? (15 - A.rest) * 0.7 : -(A.rest - 15) * 0.5) + (wkTot() > 80 ? (wkTot() - 80) * 0.5 : 0), 0, 100);
    if (W.burn >= 75 && !W.warned) { W.warned = 1; S.news.unshift(`😵 ${S.coach} is running on fumes: burnout is cutting into game prep and the locker room notices. Take some time off.`); }
    if (W.burn < 50) W.warned = 0;
    if (W.burn >= 75) for (const pl of S.roster) pl.m = clamp((pl.m ?? 70) - 1, 5, 100);
  }
  function scoutReport(opp) {
    const W = wk(), f = W.alloc.film, T = D.teams[opp] || {}, N = D.nat || {};
    let sty = 'Balanced'; try { sty = SimEngine.STYLES[SimEngine.styleKey(T, N)].label; } catch (e) {}
    let h = `<div class="hint">🧭 Identity: <b>${esc(sty)}</b> offense${T.run_share ? ` · runs ${Math.round(T.run_share * 100)}% of the time` : ''}.</div>`;
    if (f >= 15) { let R = null; try { R = simTeamFor(opp).roster; } catch (e) {} if (R) { const key = ['QB', 'RB', 'WR1', 'TE', 'EDGE', 'DT', 'LB', 'CB1', 'S'].map((k) => R[k] && R[k].n ? `${k.replace(/\d$/, '')} ${R[k].num ? '#' + R[k].num + ' ' : ''}${R[k].n}` : '').filter(Boolean).slice(0, 6); h += `<div class="hint">⭐ Players to know: ${esc(key.join(' · '))}</div>`; } }
    else h += `<div class="hint">📼 Put 15+ hours into film to learn their key players.</div>`;
    if (f >= 25 && T.rush_ypc_allowed && N.rush) { const rs = T.rush_ypc_allowed / N.rush, ps = (T.pass_ypa_allowed || N.ypa) / N.ypa; h += `<div class="hint">🎯 Where they're soft: ${rs > ps ? `they give up ${T.rush_ypc_allowed.toFixed(1)} a carry: run at them` : `they give up ${(T.pass_ypa_allowed || 0).toFixed(1)} a throw: attack them through the air`}.</div>`; }
    else if (f < 25) h += `<div class="hint">📼 25+ hours of film shows where their defense is soft.</div>`;
    if (f >= 35) { const tell = /Option/.test(sty) ? 'their QB keeps it on the edge when the end crashes: play the edge with your linebacker' : /Air Raid|Spread/.test(sty) ? 'on 3rd & medium they go quick game nearly every time: sit on the sticks' : /Vertical/.test(sty) ? 'after a run on 1st down they take a shot: play two-high on 2nd & short' : /Power/.test(sty) ? 'play action comes out of their heavy sets: keep a safety honest' : 'they tip runs vs passes by where the back lines up'; h += `<div class="hint">🔎 The tell: ${esc(tell)}.</div>`; }
    else if (f >= 25) h += `<div class="hint">📼 35+ hours finds their tell.</div>`;
    return h;
  }
  function rtpUI() {
    const back = S.roster.filter((pl) => pl.inj === 1 && starterIdsCache && starterIdsCache.has(pl.id));
    if (!back.length) return '';
    return `<div class="hint" style="margin-top:8px">🚑 Trainer: these starters are due back next week. Clear one early to play this week (about an 18% chance he re-injures it):</div>` + back.map((pl) => `<div class="pl">${esc(pl.pos)} ${esc(pl.n)} <span class="hint">${esc(pl.injNote || '')}</span><button class="btn" data-rtp="${pl.id}" style="padding:2px 8px;margin-left:auto">Clear him</button></div>`).join('');
  }
  function planUI() {
    if (!wkOn()) return '';
    const W = wk(), A = W.alloc, tot = wkTot(), games = currentGames(), mg = games.find((g) => g.a === S.team || g.h === S.team);
    const opp = mg ? (mg.h === S.team ? mg.a : mg.h) : null, home = mg && mg.h === S.team && !mg.n;
    const day = (d, ic, t, ok) => `<div class="wk-day${ok ? ' ok' : ''}"><b>${d}</b><span>${ic}</span><i>${t}</i></div>`;
    const P = S.prog;
    let h = `<div class="gm wk"><b>📅 Game week${opp ? ' · ' + esc(lab(opp)) : ''}</b>
      <div class="wk-strip">${day('SUN', '📼', 'Film', A.film >= 10)}${day('MON', '🗂️', 'Scout', A.film >= 15)}${day('TUE', P.prac.int === 'full' ? '💥' : P.prac.int === 'walk' ? '🚶' : '⚖️', 'Practice', true)}${day('WED', '📋', 'Install', true)}${day('THU', '🏈', 'Polish', true)}${day('FRI', home ? '🎟️' : '🚌', home ? 'Visits' : 'Travel', true)}${day('SAT', '🏟️', opp ? 'Game' : 'Bye', !!opp)}</div>
      <div class="hint" style="margin-top:8px">⏱️ Your week: <b>${tot}</b> of 80 hours${tot > 80 ? ' <span style="color:#ff7a5c">(over: burnout builds faster)</span>' : ''}</div>
      ${WK_CATS.map(([k, ic, t, d]) => `<div class="wk-row"><span>${ic} ${t}<small>${d}</small></span><button class="btn" data-wkt="${k}:-5">−</button><b>${A[k]}h</b><button class="btn" data-wkt="${k}:5">+</button></div>`).join('')}
      <div class="hint" style="margin-top:6px">😵 Burnout ${Math.round(W.burn)}/100</div>${meter2(W.burn, true)}
      <div class="hint" style="margin-top:4px">Film is worth <b>${wkAdj() >= 0 ? '+' : ''}${(wkAdj() * 2).toFixed(1)} pts</b> of preparation this week · recruiting hours ${hours()}${S.phase === 'regular' && home ? ' (official-visit weekend: +15)' : ''}.</div>
      <div class="hint">📅 Recruiting calendar: ${S.phase === 'ccg' ? 'early signing period this week' : S.phase === 'playoff' ? 'dead period around the holidays, then the January contact period' : home ? 'contact period · official visits at your home game' : 'contact period'}.</div>
      ${opp ? `<details class="sec" style="margin-top:6px"><summary>🗂️ Scouting report: ${esc(lab(opp))}</summary>${scoutReport(opp)}</details>` : ''}
      ${rtpUI()}</div>`;
    return h;
  }
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-wkt]'), r = ev.target.closest('[data-rtp]');
    if (!t && !r) return; if (!S) return;
    if (t) { const [k, d] = t.dataset.wkt.split(':'), A = wk().alloc; A[k] = clamp(A[k] + +d, 0, 60); }
    if (r) { const pl = S.roster.find((x) => String(x.id) === r.dataset.rtp); if (pl && pl.inj === 1) { pl.inj = 0; pl.rtp = 1; pl.injNote = ''; S.news.unshift(`🚑 ${pl.pos} ${pl.n} is cleared to play a week early.`); } }
    save(); render();
  });
  function homeTab() {""")
CSS = """<style>/*GAMEWEEK*/
.wk-strip{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}
.wk-day{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px;border-radius:8px;background:rgba(255,255,255,.04);border:1px solid rgba(130,160,230,.2)}
.wk-day b{font:700 10px Inter,sans-serif;color:#8e9ab8;letter-spacing:.06em}.wk-day span{font-size:18px}.wk-day i{font-style:normal;font-size:10px;color:#cfd8ee}
.wk-day.ok{border-color:rgba(53,208,127,.55);background:rgba(53,208,127,.08)}
.wk-row{display:grid;grid-template-columns:1fr 34px 44px 34px;gap:6px;align-items:center;margin:4px 0}
.wk-row span{font-size:14px}.wk-row small{display:block;font-size:11px;color:#8e9ab8}
.wk-row .btn{padding:4px 0;font-size:16px}.wk-row b{text-align:center;font:700 15px Oswald,sans-serif}
/*/GAMEWEEK*/</style>
"""
j = s.find('</head>'); assert j > 0
s = s[:j] + CSS + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
