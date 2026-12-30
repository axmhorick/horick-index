# Pre-snap read pop-up rebuilt around visible clues (Dec 30, 2026). Runs on a page that already has LEARN and CLEAN. Safe to run again.
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
if '/*READS2*/' in s: print('reads already in',f); sys.exit()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---- picture: a close "read" camera and rings on the players that matter
R("      else if (m === 'qb' && S.qb >= 0) {","      else if (m === 'read') { setCam([S.los - (por ? 17 : 15), por ? 19 : 15, 26.67], [S.los + (por ? 5.5 : 7), 0, 26.67]); cam.focal = por ? W * 1.12 : Math.min(W * 0.8, H * 1.5); }\n      else if (m === 'qb' && S.qb >= 0) {")
R("if (!V.shell || V.hide || S.isRun || t < T0) return;","if (!V.shell || V.hide || (S.isRun && V.mode !== 'read') || t < T0) return;")
R("      const tag = V.labels >= 2 ?","""      const mk = V.marks && V.marks.find((q) => q.i === i); // the clue rings
      if (mk) { ctx.strokeStyle = mk.c; ctx.lineWidth = Math.max(2.5, r * 0.34); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 2.1, r * 0.85, 0, 0, Math.PI * 2); ctx.stroke(); if (mk.t) { ctx.font = '700 13px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; const w = ctx.measureText(mk.t).width + 12, by = hcy - hr - 6; ctx.fillStyle = mk.c; ctx.beginPath(); ctx.rect(hcx - w / 2, by - 19, w, 19); ctx.fill(); ctx.fillStyle = '#0b1220'; ctx.fillText(mk.t, hcx, by - 2); } }
      const tag = V.labels >= 2 ?""")
# ---- the pop-up
a=s.index("  function readModal(kind, g, me, info, done) {"); b=s.index("  // the effect of a read on the next snap, through the engine's per-snap hook",a)
s=s[:a]+r'''  /*READS2*/
  const CL = { deep: '#62b6ff', move: '#ffcf4a', hot: '#ff7a88', calm: '#8fa0c4' };
  const dep = (S, i) => { const p = at(S.P[i].kf, 0); return [p[0] - S.los, p[1] - 26.67]; };
  function walkUp(S, bluff) { // a rusher (or, on a bluff, a linebacker who will drop) steps up to the line before the snap
    const L = S.P.map((p, i) => i).filter((i) => S.P[i].side === 'd' && !/^DL/.test(S.P[i].id) && !/^CB/.test(S.P[i].id) && Math.abs(dep(S, i)[1]) < 14 && dep(S, i)[0] < 9);
    const from = bluff ? L.filter((i) => /^LB/.test(S.P[i].id)) : L.filter((i) => S.rush.has(i)); const go = (from.length ? from : bluff ? [] : L.slice(0, 1)).slice(0, bluff ? 1 : 2); let gap = 0;
    go.forEach((i) => { const p = S.P[i], x = S.los + 1.7, y = clamp(at(p.kf, 0)[1], 26.67 - 8.5, 26.67 + 8.5) + (gap++ ? 0.8 : 0); p.kf = p.kf.map((k) => (k[0] <= T0 + 1e-6 ? [k[0], x, y] : k)); }); return go;
  }
  function readModal(kind, g, me, info, done) {
    const M = modal(kind === 'O' ? 'Read the defense' : 'Read the offense', { cam: 'read' });
    M.locked = true; M.el.classList.add('l3-simple'); M.V.labels = 0; M.V.shell = false; M.V.routes = false; M.toggles(); M.V.marks = info.marks;
    M.V.set(info.S); M.V.mode = 'read'; M.V.seek(-0.35); M.hud(hudFor(info.S));
    const clues = `<ul class="l3-clues">${info.clues.map((c) => `<li><i style="background:${c.c}"></i><span><b>${esc(c.t)}</b> ${esc(c.m)}</span></li>`).join('')}</ul>`;
    const q = M.q(`<p class="l3-ask">${esc(info.q)}</p>${clues}<div class="l3-opts l3-big3">${info.opts.map(([k, l]) => `<button class="btn" data-ans="${k}"><b>${esc(l)}</b><small>${esc(info.sub[k])}</small></button>`).join('')}</div><div class="l3-out"><button type="button" data-ans="">Skip this one</button><button type="button" data-stop="1">Stop asking</button></div>`);
    M.info(''); M.foot('');
    M.el.querySelector('.l3-x').onclick = () => { close(); done(null); };
    q.querySelector('[data-stop]').onclick = () => { q.innerHTML = '<p class="l3-ask">Okay, no more questions</p><p>Turn them back on any time in the Coach tab.</p><div class="l3-opts"><button class="btn primary" data-go="1">Snap it</button></div>'; LS.set('nniReads', 0); const b = $('lrnBar'); if (b) { b.remove(); readBar(); } q.querySelector('[data-go]').onclick = () => { close(); done(null); }; };
    q.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => {
      const a = b.dataset.ans; if (!a) { close(); done(null); return; }
      const ok = info.score(a), res = { kind, ok, ans: a, ansL: info.L[a], truth: info.truth, truthL: info.L[info.truth], why: info.why, q: g.qtr, side: me };
      const fx = kind === 'O' ? (ok === 1 ? 'Your QB knows where to go: better odds on this play.' : ok ? 'Close enough for a small boost on this play.' : 'Your QB expected something else: higher risk of an interception.') : (ok === 1 ? 'Your defense is ready for it: fewer yards on this play.' : ok ? 'You had pass, just not which kind: a small boost.' : 'Your defense is leaning the wrong way: higher risk of a big play.');
      q.innerHTML = `<div class="l3-read ${ok === 1 ? 'ok' : ok ? 'half' : 'bad'}"><p class="l3-ask">${ok === 1 ? 'Right' : ok ? 'Close' : 'Not this time'}: ${esc(info.said[info.truth])}</p><p>${esc(info.why)}</p></div><p>${esc(fx)}</p>${info.after && ok === 1 ? info.after(a, ok) : ''}<div class="l3-opts"><button class="btn primary" data-go="1">Snap it</button></div>`;
      M.V.shell = true; M.V.marks = kind === 'O' ? info.marks.map((m) => ({ i: m.i, c: m.c })) : null; M.V.play(-0.35); M.V.freeze = 0.55 * DUR; M.V.onFreeze = () => {};
      const go = q.querySelector('[data-go]'); if (go) go.focus({ preventScroll: true });
      q.querySelectorAll('[data-go],[data-aud]').forEach((x) => { x.onclick = () => { close(); done(res, x.dataset.aud || null); }; });
    }; });
  }
  function offenseRead(g, me, playKey, defKey, look, adv) {
    // what the defense SHOWS before the snap (it may be disguised). Most blitzes and most disguises leave a clue you can see.
    let dc, shown, disg, lineTell = null;
    if (adv) { dc = Object.assign({}, adv.dc); const lk = A.look(g, adv.dc); shown = lk.shown; disg = lk.disguised; lineTell = !!lk.tell; }
    else { const b = BDEF[defKey] || BDEF.base; dc = { pkg: b[0], front: b[1], cov: b[2], pres: b[3] }; shown = BDEF[(look && look.shown) || defKey][2]; disg = look && look.disguised; }
    const truth = shellOfDc(dc), hot = truth === 'press', moves = disg && HI[shown] !== HI[dc.cov], tell = moves && Math.random() < 0.85;
    const creep = hot ? lineTell || Math.random() < (adv ? 0.65 : 0.85) : lineTell != null ? lineTell : Math.random() < 0.02;
    const oc = adv ? adv.oc : { pers: BOFF[playKey][0], form: BOFF[playKey][1], concept: BOFF[playKey][2] };
    const e = Object.assign(fakeE(oc, dc, { ball0: g.ball, togo: g.togo, down: g.down, res: 'inc', yards: 0 }), { side: g.poss });
    const S = sceneFrom(g, e, { shown, tell }); if (!S) return null;
    const up = creep ? walkUp(S, !hot) : [], saf = ['S', 'S2'].map((id) => S.P.findIndex((p) => p.side === 'd' && p.id === id)).filter((i) => i >= 0);
    const D2 = saf.filter((i) => dep(S, i)[0] >= 8.5 && !up.includes(i)), n = D2.length, marks = [], clues = [], yd = (i) => Math.round(dep(S, i)[0]);
    const cheat = tell && n ? D2.slice().sort((a, b) => dep(S, a)[0] - dep(S, b)[0])[0] : -1, cheats = cheat >= 0 && (n === 2 ? dep(S, D2.find((i) => i !== cheat))[0] - dep(S, cheat)[0] > 1 : true);
    D2.forEach((i) => marks.push({ i, c: cheats && i === cheat ? CL.move : CL.deep, t: yd(i) + ' yds' })); up.forEach((i) => marks.push({ i, c: CL.hot, t: 'At the line' }));
    clues.push({ c: n ? CL.deep : CL.hot, t: n === 2 ? 'Two safeties deep.' : n === 1 ? 'One safety deep.' : 'No safety deep.', m: n === 2 ? 'If nothing changes, both stay back.' : n === 1 ? 'If nothing changes, he plays the middle alone.' : 'That usually means a blitz.' });
    if (cheats) clues.push({ c: CL.move, t: n === 2 ? 'One is sneaking up.' : 'He is leaning to one side.', m: n === 2 ? 'He may drop down and leave one deep.' : 'A second safety may drop back with him.' });
    clues.push(up.length ? { c: CL.hot, t: up.length > 1 ? 'Two extra men are at the line.' : 'An extra man is at the line.', m: 'Usually a blitz, sometimes a bluff.' } : { c: CL.calm, t: 'Linebackers are at normal depth.', m: 'No sign of a blitz.' });
    const flat = up.length === 0, safe = `${n === 2 ? 'two' : n === 1 ? 'one' : 'no'} deep`;
    return { S, marks, clues, q: 'What will this defense do at the snap?',
      opts: [['hold2', 'Two deep'], ['hold1', 'One deep'], ['press', 'Blitz']], L: SHL, truth,
      sub: { hold2: 'Runs and the middle are open', hold1: 'Outside throws and deep shots are open', press: 'Quick throws beat it' }, said: { hold2: 'two safeties stayed deep', hold1: 'one safety stayed deep', press: 'they blitzed' },
      score: (a) => (a === truth ? 1 : (a !== 'press' && truth !== 'press' && moves && HI[shown] === (a === 'hold2' ? 2 : 1)) ? 0.5 : 0),
      why: hot ? (flat ? 'They hid it well: nobody stepped up early. Some snaps you just get fooled.' : 'The extra man at the line was the giveaway.') : moves ? (cheats ? `They showed ${safe}, then moved. The safety in yellow gave it away.` : `They showed ${safe}, then moved at the snap with no warning. That one is hard to see.`) : up.length ? (up.some((i) => S.rush.has(i)) ? 'He did rush, but a lineman dropped off, so only four came. That is not a true blitz.' : 'The man at the line was bluffing and dropped back.') : 'They played exactly what they showed.',
      after: adv ? null : (a) => { const best = bestVs(g, READDEF[a], playKey); return best ? `<p>Your staff likes <b>${esc(E.OFF_PLAYS[best].label)}</b> better against this.</p><div class="l3-opts"><button class="btn" data-aud="${best}">Switch to ${esc(E.OFF_PLAYS[best].label)}</button></div>` : ''; } };
  }
  function defenseRead(g, me, defKey, playKey, look, adv) {
    let oc, truth;
    if (adv) { oc = adv.oc; truth = famOfConcept(oc.concept); }
    else { const k = (look && look.key) || 'gun', f = pick(LOOKFORM[k]); oc = { pers: f[0], form: f[1], concept: 'slant' }; truth = famOfKey(playKey); }
    const b = adv ? null : BDEF[defKey] || BDEF.base, dc = adv ? adv.dc : { pkg: b[0], front: b[1], cov: b[2], pres: b[3] };
    const e = Object.assign(fakeE(oc, dc, { ball0: g.ball, togo: g.togo, down: g.down, res: 'inc', yards: 0 }), { side: g.poss });
    const S = sceneFrom(g, e); if (!S) return null;
    if (!adv) { S.P.forEach((p) => { if (p.side === 'o') p.kf = p.kf.filter((k) => k[0] <= T0).concat([[S.tEnd, p.kf[0][1], p.kf[0][2]]]); }); S.ball = [[0, S.ball[0][1], S.ball[0][2]], [S.tEnd, S.ball[0][1], S.ball[0][2]]]; S.air = []; }
    const rb = +String(oc.pers)[0] || 0, te = +String(oc.pers)[1] || 0, wr = Math.max(0, 5 - rb - te), big = rb + te, W1 = ['No', 'One', 'Two', 'Three', 'Four', 'Five'], marks = [], clues = [];
    const under = S.qb >= 0 && -dep(S, S.qb)[0] < 2.6; if (S.qb >= 0) marks.push({ i: S.qb, c: CL.move, t: under ? 'Under center' : 'Shotgun' });
    S.P.forEach((p, i) => { if (p.side === 'o' && i !== S.qb && Math.abs(dep(S, i)[1]) < 4.5 && dep(S, i)[0] < -2.6) marks.push({ i, c: CL.deep, t: 'Back' }); });
    clues.push({ c: CL.deep, t: `${W1[wr]} receiver${wr === 1 ? '' : 's'}, ${W1[big].toLowerCase()} back${big === 1 ? '' : 's'} and tight ends.`, m: big >= 3 ? 'Big people usually means run.' : big <= 1 ? 'Lots of receivers usually means pass.' : 'Balanced: could be either.' });
    clues.push({ c: CL.move, t: under ? 'The QB is under center.' : 'The QB is in the shotgun.', m: under ? 'Leans run or a fake.' : 'Leans pass, though spread teams run from it too.' });
    let pct = null; try { const T = scoutAt(g[g.poss].name, bucketOf(g)); if (T && T.run != null) pct = Math.round(T.run * 20) * 5; } catch (er) { pct = null; }
    const dd = `${['', '1st', '2nd', '3rd', '4th'][g.down]} & ${g.togo >= 100 - g.ball ? 'goal' : g.togo}`; clues.push({ c: CL.calm, t: `${dd}.`, m: pct != null ? `${g[g.poss].name} runs about ${pct}% of the time in spots like this.` : g.down === 3 && g.togo >= 7 ? 'Most teams throw.' : g.togo <= 2 ? 'Most teams run.' : 'Could go either way.' });
    return { S, marks, clues, q: 'What is the offense about to do?',
      opts: [['run', 'Run'], ['quick', 'Quick pass'], ['drop', 'Longer pass']], L: FAML, truth,
      sub: { run: 'Handoff or QB keeper', quick: 'Out of his hand in two seconds, or a screen', drop: 'QB drops back or fakes a run first' }, said: { run: 'it’s a run', quick: 'it’s a quick pass', drop: 'it’s a longer pass' },
      score: (a) => (a === truth ? 1 : a !== 'run' && truth !== 'run' ? 0.5 : 0),
      why: truth === 'run' ? (big >= 3 || under ? 'The bigger group and the QB’s spot pointed that way.' : 'They ran it from a passing look. The down and their habits are the best hint there.') : truth === 'quick' ? 'The ball comes out fast, so tight coverage matters more than the rush.' : big >= 3 ? 'They used a running look to throw. That is how play action works.' : 'The QB holds it longer, so your rush has time to get there.' };
  }
'''+s[b:]
R("me: ['🧠 Reads: you', 'You read the other side before most snaps. Right reads help, wrong ones can bust.']","me: ['Reads: you', 'You get a quick question before most snaps. A right answer helps the play, a wrong one hurts it.']")
s=s.replace("🧠 Reads above the play calls","Reads in the Coach tab")
# the switch lives in the Coach tab, so every mode can reach it
R("body.cl-game #lrnBar .hint,","")
R("body.cl-game #callCard:not(.cl-adj) #lrnBar,","")
R("    if (v && v.parentNode !== mo)","    const lr = $('lrnBar'); if (lr && lr.parentNode !== co) co.insertBefore(lr, co.children[1]);\n    if (v && v.parentNode !== mo)")
i=s.index('/*/LEARNCSS*/') if '/*/LEARNCSS*/' in s else s.index('</style>',s.index('/*LEARNCSS*/'))
s=s[:i]+'''
.l3-simple .l3-ctl,.l3-simple .l3-cams,.l3-simple .l3-tog,.l3-simple .l3-info,.l3-simple .l3-foot{display:none}
.l3-simple .l3-q{background:none;border:0;padding:4px 2px 0;margin:4px 0 0;font-size:15px;line-height:1.4}
@media (max-width:620px){.l3-simple .l3-cv{aspect-ratio:4/3.1}}
.l3-simple .l3-cv{max-height:46vh}
.l3-ask{font-size:18px;font-weight:700;line-height:1.25;margin:4px 0 8px!important}
.l3-clues{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:7px}
.l3-clues li{display:grid;grid-template-columns:12px 1fr;gap:9px;font-size:14.5px;line-height:1.35;color:#c3cde6}
.l3-clues li i{width:12px;height:12px;border-radius:50%;margin-top:4px}.l3-clues li b{color:#fff}
.l3-big3{display:grid!important;grid-template-columns:repeat(3,1fr);gap:7px}
.l3-big3 .btn{flex:none;min-height:86px;padding:10px 8px;text-align:left;display:flex;flex-direction:column;gap:4px;justify-content:flex-start;margin:0}
.l3-big3 .btn b{font-size:16px;line-height:1.15}.l3-big3 .btn small{font-size:12.5px;line-height:1.3;color:#b8c4e2;font-weight:500;display:block;margin:0}
.l3-out{display:flex;justify-content:space-between;margin-top:6px}.l3-out button{border:0;background:none;color:#9fb0d6;font:600 14px/1.2 inherit;font-family:inherit;min-height:44px;padding:0 6px;cursor:pointer}
.l3-simple .l3-read{padding:8px 12px;font-size:15px}.l3-simple .l3-read p{margin:2px 0}
'''+s[i:]
open(f,'w',encoding='utf-8').write(s); print('reads ok',f)
