# Dynasty (Dec 9): 🧠 Coaching philosophy + cleaner résumés. Idempotent. Run on sim.html and on the DECRYPTED
# private sim (then re-encrypt with the same salt).
#
# Coaching philosophy (Tactics tab): five choices that shape the players you get, the plays you call and your
# game-day tendencies, in every game you sim or play.
#   Game-day personality: gambler / analytics / steady / old school  -> 4th downs, 2-pt tries, deep shots, pressure, tempo
#   Offensive philosophy: ground and pound / take what they give / tempo / air it out -> run-pass lean, play action,
#                         quick game, deep shots, pace
#   Defensive philosophy: attack / bend don't break / stop the run / balanced -> blitz rate, two-deep shells, box counts
#   Recruiting identity:  speed / size / smart and tough / upside / character -> which recruits are drawn to you, how
#                         your board is stocked, and what the strength staff trains every offseason
#   Leadership style:     disciplinarian / players' coach / fiery / teacher -> morale, development, who wants to play for you
# Engine hooks read plan.shots / plan.pa / plan.quick / plan.early / plan.shell (new) next to the existing plan keys.
#
# Résumés: "No bowl" seasons no longer count as postseason trips (the old /bowl/ match caught them). The summary now
# splits bowl games (with the bowl record), playoff trips and conference titles, and each job lists its seasons one
# per line (record, then only the results worth listing).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function philPlan(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# ---------- engine hooks ----------
rep("    const w = {}; for (const k in base) w[k] = base[k] * ST.pass[k];\n",
    "    const w = {}; for (const k in base) w[k] = base[k] * ST.pass[k];\n"
    "    if (P) { if (P.shots) { w.deep *= P.shots; w.pa *= Math.sqrt(P.shots); } if (P.pa) w.pa *= P.pa; if (P.quick) { w.screen *= P.quick; w.short *= P.quick; } } // coaching philosophy\n")
rep("if (g.togo <= 3) pRun += 0.15;",
    "if (g.togo <= 3) pRun += 0.15;\n    if (P && P.early === 'pass' && g.down <= 2 && g.togo >= 7 && !(lead > 7 && g.qtr >= 4)) pRun -= 0.08; // analytics: throw on early downs")
rep("const bm = { low: 0.4, high: 1.9 }[P.blitz] || 1; if (w.blitz) w.blitz *= bm;",
    "const bm = { low: 0.4, high: 1.9 }[P.blitz] || 1; if (w.blitz) w.blitz *= bm; if (P.shell) w.cover2 = (w.cover2 || 0.1) * P.shell;")

# ---------- your team plays its philosophy ----------
rep("obj.roster = ro; engStyle(obj); stApply(obj);",
    "obj.roster = ro; engStyle(obj); stApply(obj); { const pp = philPlan(); if (pp) { obj.plan = pp; if (pp.lean) obj.run_share = clamp((obj.run_share || 0.52) + (pp.lean === 'run' ? 0.06 : -0.06), 0.3, 0.85); } }")
rep(" PLAN.side === me)) g[PLAN.side].plan = PLAN.ch;",
    " PLAN.side === me)) g[PLAN.side].plan = Object.assign({}, g[PLAN.side].plan || {}, PLAN.ch);")

# ---------- philosophy core ----------
rep("  // ---- inbox ----", r"""  // ---- 🧠 coaching philosophy: personality and philosophy shape the players you get, the plays you call and your tendencies ----
  const PHIL = {
    mind: ['🎲 Game-day personality', 'How you manage a game: fourth downs, two-point tries, shots and pressure.', {
      gambler: ['🎲 Riverboat gambler', 'Goes for it on fourth down all over the field, goes for two, takes deep shots and sends pressure. Bigger swings both ways.', { fourth: 'aggr', two: 'aggr', shots: 1.3, blitz: 'high' }],
      analytics: ['🧮 Analytics', 'Plays the percentages: goes for it when the math says to, throws more on early downs and goes for two by the chart.', { fourth: 'aggr', two: 'chart', shots: 1.1, early: 'pass' }],
      steady: ['⚖️ Steady', 'Textbook calls by the situation. No surprises.', {}],
      old: ['🧱 Old school', 'Punts and kicks, protects the ball, shortens the game and trusts the defense.', { fourth: 'safe', two: 'kick', shots: 0.75, tempo: 'slow' }] }],
    off: ['🏈 Offensive philosophy', 'What your offense calls inside its scheme.', {
      ground: ['🚜 Ground and pound', 'Run it, run it again, wear them down, then hit them with play action.', { lean: 'run', tempo: 'slow', pa: 1.5, shots: 0.9 }],
      take: ['🎯 Take what they give', 'Balanced calls that follow the scheme and the down and distance.', {}],
      tempo: ['⚡ Tempo', 'Hurry-up pace, quick throws and screens to get playmakers in space.', { tempo: 'fast', quick: 1.35, shots: 0.9 }],
      air: ['🚀 Air it out', 'Throw first and throw deep. More big plays, more incompletions.', { lean: 'pass', shots: 1.45 }] }],
    def: ['🛡️ Defensive philosophy', 'How your defense plays inside its scheme.', {
      attack: ['🔥 Attack', 'Pressure on every down: more sacks and turnovers, and some big plays allowed.', { blitz: 'high' }],
      bend: ["🧊 Bend, don't break", 'Two-deep shells, keep everything in front, tackle and win in the red zone.', { blitz: 'low', shell: 1.4 }],
      run: ['🪨 Stop the run first', 'Load the box and make them beat you through the air.', { focus: 'run' }],
      mix: ['⚖️ Balanced', 'Mix it up by down and distance.', {}] }],
    roster: ['🧬 Recruiting identity', 'The kind of player you go after. Recruits who fit it are drawn to you, your board leans toward them, and every offseason your strength staff trains it.', {
      none: ['🎲 Best available', 'No type: take the best player on the board.', {}],
      speed: ['💨 Speed kills', 'Fast, twitchy athletes at every position.', { at: { SPD: 1, AGI: 0.7, ELU: 0.4, PUR: 0.4, REL: 0.3 } }],
      size: ['🦍 Big and physical', 'Size and strength in the trenches and everywhere else.', { at: { STR: 1, BSH: 0.6, RBK: 0.6, BTK: 0.6, BLK: 0.5, TKL: 0.4 } }],
      smart: ['🧠 Smart and tough', 'High football IQ, sound technique and good decisions.', { at: { IQ: 1, DEC: 0.8, TEC: 0.7, POC: 0.5, VIS: 0.4 } }],
      upside: ['📈 Upside', 'Raw players with high ceilings: lower floors now, more growth later.', { upside: 1 }],
      char: ['🤝 Character first', 'Professional, even-tempered kids who stay and buy in.', { char: 1 }] }],
    lead: ['🗣️ Leadership style', 'How you handle your players.', {
      none: ['➖ No particular style', 'No effect.', {}],
      disc: ['🎖️ Disciplinarian', 'Players grow more professional every offseason (so they develop faster). Hotheads chafe and are less interested.', {}],
      pc: ["🤝 Players' coach", 'Morale stays high and every recruit is a little warmer. Less edge in development.', {}],
      fiery: ['🔥 Fiery', 'Morale bounces back after losses and ambitious recruits love the edge. Volatile players get fired up too.', {}],
      teach: ['🧑‍🏫 Teacher', 'Young players develop faster every offseason.', {}] }],
  };
  const PHIL_DEF = { mind: 'steady', off: 'take', def: 'mix', roster: 'none', lead: 'none' };
  function phil() { S.phil = Object.assign({}, PHIL_DEF, S.phil || {}); return S.phil; }
  const philHC = () => !isCareer(); // the head coach owns the personality, recruiting identity and leadership style
  const philOn = (ax) => ax === 'off' ? careerSchemeOk('off') : ax === 'def' ? careerSchemeOk('def') : philHC();
  const philOpt = (ax) => { const k = phil()[ax], L = PHIL[ax][2]; return L[k] || L[PHIL_DEF[ax]]; };
  function philPlan() { // the game plan your philosophy produces (the engine reads it for your team in every game)
    if (!S) return null; const F = phil(), P = {};
    if (philOn('mind')) Object.assign(P, PHIL.mind[2][F.mind] ? PHIL.mind[2][F.mind][2] : {});
    if (!philOn('off')) { delete P.shots; delete P.early; delete P.tempo; } // an OC calls his own plays; a DC can't change them
    if (!philOn('def')) delete P.blitz;
    if (philOn('off')) { const o = (PHIL.off[2][F.off] || [, , {}])[2]; for (const [k, v] of Object.entries(o)) P[k] = (k === 'shots' && P.shots) ? +(P.shots * v).toFixed(2) : v; }
    if (philOn('def')) { const d = (PHIL.def[2][F.def] || [, , {}])[2]; Object.assign(P, d); }
    return Object.keys(P).length ? P : null;
  }
  function philScore(p) { // how well a player matches your recruiting identity, about -1.5 (opposite) to +2 (exactly it)
    if (!philHC()) return 0; const o = philOpt('roster')[2]; genExtra(p);
    if (o.at) { const W = POS_ATTR[p.pos]; if (!W || !p.at) return 0; const ks = Object.keys(W).filter((k) => o.at[k]); if (!ks.length) return 0;
      const avg = Object.keys(W).reduce((t, k) => t + p.at[k], 0) / Object.keys(W).length, wt = ks.reduce((t, k) => t + o.at[k], 0);
      return clamp(ks.reduce((t, k) => t + o.at[k] * (p.at[k] - avg), 0) / wt / 2, -1.5, 2); }
    if (o.upside) return clamp(((p.pa ?? p.ovr) - p.ovr - ({ 1: 14, 2: 10, 3: 6, 4: 2 })[p.cls || 1]) / 5, -1.5, 2);
    if (o.char && p.per) return clamp((p.per.pro + p.per.tmp - 22) / 6, -1.5, 2);
    return 0;
  }
  function philLeadInt(p) { // leadership style: who wants to play for you
    const L = phil().lead, q = p.per || {}; if (!philHC()) return 0;
    if (L === 'pc') return 3; if (L === 'disc') return (q.pro >= 14 ? 3 : 0) - (q.tmp <= 7 ? 4 : 0); if (L === 'fiery') return q.amb >= 14 ? 4 : q.tmp >= 16 ? -2 : 0; if (L === 'teach') return p.cls <= 1 && (p.pa ?? 0) - p.ovr >= 14 ? 2 : 0; return 0;
  }
  function philInterest(board) { // re-runnable: swaps the old identity bonus for the new one
    for (const p of board || []) { if (p.st && p.st !== 'open') continue; const b = Math.round(clamp(3 * philScore(p), -4, 6) + philLeadInt(p)); p.mi = Math.round(clamp(p.mi - (p.phB || 0) + b, 0, 85)); p.phB = b; }
  }
  function philTilt(recs) { // your board leans toward your identity: about half the non-real recruits are your type
    if (!philHC()) return; const o = philOpt('roster')[2]; if (!o.at && !o.upside && !o.char) return;
    for (const p of recs) { if (p.real || R() > 0.5) continue; genExtra(p);
      if (o.at) { const ks = Object.keys(POS_ATTR[p.pos] || {}).filter((k) => o.at[k]); if (!ks.length) continue; for (const k of ks) p.at[k] = clamp(p.at[k] + (o.at[k] >= 0.6 ? 2 : 1), 1, 20); const o0 = p.ovr; fitAttrs(p, o0); }
      else if (o.upside) { p.pa = clamp(p.pa + 4, p.ovr, 99); p.ovr = clamp(p.ovr - 1, 40, 99); if (p.at) fitAttrs(p, p.ovr); }
      else if (o.char && p.per) { p.per.pro = clamp(p.per.pro + 3, 1, 20); p.per.tmp = clamp(p.per.tmp + 2, 1, 20); }
    }
  }
  const philDev = (p) => { if (!philHC()) return 0; const L = phil().lead; return L === 'teach' ? (p.cls <= 2 ? 0.8 : 0.3) : L === 'pc' ? -0.2 : 0; };
  function philTrain() { // offseason: the strength staff trains your identity, and a disciplinarian builds pros
    if (!philHC()) return; const o = philOpt('roster')[2], L = phil().lead; let n = 0;
    for (const p of S.roster) { genExtra(p);
      if (o.at && p.at && R() < 0.5) { const ks = Object.keys(POS_ATTR[p.pos] || {}).filter((k) => o.at[k] && p.at[k] < 20); if (ks.length) { const k = ks[Math.floor(R() * ks.length)]; p.at[k]++; const o0 = p.ovr; fitAttrs(p, o0); n++; } }
      if (L === 'disc' && p.per && p.per.pro < 20 && R() < 0.6) p.per.pro++;
    }
    if (n) S.news.unshift(`🏋️ Offseason program: ${n} players trained toward your ${philOpt('roster')[0].replace(/^\S+ /, '').toLowerCase()} identity.`);
  }
  function philWeek(mg, res) { // leadership style, week to week
    if (!philHC() || !S.roster) return; const L = phil().lead;
    for (const q of S.roster) { const t = q.per ? q.per.tmp : 11;
      if (L === 'pc') q.m = clamp((q.m ?? 70) + 1, 5, 100);
      else if (L === 'disc' && t <= 7) q.m = clamp((q.m ?? 70) - 1, 5, 100);
      else if (L === 'fiery' && res === 'L') q.m = clamp((q.m ?? 70) + (t <= 7 ? 3 : 2), 5, 100);
    }
  }
  function philTag(p, short) { const f = philScore(p); if (!philHC() || phil().roster === 'none' || Math.abs(f) < 0.6) return '';
    const w = f >= 1.2 ? '🧬 your type' : f >= 0.6 ? '🧬 fits your identity' : f <= -1 ? '🧬 not your type' : '🧬 off your type';
    return short ? ' · ' + w : `Identity: ${w} (${philOpt('roster')[0].replace(/^\S+ /, '')}). `; }
  function philSet(ax, k) {
    if (!PHIL[ax] || !PHIL[ax][2][k] || !philOn(ax)) return; const F = phil(); if (F[ax] === k) return; F[ax] = k;
    if (ax === 'roster' || ax === 'lead') { if (S.rec) philInterest(S.rec.board); }
    if (ax === 'lead' && S.phase !== 'offseason') for (const q of S.roster) q.m = clamp((q.m ?? 70) - 2, 5, 100); // a new style takes getting used to
    S.news.unshift(`🧠 ${PHIL[ax][0].replace(/^\S+ /, '')}: ${PHIL[ax][2][k][0]}.`); save();
  }
  function philSummary() { // the plain-English version of what your choices do on game day
    const P = philPlan() || {}, L = [];
    L.push(P.fourth === 'aggr' ? 'goes for it on 4th and short most of the field' : P.fourth === 'safe' ? 'punts or kicks unless it\'s 4th and inches or the game is on the line' : 'goes for it on 4th and 1–2 past midfield');
    L.push(P.two === 'aggr' ? 'goes for two early and often' : P.two === 'kick' ? 'kicks the extra point' : 'goes for two by the chart late');
    L.push(P.tempo === 'fast' ? 'hurry-up tempo' : P.tempo === 'slow' ? 'milks the clock' : 'normal tempo');
    if (P.lean) L.push(P.lean === 'run' ? 'leans on the run' : 'leans on the pass');
    if (P.shots && P.shots >= 1.2) L.push('takes more deep shots'); else if (P.shots && P.shots <= 0.8) L.push('rarely throws deep');
    if (P.pa) L.push('lots of play action'); if (P.quick) L.push('quick game and screens');
    L.push(P.blitz === 'high' ? 'blitzes a lot' : P.blitz === 'low' ? 'rarely blitzes' : 'blitzes by down and distance');
    if (P.shell) L.push('plays two-deep'); if (P.focus === 'run') L.push('loads the box against the run');
    return L.join(' · ');
  }
  function philCard() {
    const F = phil(), row = (ax) => { const [t, d, L] = PHIL[ax], on = philOn(ax), cur = L[F[ax]] || L[PHIL_DEF[ax]];
      return `<div style="margin:8px 0 4px"><b>${t}</b>${on ? '' : ' <span class="hint">(the head coach\'s call)</span>'}<div class="hint">${esc(d)}</div><div class="schemes" style="margin-top:4px">${Object.entries(L).map(([k, o]) => `<button data-phil="${ax}:${k}" class="${k === F[ax] ? 'on' : ''}" ${on ? '' : 'disabled'} title="${esc(o[1])}">${esc(o[0])}</button>`).join('')}</div><div class="hint" style="margin-top:3px">${esc(cur[1])}</div></div>`; };
    return `<details class="sec gm" style="margin-bottom:8px" ${S.philOpen ? 'open' : ''} data-philsec="1"><summary>🧠 Coaching philosophy · ${esc([philOpt('mind'), philOpt('off'), philOpt('def')].map((o) => o[0].replace(/^\S+ /, '')).join(' · '))}</summary>
      <p class="hint">Your personality and philosophy decide the plays your team calls in every game you sim or play (when you call the plays yourself, the 🤖 and ⏩ buttons and your game plan use it too), who wants to play for you and what your players become.</p>
      ${['mind', 'off', 'def', 'roster', 'lead'].map(row).join('')}
      <p class="hint" style="margin-top:6px"><b>On game day your team:</b> ${esc(philSummary())}.</p></details>`;
  }
  // ---- inbox ----""")

# ---------- UI and season hooks ----------
rep("return `<p class=\"hint\">Pick systems that suit your players.", "return philCard() + `<p class=\"hint\">Pick systems that suit your players.")
rep("    box.querySelectorAll('[data-sch]')",
    "    box.querySelectorAll('[data-phil]').forEach((b) => b.onclick = () => { const [ax, k] = b.dataset.phil.split(':'); S.philOpen = 1; philSet(ax, k); render(); });\n"
    "    box.querySelectorAll('[data-philsec]').forEach((d) => d.ontoggle = () => { S.philOpen = d.open ? 1 : 0; });\n"
    "    box.querySelectorAll('[data-sch]')")
rep("pipeInterest(board); profInterest(board);", "pipeInterest(board); profInterest(board); philInterest(board);")
rep("    pipeBoard(recruits); spreadHS(recruits);", "    philTilt(recruits); pipeBoard(recruits); spreadHS(recruits);")
rep("+ profDev() +", "+ profDev() + philDev(p) +")
rep("    // the rest of the country: regress toward", "    philTrain();\n    // the rest of the country: regress toward")
rep("profWeek(mg, res);", "profWeek(mg, res); philWeek(mg, res);")
rep("Wants: ${esc(p.pref)}. Scheme fit:", "Wants: ${esc(p.pref)}. ${esc(philTag(p))}Scheme fit:")
rep("· ${fitWord(recFit(p))} for you ", "· ${fitWord(recFit(p))} for you${esc(philTag(p, 1))} ")

# ---------- résumés: no-bowl seasons aren't postseason trips; cleaner layout ----------
rep("  function resumeData() {", r"""  const isBowlYr = (h) => !!h.result && !/^no bowl/i.test(h.result) && !/playoff|CFP|national champ/i.test(h.result) && /bowl|classic/i.test(h.result);
  const isPlayoffYr = (h) => !!h.result && /playoff|CFP|national champ/i.test(h.result);
  function resTxt(h) { // what's worth listing about a season (nothing for a no-bowl year)
    const L = []; if (h.conf) L.push(`${confOf(h.team)} champions`);
    if (h.result && !/^no bowl/i.test(h.result)) L.push(h.result.replace(/^🏆\s*/, '🏆 '));
    return L.join(' · ');
  }
  function resumeData() {""")
rep("post = H.filter((h) => /bowl|playoff|CFP|semifinal|quarterfinal|first round|classic/i.test(h.result || ''));\n    return { C, H, jobs, w, l, hcN: hc.length, nfl, allAm, allConf, awards, titles, post,",
    "post = H.filter((h) => isBowlYr(h) || isPlayoffYr(h)), bowls = H.filter(isBowlYr), bw = bowls.filter((h) => /won/i.test(h.result)).length, po = H.filter(isPlayoffYr), confT = H.filter((h) => h.conf);\n    return { C, H, jobs, w, l, hcN: hc.length, nfl, allAm, allConf, awards, titles, post, bowls, bw, bl: bowls.length - bw, po, confT,")
rep("D.post.length ? `${D.post.length} postseason trip${D.post.length > 1 ? 's' : ''}` : '',",
    "D.confT.length ? `${D.confT.length} conference title${D.confT.length > 1 ? 's' : ''}` : '', D.po.length ? `${D.po.length} playoff trip${D.po.length > 1 ? 's' : ''}` : '', D.bowls.length ? `${D.bowls.length} bowl game${D.bowls.length > 1 ? 's' : ''} (${D.bw}-${D.bl})` : '',")
rep("<div class=\"cv-sub\">${j.now ? e(j.now) : `${j.w}-${j.l}`}${j.res.filter((h) => h.result).map((h) => ` · ${h.year}: ${e(h.result)}`).join('')}</div></div>`",
    "<div class=\"cv-sub\">${j.now ? e(j.now) : `${j.w}-${j.l} overall`}</div>${j.res.length > 1 || (j.res[0] && resTxt(j.res[0])) ? `<div class=\"cv-seasons\">${j.res.slice().sort((a, b) => a.year - b.year).map((h) => `<div><span class=\"cv-y\">${h.year}</span><span class=\"cv-r\">${h.w}-${h.l}</span><span>${e(resTxt(h))}</span></div>`).join('')}</div>` : ''}</div>`")
rep("const hl = [...D.titles.map((h) => `${/^\\p{Extended_Pictographic}/u.test(h.result) ? '' : '🏆 '}${e(h.result)} (${h.year}, ${e(h.team)})`),",
    "const hl = [...D.titles.map((h) => `${/^\\p{Extended_Pictographic}/u.test(h.result) ? '' : '🏆 '}${e(h.result)} (${h.year}, ${e(h.team)})`), ...D.confT.filter((h) => !D.titles.includes(h)).map((h) => `${e(confOf(h.team))} champions (${h.year}, ${e(h.team)})`), ...D.po.filter((h) => !D.titles.includes(h)).map((h) => `${e(h.result)} (${h.year}, ${e(h.team)})`),")
rep(".cv-job{padding:5px 0;border-bottom:1px dotted #bbb}",
    ".cv-job{padding:7px 0;border-bottom:1px dotted #bbb}.cv-seasons{margin-top:3px;font:13px/1.5 Arial,sans-serif;color:#333}.cv-seasons>div{display:grid;grid-template-columns:44px 52px 1fr;gap:6px}.cv-y{color:#666}.cv-r{font-variant-numeric:tabular-nums}")
# in-game résumé list: same cleanup
rep("<span class=\"o\">${h.w}-${h.l}${h.result ? ' · ' + esc(h.result) : ''}</span>", "<span class=\"o\">${h.w}-${h.l}${resTxt(h) ? ' · ' + esc(resTxt(h)) : ''}</span>")
rep("cfp = H.filter((h) => /playoff|CFP|semifinal|quarterfinal|first round|national championship/i.test(h.result || ''));",
    "cfp = H.filter((h) => isPlayoffYr(h) && !/champion/i.test(h.result)), confT = H.filter((h) => h.conf), bowls = H.filter(isBowlYr), bw = bowls.filter((h) => /won/i.test(h.result)).length;")
rep("hc.length ? `${w}-${l} as a head coach` : '', nfl.length ?",
    "hc.length ? `${w}-${l} as a head coach` : '', titles.length ? `${titles.length} national title${titles.length > 1 ? 's' : ''}` : '', confT.length ? `${confT.length} conference title${confT.length > 1 ? 's' : ''}` : '', cfp.length ? `${cfp.length} playoff trip${cfp.length > 1 ? 's' : ''}` : '', bowls.length ? `${bowls.length} bowl game${bowls.length > 1 ? 's' : ''} (${bw}-${bowls.length - bw})` : '', nfl.length ?")
rep("${titles.length || cfp.length || R2.notes.length ? `<div class=\"hint\" style=\"margin-top:6px\">Highlights</div><ul class=\"news\">${li([...titles.map((h) => `🏆 ${h.year} ${esc(h.team)}: ${esc(h.result)}`),",
    "${titles.length || cfp.length || confT.length || R2.notes.length ? `<div class=\"hint\" style=\"margin-top:6px\">Highlights</div><ul class=\"news\">${li([...titles.map((h) => `🏆 ${h.year} ${esc(h.team)}: ${esc(h.result.replace(/^🏆\\s*/, ''))}`), ...confT.map((h) => `🥇 ${h.year} ${esc(h.team)}: ${esc(confOf(h.team))} champions`), ...cfp.map((h) => `🎟️ ${h.year} ${esc(h.team)}: ${esc(h.result)}`),")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
