# Dynasty day-to-day (Dec 15): a weekly decision desk, recruit dealbreakers, award campaigns that pay off in
# recruiting and the draft, player stories (senior day, breakouts, record chases, walk-on scholarships) and
# rivalry recruiting battles. Builds on what exists: practice/fatigue, early return from injury, redshirt holds,
# promises, the Player of the Year race and the in-state rivalry recruiting effect.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function deskMake' in s: print('desk already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)

DESK = r"""  // ==== 🗂️ the decision desk: two or three real choices a week, pulled from everything going on at once ====
  const dk = () => S.dk || (S.dk = { items: [], streak: 0, fl: {} });
  const myGameNow = () => (currentGames() || []).find((g) => g.a === S.team || g.h === S.team) || null;
  const lastHome = (g) => S.phase === 'regular' && g && g.h === S.team && !S.sched.slice(S.wi + 1).some((w) => (w || []).some((x) => x.h === S.team));
  function deskMake() {
    const D = dk(); D.items = [];
    if (isCareer() || !S.prog || !['regular', 'ccg', 'playoff'].includes(S.phase)) return;
    const g = myGameNow(); if (!g || g.res) return;
    const P = S.prog, opp = g.h === S.team ? g.a : g.h, d = depth(), st = new Set(SLOTS.map((x) => d[x].st).filter(Boolean).map((x) => x.id)), out = [];
    const add = (o) => { if (!out.some((x) => x.k === o.k)) out.push(o); };
    // 🚑 a starter could come back a week early
    { const p = S.roster.filter((x) => x.inj === 1 && !x.injNew && (x.ovr >= 78 || (S.order[x.pos] || []).indexOf(x.id) === 0)).sort((a, b) => b.ovr - a.ovr)[0];
      if (p) add({ k: 'rtp', pid: p.id, ic: '🚑', t: 'Coming back early?', txt: `${p.pos} ${p.n} (${p.ovr}) says he's ready a week early. The trainers would rather wait.`, opts: ['🚑 Clear him to play (some risk he re-injures it)', '🧊 Hold him one more week'], d: 1 }); }
    // 🎓 a freshman is about to burn his redshirt
    { const p = S.roster.find((x) => x.cls === 1 && !x.rs && !x.rsHold && (x.gp || 0) === 3 && S.phase === 'regular');
      if (p) add({ k: 'rs', pid: p.id, ic: '🎓', t: 'Redshirt decision', txt: `Freshman ${p.pos} ${p.n} (${p.ovr}) has played 3 games. A 4th burns his redshirt year.`, opts: ['▶️ Keep playing him: he helps us win now', '🎓 Save his redshirt: sit him the rest of the year'], d: 0 }); }
    // 🌹 senior day
    if (lastHome(g) && !D.fl['sd' + S.year]) { const sn = S.roster.filter((x) => x.cls >= 4), wo = sn.find((x) => x.wo && !st.has(x.id));
      add({ k: 'sd', pid: wo && wo.id, ic: '🌹', t: 'Senior day', txt: `Last home game for ${sn.length} seniors.${wo ? ` Walk-on ${wo.pos} ${wo.n} has never started.` : ''}`, opts: [wo ? `🌟 Start ${wo.n} for the first snap` : '🌟 Let the seniors lead the team out', '🤝 Honor them at midfield, then business as usual'], d: 1 }); }
    // ⚔️ rivalry week
    { const r = S.phase === 'regular' ? rivalOf(S.team, opp) : null;
      if (r) add({ k: 'riv', opp, ic: r.e, t: `${r.n} week`, txt: `${opp} is next. Your players have seen what their guys said about you this week.`, opts: ['🔥 Hang their quotes in the locker room', '🎥 Make it a recruiting showcase: invite their targets', '🤐 Treat it like any other week'], d: 2 }); }
    // 📉 a slump
    if (D.streak <= -2) add({ k: 'slump', ic: '📉', t: `${-D.streak} straight losses`, txt: 'The locker room is quiet. A few seniors want to hold a players-only meeting.', opts: ['🫡 Let the captains run it', '🏃 Back to basics: full pads on Wednesday', '🛋️ Give them a day off'], d: 0 });
    // 😮‍💨 running on fumes
    if (P.fat >= 60 && P.prac.int !== 'walk') add({ k: 'fat', ic: '😮‍💨', t: 'Running on fumes', txt: `Team fatigue is ${Math.round(P.fat)}/100. The strength staff wants a light week.`, opts: ['🚶 Walk-throughs only this week', '💪 Push through: we need the reps'], d: 1 });
    // 💰 boosters
    if (D.lastRes === 'L' && P.boost < 60 && R() < 0.6) { const side = R() < 0.5 ? 'OC' : 'DC';
      add({ k: 'boost', side, ic: '💰', t: 'Booster pressure', txt: `After that loss, big boosters want you to fire your ${side === 'OC' ? 'offensive' : 'defensive'} coordinator.`, opts: ['🛡️ Back him publicly', '🕰️ "We\'ll evaluate everything after the season"', '🍽️ Host the boosters for a private film session'], d: 1 }); }
    else if (R() < 0.12) add({ k: 'perk', ic: '💰', t: 'A booster favor', txt: 'A top donor wants sideline passes for his business partners this week.', opts: ['🎟️ Sure, put them on the sideline', '🙅 Not during a game week'], d: 0 });
    // 😤 a backup wants the ball
    { let p0 = 1; const best = {}; for (const x of SLOTS) { const q = d[x].st; if (q) best[q.pos] = Math.min(best[q.pos] ?? 99, q.ovr); }
      const p = S.roster.filter((x) => !st.has(x.id) && x.cls >= 2 && !x.inj && !x.promise && (x.m ?? 70) < 52 && x.ovr >= (best[x.pos] ?? 99) - 2 && !((D.fl['pt' + x.id] || -9) > S.wi - 5 && D.fl['pty' + x.id] === S.year)).sort((a, b) => b.ovr - a.ovr)[0];
      if (p && R() < 0.6) { D.fl['pt' + p.id] = S.wi; D.fl['pty' + p.id] = S.year; } else p0 = null;
      if (p && p0 !== null) add({ k: 'pt', pid: p.id, ic: '😤', t: 'Playing time', txt: `${CLS[Math.min(4, p.cls)]} ${p.pos} ${p.n} (${p.ovr}, morale ${Math.round(p.m ?? 70)}) is a point or two off the starter and asking why he isn't playing.`, opts: ['🔁 Give him a series each half', '🤝 Promise him a real shot at the job', '💬 Tell him to earn it in practice'], d: 2 }); }
    // 🎟️ a big recruit wants to come to this game
    if (g.h === S.team && S.rec && S.phase === 'regular') { const p = S.rec.board.filter((x) => x.st === 'open' && x.off && !x.vis && x.stars >= 4 && x.mi >= 50 && x.mi < 100).sort((a, b) => b.stars - a.stars || b.mi - a.mi)[0];
      if (p) add({ k: 'vis', pid: p.id, ic: '🎟️', t: 'Game-day visit', txt: `${'★'.repeat(p.stars)} ${p.pos} ${p.n} wants to come to the ${opp} game. Hosting him takes staff time on a game week.`, opts: ['🎟️ The VIP treatment', '👋 A standard visit', '🙅 Not this week: focus on the game'], d: 1 }); }
    // 🚶 a walk-on is earning it
    if (S.phase === 'regular' && S.wi >= 4) { const p = S.roster.find((x) => x.wo && (st.has(x.id) || (S.order[x.pos] || []).indexOf(x.id) === 1) && !D.fl['wo' + x.id]);
      if (p) add({ k: 'wo', pid: p.id, ic: '🚶', t: 'A walk-on earning it', txt: `Walk-on ${p.pos} ${p.n} is on the two-deep. Putting him on scholarship now uses one of next year's recruiting spots.`, opts: ['🎓 Surprise him with a scholarship in front of the team', '⏳ Wait until the offseason'], d: 1 }); }
    // keep it to three: injuries, redshirts and senior day first, then a random pick of the rest
    const pri = ['rtp', 'rs', 'sd', 'riv', 'slump'], a = out.filter((x) => pri.includes(x.k)), b = out.filter((x) => !pri.includes(x.k)).sort(() => R() - 0.5);
    D.items = a.concat(b).slice(0, 3);
  }
  function deskDo(i, j) {
    const D = dk(), it = D.items[i]; if (!it || it.done != null) return; it.done = j;
    const P = S.prog, p = it.pid != null ? byId(it.pid) : null, mor = (q, v) => { if (q) q.m = clamp(Math.round((q.m ?? 70) + v), 5, 100); }, all = (v) => { for (const q of S.roster) mor(q, v); };
    const say = (t) => { it.res = t; S.news.unshift(t); };
    if (it.k === 'rtp' && p) { if (j === 0 && p.inj === 1) { p.inj = 0; p.rtp = 1; p.injNote = ''; say(`🚑 ${p.pos} ${p.n} is cleared to play a week early.`); } else it.res = `🧊 ${p.n} sits one more week.`; }
    else if (it.k === 'rs' && p) { if (j === 1) { p.rsHold = true; mor(p, -4); say(`🎓 ${p.pos} ${p.n} will redshirt. He'll have four years left.`); } else it.res = `▶️ ${p.n} keeps playing.`; }
    else if (it.k === 'sd') { D.fl['sd' + S.year] = 1; const sn = S.roster.filter((x) => x.cls >= 4); for (const q of sn) mor(q, 5);
      if (j === 0 && p) { mor(p, 25); all(2); P.boost = clamp(P.boost + 2, 0, 100); D.sdStart = p.id; say(`🌹 Senior day: walk-on ${p.pos} ${p.n} starts and the stadium goes wild.`); }
      else if (j === 0) { all(2); say(`🌹 Senior day: the seniors lead the team out of the tunnel.`); } else say(`🌹 Senior day: ${sn.length} seniors honored at midfield.`); }
    else if (it.k === 'riv') { if (j === 0) { all(3); D.hype = it.opp; say(`🔥 ${it.opp}'s quotes are on the locker room wall.`); } else if (j === 1) { D.show = it.opp; let n = 0; if (S.rec) for (const q of S.rec.board) if (q.st === 'open' && (q.ct === it.opp || (q.top || []).includes(it.opp))) { q.mi = clamp(q.mi + 3, 0, 110); n++; } say(`🎥 ${n} recruits who also like ${it.opp} are coming to watch.`); } else it.res = '🤐 Just another week.'; }
    else if (it.k === 'slump') { const sn = S.roster.filter((x) => x.cls >= 4), sm = sn.length ? sn.reduce((t, q) => t + (q.m ?? 70), 0) / sn.length : 60;
      if (j === 0) { all(sm >= 60 ? 5 : 1); say(sm >= 60 ? '🫡 The captains held a players-only meeting. Something clicked.' : '🫡 The players-only meeting got heated. Nothing settled.'); }
      else if (j === 1) { P.fat = clamp(P.fat + 8, 0, 100); if (S.tac) { S.tac.fo = Math.min(100, S.tac.fo + 5); S.tac.fd = Math.min(100, S.tac.fd + 5); } all(-2); say('🏃 Full pads on Wednesday. Sharper, sorer.'); }
      else { P.fat = clamp(P.fat - 10, 0, 100); all(3); P.boost = clamp(P.boost - 2, 0, 100); say('🛋️ A day off. The players appreciated it; a few boosters did not.'); } }
    else if (it.k === 'fat') { if (j === 0) { D.prac0 = P.prac.int; P.prac.int = 'walk'; say('🚶 Walk-throughs only this week.'); } else { all(-1); it.res = '💪 Pushing through.'; } }
    else if (it.k === 'boost') { if (j === 0) { P.boost = clamp(P.boost - 6, 0, 100); all(2); S.ad.sec = clamp(S.ad.sec - 1, 0, 100); say(`🛡️ ${S.coach} backs the ${it.side} publicly. The staff noticed; the boosters did too.`); }
      else if (j === 1) { P.boost = clamp(P.boost - 2, 0, 100); it.res = '🕰️ You bought some time.'; } else { P.boost = clamp(P.boost + 4, 0, 100); P.fat = clamp(P.fat + 2, 0, 100); say('🍽️ You walked the boosters through the film. They left calmer.'); } }
    else if (it.k === 'perk') { if (j === 0) { P.boost = clamp(P.boost + 4, 0, 100); all(-1); say('🎟️ Sideline passes handed out. The donor is thrilled.'); } else { P.boost = clamp(P.boost - 3, 0, 100); it.res = '🙅 No sideline passes this week.'; } }
    else if (it.k === 'pt' && p) { const sl = S.roster.filter((x) => x.pos === p.pos && x.id !== p.id && depth && (S.order[p.pos] || []).indexOf(x.id) === 0);
      if (j === 0) { mor(p, 12); for (const q of sl) mor(q, -4); say(`🔁 ${p.pos} ${p.n} will get a series each half.`); }
      else if (j === 1) { p.promise = 1; mor(p, 10); say(`🤝 ${p.n} was promised a real shot. If he isn't starting in a few weeks, he'll remember.`); }
      else { mor(p, -7); it.res = `💬 ${p.n} was told to earn it.`; } }
    else if (it.k === 'vis' && p) { if (j < 2) { p.vis = 1; p.visW = true; p.mi = clamp(p.mi + (j === 0 ? 11 : 6) + (p.pref === 'Big stage' ? 4 : 0), 0, 110); if (j === 0) P.fat = clamp(P.fat + 3, 0, 100); say(`🎟️ ${'★'.repeat(p.stars)} ${p.pos} ${p.n} is on an official visit this week${j === 0 ? ' (the VIP treatment)' : ''}.`); }
      else { p.mi = clamp(p.mi - 3, 0, 110); it.res = `🙅 ${p.n} will have to visit another time.`; } }
    else if (it.k === 'wo' && p) { D.fl['wo' + p.id] = 1; if (j === 0) { p.wo = 0; p.sch = 1; mor(p, 30); all(2); P.boost = clamp(P.boost + 2, 0, 100); if (S.rec) S.rec.spots = Math.max(1, S.rec.spots - 1); say(`🎓 ${S.coach} surprised walk-on ${p.pos} ${p.n} with a scholarship in front of the team. The video is everywhere.`); } else it.res = `⏳ ${p.n}'s scholarship can wait until the offseason.`; }
    save();
  }
  function deskAuto() { const D = dk(); (D.items || []).forEach((it, i) => { if (it.done == null) deskDo(i, it.d); }); }
  function deskAfter(mg, res) { // after the game: streaks, practice resets, rivalry stakes and senior day
    const D = dk(); if (res) { D.lastRes = res; D.streak = res === 'W' ? Math.max(1, D.streak + 1) : Math.min(-1, D.streak - 1); }
    if (D.prac0) { S.prog.prac.int = D.prac0; D.prac0 = null; }
    if (D.sdStart) { const p = byId(D.sdStart); if (p) (p.hon = p.hon || []).push(`${S.year} Senior day starter`); D.sdStart = null; }
    if (D.hype && mg) { const opp = mg.h === S.team ? mg.a : mg.h; if (opp === D.hype) { const w = res === 'W'; for (const q of S.roster) q.m = clamp(Math.round((q.m ?? 70) + (w ? 3 : -4)), 5, 100); S.news.unshift(w ? `🔥 The bulletin board worked: ${S.team} backed it up against ${opp}.` : `🔥 ${opp} made you eat those locker-room quotes.`); } D.hype = null; }
    D.show = (D.show && mg && (mg.h === S.team ? mg.a : mg.h) === D.show) ? D.show : null;
  }
  function deskCard() {
    const D = dk(); if (!D.items || !D.items.length || isCareer()) return '';
    return `<div class="gm" style="margin-top:10px"><b>🗂️ This week's decisions</b><div class="hint">Anything you don't decide gets the default (marked •) when you advance.</div>${D.items.map((it, i) => `<div style="margin-top:8px;padding-top:6px;border-top:1px solid var(--line)"><b>${it.ic} ${esc(it.t)}</b><p style="margin:3px 0">${esc(it.txt)}</p>${it.done != null ? `<div class="hint">✔ ${esc(it.res || it.opts[it.done])}</div>` : it.opts.map((o, j) => `<button class="btn" data-desk="${i}:${j}" style="width:100%;margin:3px 0;text-align:left">${esc(o)}${j === it.d ? ' •' : ''}</button>`).join('')}</div>`).join('')}</div>`;
  }

  // ==== ⛔ recruit dealbreakers: some recruits won't sign anywhere that can't give them one thing ====
  const DB_KEYS = ['Playing time', 'Close to home', 'Winning', 'NIL money', 'NFL pipeline', 'Academics', 'Big stage'];
  function dbInit(p) {
    if (p.db !== undefined) return; p.db = null;
    if (p.tr || p.rc === S.team || p.st === 'other' || p.st === 'me') return;
    const ch = p.stars >= 5 ? 0.8 : p.stars === 4 ? 0.55 : p.stars === 3 ? 0.2 : 0; if (R() >= ch) return;
    const key = p.pref && DB_KEYS.includes(p.pref) && R() < 0.5 ? p.pref : pickOne(DB_KEYS); p.db = [key, p.stars >= 5 ? 4 : 3];
  }
  const dbMet = (p) => { if (!p.db) return true; if (p.db[0] === 'Playing time' && p.promise) return true; const g = PITCH_GR(S.team, p)[p.db[0]]; return (g ?? 3) >= p.db[1]; };
  function dbTag(p) { try { dbInit(p); if (!p.db || p.st !== 'open') return ''; const ok = dbMet(p); return ` · ⛔ must have ${esc(p.db[0])} (${GRADE[p.db[1]]}+): ${ok ? '✅' : `❌ you're a ${GRADE[PITCH_GR(S.team, p)[p.db[0]] ?? 3]}`}`; } catch (e) { return ''; } }

  // ==== 🏆 awards that matter: campaigns, draft stock, recruits who want to be next ====
  function honBonus(p) { const H = (p && p.hon) || []; let b = 0; for (const x of H) b += /Player of the Year/.test(x) ? 1.5 : /All-American \(1st/.test(x) ? 1 : /All-American \(2nd/.test(x) ? 0.5 : /Award|of the Year/.test(x) ? 0.6 : 0; return Math.min(2, b); }
  function awCampaign(pid) { const P = S.prog, p = byId(pid); if (!p || !S.aw || S.aw.camp || S.aw.final) return; if (P.fund < 0.15) { S.news.unshift('📣 Not enough in the facilities fund for a campaign ($150K).'); return; }
    P.fund = +(P.fund - 0.15).toFixed(2); S.aw.camp = pid; p.m = clamp(Math.round((p.m ?? 70) + 5), 5, 100); S.news.unshift(`📣 ${S.team} launches a Player of the Year campaign for ${p.pos} ${p.n}: highlight reels, a website, a national media tour.`); save(); }
  function awPayoff() { // after awards night: recruits at the winners' positions notice
    if (!S.aw || !S.aw.final || S.aw.paid) return; S.aw.paid = 1; const F = S.aw.final; if (!S.rec || !S.rec.board) return;
    const mine = F.poy.map((o, i) => o && o.team === S.team ? [o, i] : null).filter(Boolean);
    for (const [o, i] of mine) { const g = awGrp(o.pos); let n = 0; for (const q of S.rec.board) if (q.st === 'open' && awGrp(q.pos) === g) { q.mi = clamp(q.mi + (i === 0 ? 8 : 4), 0, 110); n++; }
      if (n) S.news.unshift(i === 0 ? `🏆 ${n} ${g} recruits want to be the next ${o.n}.` : `🏆 ${o.n} was a Player of the Year finalist. ${n} ${g} recruits noticed.`); }
  }
  function awMyLine() { try { if (!S.aw || S.aw.final || S.phase !== 'regular' || S.wi < 3) return ''; const r = race(10), i = r.findIndex((o) => o.team === S.team); if (i < 0) return '';
    const o = r[i]; return `<div class="hint" style="margin-top:8px">🏆 ${esc(o.pos)} ${esc(o.n)} is No. ${i + 1} in the Player of the Year race${S.aw.camp === o.pid ? ' (📣 campaign running)' : ''}. <button class="btn" data-tab="awards" style="padding:2px 8px">See the race</button></div>`; } catch (e) { return ''; } }
  function awCampUI() { if (!S.aw || S.aw.final || S.aw.camp || S.phase !== 'regular' || S.wi < 3) return ''; const r = race(10), o = r.find((x) => x.team === S.team && x.pid); if (!o) return '';
    return `<button class="btn primary" data-awcamp="${o.pid}" style="width:100%;margin:6px 0">📣 Launch a campaign for ${esc(o.n)} ($150K: +8% with voters, once a season)</button>`; }

  // ==== 📖 player stories: breakouts and record chases ====
  function storyWeek() {
    if (S.phase !== 'regular' || !S.aw || S.wi < 3) return; const D = dk(), mineSt = (p) => S.aw.st['me|' + p.id];
    const r = race(25); for (const o of r) if (o.team === S.team && o.pid && o.cls <= 2 && !D.fl['bo' + S.year + o.pid]) { D.fl['bo' + S.year + o.pid] = 1; const p = byId(o.pid);
      if (p) { (p.hon = p.hon || []); S.news.unshift(`🌟 Breakout: ${CLS[Math.min(4, o.cls)]} ${o.pos} ${o.n} has ${statTxt(o)} and is in the national conversation.`); if (S.rec) for (const q of S.rec.board) if (q.st === 'open' && q.pos === p.pos) q.mi = clamp(q.mi - 1, 0, 110); } }
    if (!S.rb) return; const left = S.sched.length - S.wi;
    for (const p of S.roster) { const o = mineSt(p); if (!o) continue;
      for (const k of Object.keys(RB_KEYS)) { const rec = S.rb.s[k], v = o[k] || 0; if (!rec || rec.v < 10 || !v) continue;
        if (v > rec.v && !D.fl['rb' + S.year + k]) { D.fl['rb' + S.year + k] = 1; S.news.unshift(`🎉 School record: ${p.pos} ${p.n} now has ${Math.round(v).toLocaleString('en-US')} ${RB_KEYS[k].toLowerCase()}, passing ${rec.n} (${rec.v.toLocaleString('en-US')}, ${rec.y}).`); for (const q of S.roster) q.m = clamp(Math.round((q.m ?? 70) + 1), 5, 100); }
        else if (v >= rec.v * 0.85 && v <= rec.v && left >= 2 && !D.fl['rc' + S.year + k]) { D.fl['rc' + S.year + k] = 1; S.news.unshift(`📈 Record watch: ${p.pos} ${p.n} is ${Math.round(rec.v - v).toLocaleString('en-US')} ${RB_KEYS[k].toLowerCase()} from ${rec.n}'s school record with ${left} games left.`); } } }
  }

  // ==== ⚔️ rivalry recruiting battles beyond your state ====
  function rivBattle(gm, won) {
    const opp = gm.h === S.team ? gm.a : gm.h, r = rivalOf(S.team, opp); if (!r || !S.rec || !S.rec.board) return;
    const st = stOf(S.team), k = dk().show === opp ? 1.5 : 1; let n = 0;
    for (const q of S.rec.board) if (q.st === 'open' && q.hs !== st && (q.ct === opp || (q.top || []).includes(opp))) { q.mi = clamp(Math.round(q.mi + (won ? 4 : -3) * k), 0, 110); if (q.ct === opp) q.ci = Math.round(q.ci + (won ? -3 : 3) * k); n++; }
    if (n) S.news.unshift(won ? `⚔️ ${n} recruit${n > 1 ? 's' : ''} torn between you and ${opp} saw who won the ${r.n}.` : `⚔️ ${n} recruit${n > 1 ? 's' : ''} you're fighting ${opp} for watched you lose the ${r.n}.`);
  }
  const rivTag = (p) => { try { return p.st === 'open' && p.ct && p.ct !== S.team && rivalOf(S.team, p.ct) ? ` · ⚔️ rival battle with ${esc(p.ct)}` : ''; } catch (e) { return ''; } };
"""
rep("  function advance() {", DESK + "  function advance() {")
# advance: auto-resolve open decisions first, build next week's after
rep("function advance() { if (isCareer() && S.rec && S.phase === 'regular') {", "function advance() { try { deskAuto(); } catch (e) { console.error(e); } if (isCareer() && S.rec && S.phase === 'regular') {")
rep("    progWeek(mg, myRes);\n    if (S.phase === 'regular') { S.wi++;", "    progWeek(mg, myRes);\n    try { deskAfter(mg, myRes); storyWeek(); } catch (e) { console.error(e); }\n    if (S.phase === 'regular') { S.wi++;")
rep("    else if (S.phase === 'playoff') { if (!nextRound()) endSeason(); }\n    save();\n  }", "    else if (S.phase === 'playoff') { if (!nextRound()) endSeason(); }\n    try { awPayoff(); deskMake(); } catch (e) { console.error(e); }\n    save();\n  }")
# home card
rep("    h += lureCard();", "    h += deskCard() + awMyLine() + lureCard();")
# clicks
rep("    box.querySelectorAll('[data-ev]').forEach((b) => b.onclick = () => { resolveEvent(+b.dataset.ev); render(); });",
    "    box.querySelectorAll('[data-ev]').forEach((b) => b.onclick = () => { resolveEvent(+b.dataset.ev); render(); });\n    box.querySelectorAll('[data-desk]').forEach((b) => b.onclick = () => { const [i, j] = b.dataset.desk.split(':').map(Number); deskDo(i, j); render(); });\n    box.querySelectorAll('[data-awcamp]').forEach((b) => b.onclick = () => { awCampaign(+b.dataset.awcamp); render(); });")
# rivalry battles
rep("    S.news.unshift(won ? `${r.e} ${r.n}: ${S.team} wins it!", "    try { rivBattle(gm, won); } catch (e) { console.error(e); }\n    S.news.unshift(won ? `${r.e} ${r.n}: ${S.team} wins it!")
# dealbreakers: assignment, cap, commit gate, display
rep("    if (!S.rec) return;\n    const losses = TM(S.team).l;\n    for (const p of S.rec.board) {\n      if (p.st === 'other') continue;",
    "    if (!S.rec) return;\n    const losses = TM(S.team).l;\n    for (const p of S.rec.board) {\n      if (p.st === 'other') continue; try { dbInit(p); } catch (e) {}")
rep("      p.visW = false; p.mi = Math.round(clamp(p.mi, 0, 110));", "      p.visW = false; p.mi = Math.round(clamp(p.mi, 0, p.db && !dbMet(p) ? 95 : 110));")
rep("    if (p.st !== 'open' || !p.off || p.mi < 100) return;\n    if (recCommits().length >= S.rec.spots) return;",
    "    if (p.st !== 'open' || !p.off || p.mi < 100) return;\n    if (p.db && !dbMet(p)) { if (!p.dbSaid) { p.dbSaid = 1; S.news.unshift(`⛔ ${'★'.repeat(p.stars)} ${p.pos} ${p.n} loves ${nm(S.team)} but won't commit without ${p.db[0].toLowerCase()} (needs a ${GRADE[p.db[1]]}).`); } return; }\n    if (recCommits().length >= S.rec.spots) return;")
rep("🔍 ${know(p)}% scouted · wants: ${esc(p.pref)} · ", "🔍 ${know(p)}% scouted · wants: ${esc(p.pref)}${dbTag(p)}${rivTag(p)} · ")
rep("    if (p.pref) h += r('What mattered most',", "    try { dbInit(p); if (p.db && p.st === 'open' && S.rec) h += r('Dealbreaker', `${esc(p.db[0])}: needs a ${GRADE[p.db[1]]} or better. ${dbMet(p) ? '✅ You have it.' : `❌ You're a ${GRADE[PITCH_GR(S.team, p)[p.db[0]] ?? 3]}. He won't commit until that changes.`}`); } catch (e) {}\n    if (p.pref) h += r('What mattered most',")
# awards: campaign weight, draft stock, campaign button
rep("function poyScore(o) { const g = awGrp(o.pos);", "function poyScore(o) { return poyScore0(o) * (S.aw && S.aw.camp && o.team === S.team && o.pid === S.aw.camp ? 1.08 : 1); }\n  function poyScore0(o) { const g = awGrp(o.pos);")
rep("const g = draftGrade(p) + draftNoise(p) - 0.2 * draftDepth(p);", "const g = draftGrade(p) + draftNoise(p) - 0.2 * draftDepth(p) + honBonus(p);")
rep("      const r = race(10);\n      h += `<div class=\"gm\"><b>🏆 Player of the Year race</b>", "      const r = race(10);\n      h += awCampUI() + `<div class=\"gm\"><b>🏆 Player of the Year race</b>")
open(p, 'w', encoding='utf-8').write(s); print('desk patched', p)
