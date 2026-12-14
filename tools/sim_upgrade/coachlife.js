  // ======== 💼 COACH'S LIFE: job hunt, negotiating, staff relations, family & health, compliance & media, legacy ========
  const CL_ACAD = new Set(['Stanford', 'Northwestern', 'Duke', 'Vanderbilt', 'Notre Dame', 'Rice', 'Boston Coll.', 'Wake Forest', 'Army', 'Navy', 'Air Force', 'California', 'Tulane']);
  function cl() { if (!S.cl) S.cl = { agent: null, lev: 0, feud: {}, ncaa: { hidden: [], showCause: 0, scYr: 0, n: 0 }, fam: null, burnHi: 0, legacy: {}, retired: 0 }; return S.cl; }
  const sig = (x) => 1 / (1 + Math.exp(-x));
  function hcRep() { // how the profession sees you as a head coach (career mode uses its own reputation)
    if (S.car && S.car.rep != null && isCareer()) return S.car.rep;
    const H = (S.hist || []).slice(0, 4), g = H.reduce((a, h) => a + h.w + h.l, 0), w = H.reduce((a, h) => a + h.w, 0);
    const all = S.hist || [], titles = all.filter((h) => /National champions/.test(h.result || '')).length, cfp = all.filter((h) => /Playoff/.test(h.result || '')).length;
    let r = 38 + (g ? 42 * (w / g - 0.4) : 10) + 6 * cfp + 10 * titles + (typeof pipeline === 'function' ? Math.min(8, pipeline() * 0.6) : 0) + (S.car && S.car.rep ? (S.car.rep - 55) * 0.3 : 0) + (prestige() - 50) * 0.25;
    if (cl().ncaa.showCause > 0) r -= 25;
    return Math.round(clamp(r, 5, 99));
  }
  // ---- family ----
  const SPOUSE = ['Jenny', 'Katie', 'Sarah', 'Megan', 'Lauren', 'Ashley', 'Rachel', 'Amanda', 'Kristin', 'Holly', 'Michael', 'Chris'];
  function fam() { const C = cl(); if (!C.fam) { const k = Math.floor(R() * 4); C.fam = { sp: pickOne(SPOUSE), kids: k, happy: 72 }; } return C.fam; }
  function homeNote(t) {
    const st = S.prof && S.prof.st; if (!st) return ''; const d = stDist(stOf(t), st);
    return d <= 0 ? '🏡 Home state: the family is thrilled' : d < 350 ? '🏡 A short drive from home' : d < 900 ? '🚗 A long drive from home' : `✈️ Far from home: ${fam().sp} isn't sold on moving`;
  }
  // ---- 💼 job market (head coaches): apply, interview, negotiate, counteroffer ----
  const QBANK = [
    { q: 'What is your plan for recruiting?', a: [['Build a fence around our state and own it', { rebuild: 1, local: 2, academic: 0.5 }], ['Recruit the best players anywhere in the country', { power: 2, money: 1, rebuild: -0.5 }], ['Live in the transfer portal and win right away', { power: 1, money: 1, academic: -1.5, rebuild: 0.5 }]] },
    { q: 'How will you use the NIL and revenue-sharing budget?', a: [['Spend big on a few difference-makers', { power: 1.5, money: 1.5, rebuild: -0.5 }], ['Spread it out to keep the whole roster together', { rebuild: 1.5, academic: 0.5 }], ['Develop players so we never have to overpay', { academic: 1.5, rebuild: 1, money: -1 }]] },
    { q: 'Who is on your staff?', a: [['My own guys: people I trust', { tree: 2 }], ['I will keep some of the current staff for continuity', { rebuild: 1, academic: 1, tree: -0.5 }], ['The best coordinators money can buy', { money: 2, power: 1 }]] },
    { q: 'Why did your team fall short last season?', under: 1, a: [['I own it. Here is exactly what I changed', { all: 1.2 }], ['Injuries and some bad luck', { all: -1 }], ['We were young and building', { rebuild: 1.5, power: -1 }]] },
    { q: 'How do you graduate players and keep them out of trouble?', a: [['Accountability: actions have consequences', { academic: 2, power: 0.5 }], ['Player-first: they are young men and we develop them', { rebuild: 1.5, local: 0.5 }], ['Winning takes care of culture', { power: 1, academic: -2 }]] },
    { q: 'Where is this program in five years?', a: [['Competing for national championships', { power: 2, small: -2 }], ['Winning the conference and going bowling every year', { rebuild: 1.5, small: 1 }], ['Graduating players and beating our rival', { academic: 1.5, local: 1 }]] },
  ];
  function schoolFlags(t) {
    const p = prestigeOf(t), T = TM(t) || { w: 6, l: 6 }, f = {};
    if (p < 55 || T.w < T.l) f.rebuild = 1; if (p >= 72) f.power = 1; if (p < 45) f.small = 1; if (nilOf(t) >= 14) f.money = 1; if (CL_ACAD.has(t) || isAcad(t)) f.academic = 1;
    if (S.prof && S.prof.st && stOf(t) === S.prof.st) f.local = 1; if ((S.tree || []).length >= 2) f.tree = 1;
    return f;
  }
  function ansScore(t, w) { const f = schoolFlags(t); let s = w.all || 0; for (const k of Object.keys(w)) if (k !== 'all' && f[k]) s += w[k]; for (const k of Object.keys(w)) if (k !== 'all' && !f[k] && w[k] > 0) s -= 0.15; return s; }
  function jm() {
    const C = cl(); if (!S.jm || S.jm.yr !== S.year) {
      const log = (S.carousel && S.carousel.year === S.year && S.carousel.log) || [];
      let open = [...new Set(log.filter((x) => ['fired', 'retired', 'left'].includes(x.k)).map((x) => x.t))].filter((t) => t !== S.team && TM(t));
      open = open.sort((a, b) => prestigeOf(b) - prestigeOf(a)).slice(0, 10);
      S.jm = { yr: S.year, open, apps: {}, n: 0, ctr: null };
    }
    return S.jm;
  }
  function need(t) { return prestigeOf(t) * 0.85 + 5; }
  function applyTo(t) {
    const J = jm(), C = cl(); if (J.apps[t] || J.n >= 3) return;
    J.n++;
    const conn = typeof carConn === 'function' ? carConn(t) : '', home = S.prof && S.prof.st && stOf(t) === S.prof.st ? 4 : 0, alma = S.prof && S.prof.alma === t ? 6 : 0;
    const feud = Object.keys(C.feud).some((x) => confOf(x) === confOf(t) && x !== S.team) ? -3 : 0;
    const x = (hcRep() - need(t) + (C.agent ? 6 : 0) + (conn ? 5 : 0) + home + alma + feud) / 7, p = sig(x);
    const got = R() < p;
    J.apps[t] = { st: got ? 'iv' : 'no', p: Math.round(p * 100), qs: null, ans: [], sc: 0, conn };
    if (!got) S.news.unshift(`📭 ${t} passed on ${S.coach} for an interview.`);
    if (!S.review || !S.review.fired) { const leak = C.agent ? 0.35 : 0.2; if (R() < leak) { S.ad.sec = clamp(S.ad.sec - 4, 0, 100); if (S.prog) S.prog.boost = clamp(S.prog.boost - 2, 0, 100); S.news.unshift(`📰 Word got out that ${S.coach} applied at ${t}. ${adName ? adName() : 'Your AD'} is not happy.`); } }
  }
  function ivQs(t) { const T = S.hist && S.hist[0], under = T && T.team === S.team && T.w < T.l + 2; const L = [QBANK[0], QBANK[1], under ? QBANK[3] : pickOne([QBANK[2], QBANK[4], QBANK[5]])]; return L; }
  function answer(t, i) {
    const A = jm().apps[t]; if (!A || A.st !== 'iv') return; if (!A.qs) A.qs = ivQs(t).map((q) => QBANK.indexOf(q));
    const q = QBANK[A.qs[A.ans.length]]; A.ans.push(i); A.sc += ansScore(t, q.a[i][1]);
    if (A.ans.length >= A.qs.length) {
      const C = cl(), x = (hcRep() - need(t)) / 8 + A.sc * 0.55 + (C.agent ? 0.3 : 0) + (A.conn ? 0.4 : 0) - (C.ncaa.showCause > 0 ? 2.5 : 0), p = sig(x + 0.4);
      if (R() < p) { A.st = 'offer'; A.base = +(jobSal(t, 'HC') * (1 + (hcRep() - 60) / 220) * (C.agent ? 1.08 : 1)).toFixed(1); A.want = clamp(Math.round(1 + A.sc + (hcRep() - need(t)) / 12), 0, 4); S.news.unshift(`📞 ${t} offers ${S.coach} its head coaching job.`);
        if (!(S.review && S.review.fired) && S.ad.sec >= 55 && !jm().ctr) jm().ctr = { team: t, sal: +(S.contract.sal * 1.2).toFixed(1), yrs: S.contract.yrs + 2 }; }
      else { A.st = 'no'; S.news.unshift(`📭 ${t} went in another direction after interviewing ${S.coach}.`); }
    }
  }
  const ASK = { sal: [['Market salary', 0], ['+15% salary', 1], ['+30% salary', 2]], yrs: [['4 yrs', 0], ['5 yrs', 0], ['6 yrs', 1]], buy: [['Low buyout', 1], ['Standard buyout', 0], ['High buyout', 0]], pool: [['Standard staff pool', 0], ['+15% staff pool', 1], ['+30% staff pool', 2]] };
  function negotiate(t, sel) {
    const A = jm().apps[t]; if (!A || A.st !== 'offer') return;
    const push = Object.entries(sel).reduce((a, [k, v]) => a + ASK[k][v][1], 0);
    if (push > A.want + 1 && R() < 0.6) { A.st = 'walk'; S.news.unshift(`🚪 ${t} walked away from the table: "We're going another direction."`); return; }
    const cut = Math.max(0, push - A.want); // they meet you partway
    const salF = [1, 1.15, 1.3][sel.sal] - (cut ? 0.08 * cut : 0), poolF = [1, 1.15, 1.3][sel.pool] - (cut && sel.pool ? 0.08 : 0);
    A.final = { sal: +(A.base * Math.max(0.9, salF)).toFixed(1), yrs: [4, 5, 6][sel.yrs], buyM: [0.35, 0.6, 0.9][sel.buy], poolM: +Math.max(1, poolF).toFixed(2) };
    A.st = 'deal'; S.news.unshift(`🤝 ${t} agreed to terms: ${money(A.final.sal)} a year for ${A.final.yrs} years${cut ? ' (they met you partway)' : ''}.`);
  }
  function signWith(t) {
    const A = jm().apps[t]; if (!A || A.st !== 'deal') return false;
    takeJob(t); S.contract = { sal: A.final.sal, yrs: A.final.yrs, buyM: A.final.buyM, poolM: A.final.poolM };
    if (S.hcx) S.hcx[t] = { n: S.coach, since: S.year + 1 };
    S.news.unshift(`💵 Your contract at ${t}: ${money(A.final.sal)} a year, ${A.final.yrs} years, ${A.final.buyM <= 0.4 ? 'a low' : A.final.buyM >= 0.85 ? 'a high' : 'a standard'} buyout${A.final.poolM > 1 ? ', and a bigger staff pool' : ''}.`);
    const d = S.prof && S.prof.st ? stDist(stOf(t), S.prof.st) : 0, F = fam(); F.happy = clamp(F.happy + (d <= 0 ? 10 : d < 350 ? 4 : d < 900 ? -6 : -14), 0, 100);
    return true;
  }
  function takeCounter() {
    const J = jm(), c = J.ctr, C = cl(); if (!c) return;
    S.contract.sal = c.sal; S.contract.yrs = c.yrs; C.lev++; J.ctr = null; for (const a of Object.values(J.apps)) if (a.st !== 'no') a.st = 'closed';
    S.news.unshift(`✍️ ${S.coach} stays at ${S.team} with a raise: ${money(c.sal)} a year through ${S.year + c.yrs}.`);
    if (C.lev >= 2) { S.prog.boost = clamp(S.prog.boost - 7, 0, 100); S.ad.sec = clamp(S.ad.sec - 5, 0, 100); S.news.unshift(`😒 Boosters are tired of ${S.coach} using other jobs for raises.`); }
  }
  function jobMarketUI() {
    if (isCareer() || !S.contract) return '';
    const J = jm(), C = cl(), fired = S.review && S.review.fired; if (!J.open.length) return `<div class="gm"><b>💼 Open head coaching jobs</b><p class="hint">No openings this cycle.</p></div>`;
    let h = `<div class="gm"><b>💼 Open head coaching jobs</b><p class="hint">Apply to up to 3 (${3 - J.n} left). Your standing: <b>${hcRep()}</b>${C.agent ? ` · agent ${esc(C.agent.n)} working your name` : ' · no agent'}${C.ncaa.showCause > 0 ? ' · ⚖️ show-cause order: schools are wary' : ''}. ${fired ? '' : 'Applying while employed can leak to your AD.'}</p>`;
    for (const t of J.open) {
      const A = J.apps[t], odds = Math.round(sig((hcRep() - need(t) + (C.agent ? 6 : 0)) / 7) * 100);
      h += `<div class="cl-job"><div><b>${esc(t)}</b> <span class="hint">${esc(confOf(t))} · prestige ${Math.round(prestigeOf(t))} · ${money(jobSal(t, 'HC'))}/yr</span><div class="hint">${esc(homeNote(t))}</div></div>`;
      if (!A) h += `<button class="btn" data-cla="${esc(t)}"${J.n >= 3 ? ' disabled' : ''}>📝 Apply <small>~${odds}% to interview</small></button>`;
      else if (A.st === 'no') h += `<span class="hint">📭 Passed</span>`;
      else if (A.st === 'walk') h += `<span class="hint">🚪 Talks broke down</span>`;
      else if (A.st === 'closed') h += `<span class="hint">Withdrew</span>`;
      else if (A.st === 'iv') { if (!A.qs) A.qs = ivQs(t).map((q) => QBANK.indexOf(q)); const q = QBANK[A.qs[A.ans.length]];
        h += `<div class="cl-iv"><div class="hint">🎙️ Interview, question ${A.ans.length + 1} of ${A.qs.length}</div><b>“${esc(q.q)}”</b>${q.a.map((a, i) => `<button class="btn" data-cli="${esc(t)}:${i}">${esc(a[0])}</button>`).join('')}</div>`; }
      else if (A.st === 'offer') h += `<div class="cl-iv"><div class="hint">📞 They want you: about ${money(A.base)} a year. Negotiate:</div>${Object.entries(ASK).map(([k, L]) => `<select data-cln="${k}">${L.map((o, i) => `<option value="${i}"${(k === 'yrs' || k === 'buy') && i === 1 ? ' selected' : ''}>${o[0]}</option>`).join('')}</select>`).join('')}<button class="btn primary" data-clo="${esc(t)}">🤝 Make your ask</button><div class="hint">Push too hard and they may walk. A low buyout makes it cheap to leave later; a high one protects you if they fire you.</div></div>`;
      else if (A.st === 'deal') h += `<button class="btn primary" data-cls="${esc(t)}">✍️ Sign: ${money(A.final.sal)} × ${A.final.yrs} yrs</button>`;
      h += `</div>`;
    }
    if (J.ctr && !fired) h += `<div class="cl-ctr">📞 <b>${esc(adName ? adName() : 'Your AD')} counters:</b> stay at ${esc(S.team)} for ${money(J.ctr.sal)} a year through ${S.year + J.ctr.yrs}.${C.lev >= 1 ? ' Boosters notice when you keep doing this.' : ''}<button class="btn" data-clc="1">✍️ Take the counteroffer</button></div>`;
    return h + '</div>';
  }
  // ---- 👔 staff relations ----
  const loyF = (c) => clamp(1.6 - (c.loy ?? 60) / 100 * 1.2, 0.35, 1.4);
  function staffRelUI() {
    if (isCareer() || !S.prog) return '';
    const P = S.prog, L = ['OC', 'DC', 'ST', 'RC'].map((k) => [k, P.staff[k]]).filter(([, c]) => c && !c.me);
    if (!L.length) return '';
    const inSeason = S.phase === 'regular';
    return `<details class="sec"><summary>👔 Staff relations</summary><p class="hint">Good assistants want to move up. Loyalty keeps them; raises and titles build it. Firing a coordinator midseason costs half his salary and shakes the locker room.</p>${L.map(([k, c]) => `<div class="cl-st"><div><b>${esc(STAFF_ROLES[k])}</b> ${esc(c.n)} <span class="hint">· ${c.r}${c.ahc ? ' · assistant head coach' : ''} · ${money(c.sal)}</span><div class="hint">🤝 Loyalty ${Math.round(c.loy ?? 60)} · 🎯 ${c.r >= 80 ? 'wants a head coaching job soon' : c.r >= 72 ? 'eyeing a bigger stage' : 'happy where he is'}</div></div>
      <div class="cl-btns"><button class="btn" data-clr="${k}">💵 Raise</button>${c.ahc ? '' : `<button class="btn" data-clt="${k}">📛 Title</button>`}${inSeason ? `<button class="btn" data-clf="${k}">🔥 Fire</button>` : ''}</div></div>`).join('')}</details>`;
  }
  function staffAct(kind, k) {
    const P = S.prog, c = P.staff[k]; if (!c) return '';
    if (kind === 'raise') { const add = +(c.sal * 0.2).toFixed(2); if (staffCost() + add > staffPool() + 1e-9) return 'No room in the staff pool for that raise.'; c.sal = +(c.sal + add).toFixed(2); c.loy = clamp((c.loy ?? 60) + 15, 0, 100); return `💵 ${c.n} gets a raise to ${money(c.sal)}.`; }
    if (kind === 'title') { c.ahc = 1; c.loy = clamp((c.loy ?? 60) + 12, 0, 100); return `📛 ${c.n} is now assistant head coach as well.`; }
    if (kind === 'fire') { const buy = +(c.sal * 0.5).toFixed(2); P.fund = +Math.max(0, P.fund - buy).toFixed(2); const T = TM(S.team);
      P.staff[k] = Object.assign(mkCoach(k, c.r - 8), { title: 'interim', loy: 70 }); for (const q of S.roster) q.m = clamp((q.m ?? 70) - 3, 5, 100);
      S.ad.sec = clamp(S.ad.sec + (T.w < T.l ? 2 : -3), 0, 100); S.news.unshift(`🔥 ${S.coach} fires ${STAFF_ROLES[k].toLowerCase()} ${c.n} midseason (${money(buy)} buyout). ${P.staff[k].n} takes over on an interim basis.`); return S.news[0]; }
    return '';
  }
  // ---- weekly life: family, health, compliance, media, feuds ----
  function lifeWeek(mg, res) {
    if (isCareer() || !S.prog) return; const C = cl(), F = fam(), W = S.wk, P = S.prog;
    if (C.ncaa.scYr !== S.year) { if (C.ncaa.scYr && C.ncaa.showCause > 0) C.ncaa.showCause--; C.ncaa.scYr = S.year; for (const [t, x] of Object.entries(C.feud)) if (S.year - x.yr >= 4) delete C.feud[t]; }
    if (W) { F.happy = clamp(F.happy + (W.alloc.rest - 12) * 0.35 - (W.burn > 70 ? 2 : 0), 0, 100); C.burnHi = W.burn >= 88 ? C.burnHi + 1 : 0; }
    if (mg && res) { const opp = mg.h === S.team ? mg.a : mg.h; if (C.feud[opp]) { P.boost = clamp(P.boost + (res === 'W' ? 5 : -5), 0, 100); S.news.unshift(res === 'W' ? `🔥 Grudge match won: ${S.coach}'s boosters loved beating ${opp}.` : `🔥 Lost the grudge match to ${opp}. That one stings with the boosters.`); } }
    for (const h of C.ncaa.hidden.slice()) if (R() < 0.04) { C.ncaa.hidden = C.ncaa.hidden.filter((x) => x !== h); C.ncaa.showCause = 3; S.ad.sec = clamp(S.ad.sec - 25, 0, 100); P.boost = clamp(P.boost - 15, 0, 100); if (S.car) S.car.rep = clamp((S.car.rep || 55) - 15, 0, 100);
      S.news.unshift(`⚖️ The NCAA uncovered the ${h.what} that ${S.team} kept quiet: wins vacated, scholarships cut and a three-year show-cause order for ${S.coach}.`); }
    if (P.event) return;
    if (C.hlCd > 0) C.hlCd--;
    if (C.burnHi >= 2 && !(C.hlCd > 0)) { C.hlCd = 4; P.event = { type: 'health', txt: `Your doctor says the 100-hour weeks have to stop: blood pressure through the roof, no sleep. Take a week off?`, opts: ['🩺 Take the week off (your coordinators run the next game)', '💊 Push through it'] }; return; }
    if (F.happy < 25 && !C.famY) { C.famY = S.year; P.event = { type: 'family', txt: `${F.sp} sits you down: ${F.kids ? `the kids haven't seen you in weeks` : `you haven't been home for dinner in a month`}. Something has to give.`, opts: ['🛌 Take Sundays off for the rest of the season', '🏖️ Promise a real vacation after the season', '🏈 The job comes first right now'] }; return; }
    const nil = (typeof nilOf === 'function' ? nilOf(S.team) : 8);
    if (R() < 0.01 + nil / 1500) { const w = pickOne([['booster', 'a booster paid a recruit\'s family outside the NIL rules'], ['contact', 'a staffer contacted a recruit during a dead period'], ['academic', 'a tutor wrote papers for two of your players']]);
      P.event = { type: 'ncaa', what: w[1], k: w[0], txt: `Your compliance office found out ${w[1]}.`, opts: ['📣 Self-report it to the NCAA', w[0] === 'booster' ? '✂️ Cut ties with the booster' : '🔥 Fire the staffer', '🤐 Keep it quiet'] }; return; }
    if (mg && res === 'L' && R() < 0.05) { P.event = { type: 'media', opp: mg.h === S.team ? mg.a : mg.h, txt: `A clip of ${S.coach} screaming at an official in the loss is all over social media.`, opts: ['🙏 Apologize', '😤 Double down: "I\'d do it again"', '🤫 No comment'] }; return; }
  }
  function lifeEvent(ev, i) { // resolves the new event types; returns true if it handled it
    const C = cl(), P = S.prog, F = fam();
    if (ev.type === 'health') { if (i === 0) { S.wk.burn = clamp(S.wk.burn - 35, 0, 100); C.medLeave = 1; S.news.unshift(`🩺 ${S.coach} takes a week off on doctor's orders. The coordinators will run the next game.`); } else { C.burnHi = 0; if (R() < 0.3) { C.medLeave = 1; S.wk.burn = clamp(S.wk.burn - 20, 0, 100); S.news.unshift(`🚑 ${S.coach} was hospitalized with exhaustion and will miss the next game.`); } } return true; }
    if (ev.type === 'family') { if (i === 0) { S.wk.alloc.rest = Math.max(S.wk.alloc.rest, 25); F.happy = clamp(F.happy + 20, 0, 100); } else if (i === 1) { F.happy = clamp(F.happy + 10, 0, 100); C.vacation = S.year; } else { F.happy = clamp(F.happy - 10, 0, 100); S.wk.burn = clamp(S.wk.burn + 8, 0, 100); } return true; }
    if (ev.type === 'ncaa') { C.ncaa.n++;
      if (i === 0) { S.ad.sec = clamp(S.ad.sec - 2, 0, 100); P.boost = clamp(P.boost - 3, 0, 100); if (S.car) S.car.rep = clamp((S.car.rep || 55) + 2, 0, 100); S.news.unshift(`📣 ${S.team} self-reported that ${ev.what}. The NCAA will go easy: a few lost recruiting days.`); }
      else if (i === 1) { if (ev.k === 'booster') P.boost = clamp(P.boost - 8, 0, 100); else for (const q of S.roster) q.m = clamp((q.m ?? 70) - 2, 5, 100); S.news.unshift(`✂️ ${S.team} acted quickly after ${ev.what}.`); }
      else { C.ncaa.hidden.push({ what: ev.what, yr: S.year }); }
      return true; }
    if (ev.type === 'media') { if (i === 0) { if (S.fans) S.fans.mood = clamp(S.fans.mood + 2, 0, 100); S.news.unshift(`🙏 ${S.coach} apologized for the sideline outburst.`); }
      else if (i === 1) { P.boost = clamp(P.boost + 3, 0, 100); S.ad.sec = clamp(S.ad.sec - 4, 0, 100); C.feud[ev.opp] = { why: 'the sideline blowup and the press conference after', yr: S.year }; S.news.unshift(`😤 ${S.coach} won't back down. ${ev.opp}'s staff took notice: this one is personal now.`); }
      else S.ad.sec = clamp(S.ad.sec - 1, 0, 100); return true; }
    return false;
  }
  // ---- 🏛️ legacy ----
  function legacy() {
    const H = S.hist || [], w = H.reduce((a, h) => a + h.w, 0), l = H.reduce((a, h) => a + h.l, 0), titles = H.filter((h) => /National champions/.test(h.result || '')).length;
    const tree = (S.tree || []).filter((x) => /head coach/i.test(String(x.job || '')) || x.hc).length || (S.tree || []).length;
    const by = {}; for (const h of H) by[h.team] = (by[h.team] || 0) + 1;
    const pct = w + l ? w / (w + l) : 0, hof = (H.length >= 10 && pct >= 0.6) || titles >= 2;
    return { seasons: H.length, w, l, pct, titles, tree, by, hof };
  }
  function legacyWeek() { const C = cl(), L = legacy(), H = (S.hist || []).filter((h) => h.team === S.team), wins = H.reduce((a, h) => a + h.w, 0), t = H.filter((h) => /National champions/.test(h.result || '')).length;
    if (!C.legacy.field && H.length >= 10 && (t >= 1 || wins >= 100)) { C.legacy.field = S.team; S.news.unshift(`🏟️ ${S.team} names its field after ${S.coach}.`); } }
  function coachLifeCard() {
    if (isCareer()) return '';
    const C = cl(), F = fam(), L = legacy();
    const feuds = Object.entries(C.feud);
    return `<details class="sec"><summary>💼 Your career & life</summary>
      <div class="pl">⭐ Standing in the profession<span class="o">${hcRep()}</span></div>
      <div class="pl">💼 Agent<span class="o">${C.agent ? esc(C.agent.n) + ' (3% of salary)' : 'none'}</span></div>
      <div class="row2" style="margin:4px 0 8px">${C.agent ? '<button class="btn" data-clag="0">👋 Drop your agent</button>' : '<button class="btn" data-clag="1">🤝 Hire an agent</button>'}</div>
      <p class="hint" style="margin-top:0">An agent gets you more interviews and bigger offers (and takes 3%), but he leaks your name: your AD hears about it more often.</p>
      <div class="pl">🏡 ${esc(F.sp)}${F.kids ? ` and ${F.kids} kid${F.kids > 1 ? 's' : ''}` : ''}${S.prof && S.prof.st ? ` · from ${esc(S.prof.st)}` : ''}<span class="o">${Math.round(F.happy)}/100</span></div>${meter2(F.happy)}
      <p class="hint">Family happiness follows your rest hours and how far a job is from home. Let it slide and you'll hear about it.</p>
      ${C.ncaa.showCause > 0 ? `<div class="pl">⚖️ NCAA show-cause order<span class="o">${C.ncaa.showCause} yr${C.ncaa.showCause > 1 ? 's' : ''} left</span></div>` : ''}
      ${feuds.length ? `<div class="h3" style="margin-top:6px">🔥 Feuds</div>${feuds.map(([t, x]) => `<div class="pl">${esc(t)}<span class="hint" style="margin-left:6px">${esc(x.why)} (${x.yr})</span></div>`).join('')}` : ''}
      <div class="h3" style="margin-top:6px">🏛️ Legacy</div>
      <div class="pl">Record as head coach<span class="o">${L.w}-${L.l}${L.w + L.l ? ` (.${String(Math.round(L.pct * 1000)).padStart(3, '0')})` : ''}</span></div>
      <div class="pl">National titles<span class="o">${L.titles}</span></div>
      <div class="pl">Assistants who became head coaches<span class="o">${L.tree}</span></div>
      ${C.legacy.field ? `<div class="pl">🏟️ The field at ${esc(C.legacy.field)} carries your name</div>` : ''}
      <div class="pl">College Football Hall of Fame<span class="o">${L.hof ? '✅ on track (eligible after you retire)' : `needs 10 seasons at .600+ or 2 titles`}</span></div>
      ${S.phase === 'offseason' || S.phase === 'review' ? `<button class="btn" data-clret="1" style="width:100%;margin-top:6px">🏁 Retire and see your career</button>` : ''}
      </details>`;
  }
  function retireScreen() {
    const L = legacy(), C = cl(), stops = Object.entries(L.by);
    const back = document.createElement('div'); back.className = 'bc-back';
    back.innerHTML = `<div class="bc-screen"><div class="bc-head">CAREER IN REVIEW</div><p class="bc-cap">${esc(S.coach)}</p>
      <div class="bc-score"><div style="--c:#1f3c88"><span>Record</span><b>${L.w}-${L.l}</b></div><div style="--c:#7a5b12"><span>Titles</span><b>${L.titles}</b></div></div>
      <div class="bc-h3">Stops</div>${stops.map(([t, n]) => `<div class="bc-ld">🏈 ${esc(t)}: ${n} season${n > 1 ? 's' : ''}</div>`).join('')}
      <div class="bc-h3">Coaching tree</div><div class="bc-ld">🌳 ${L.tree} former assistant${L.tree === 1 ? '' : 's'} went on to lead programs</div>
      ${C.legacy.field ? `<div class="bc-ld">🏟️ The field at ${esc(C.legacy.field)} is named for you</div>` : ''}
      <div class="bc-h3">Hall of Fame</div><div class="bc-ld">${L.hof ? '🏛️ Inducted into the College Football Hall of Fame' : 'Not enough for the Hall: a good career, not an immortal one'}</div>
      <p class="hint" style="margin-top:10px">Your save stays as it is. Start a new dynasty whenever you like, or close this and keep coaching.</p>
      <button class="btn primary" data-bcx="1" style="width:100%;margin-top:10px">✅ Close</button></div>`;
    back.addEventListener('click', (ev) => { if (ev.target === back || ev.target.closest('[data-bcx]')) back.remove(); });
    document.body.append(back);
  }
  document.addEventListener('click', (ev) => {
    if (!S) return; const g = (sel) => ev.target.closest(sel); let hit = true, msg = '';
    const a = g('[data-cla]'), iv = g('[data-cli]'), o = g('[data-clo]'), sg = g('[data-cls]'), ct = g('[data-clc]'), ag = g('[data-clag]'), r = g('[data-clr]'), t = g('[data-clt]'), f = g('[data-clf]'), rt = g('[data-clret]');
    if (a) applyTo(a.dataset.cla);
    else if (iv) { const [tm, i] = iv.dataset.cli.split(':'); answer(tm, +i); }
    else if (o) { const box = o.parentNode, sel = {}; box.querySelectorAll('[data-cln]').forEach((x) => { sel[x.dataset.cln] = +x.value; }); negotiate(o.dataset.clo, sel); }
    else if (sg) { if (signWith(sg.dataset.cls)) { try { startOffseason(); } catch (e) { console.error(e); } } }
    else if (ct) takeCounter();
    else if (ag) { const C = cl(); if (ag.dataset.clag === '1') { C.agent = { n: fakeName() }; S.news.unshift(`🤝 ${S.coach} signs with agent ${C.agent.n}.`); } else { C.agent = null; } }
    else if (r) msg = staffAct('raise', r.dataset.clr);
    else if (t) msg = staffAct('title', t.dataset.clt);
    else if (f) msg = staffAct('fire', f.dataset.clf);
    else if (rt) { retireScreen(); hit = false; }
    else hit = false;
    if (!hit) return; if (msg) S.news.unshift(msg); save(); render();
  });
