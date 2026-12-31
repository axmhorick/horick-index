<script>/*TEACH*/
// Why it worked (Dec 30): one plain line after every snap, the key defender circled in the replay, reads, protection,
// matchups and set-ups on the Coach tab, and a practice field for one idea at a time. No quizzes and no pop-ups.
const NNITEACH = (() => {
  const E = SimEngine, A = typeof SimAdv !== 'undefined' ? SimAdv : null, $ = (id) => document.getElementById(id);
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home'), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), NUM = ['no', 'one', 'two', 'three', 'four'];
  const at = (kf, t) => { if (t <= kf[0][0]) return [kf[0][1], kf[0][2]]; for (let i = 1; i < kf.length; i++) if (t <= kf[i][0]) { const a = kf[i - 1], b = kf[i], f = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 1; return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; } const l = kf[kf.length - 1]; return [l[1], l[2]]; };
  const POS = { CB1: 'corner', CB2: 'corner', NB: 'nickel', DB6: 'extra corner', S: 'safety', S2: 'safety', LB: 'linebacker', LB2: 'linebacker', EDGE: 'end', EDGE2: 'end', DT: 'tackle', DT2: 'tackle' };
  const OP = { WR1: 'outside receiver', WR2: 'outside receiver', SLOT: 'slot', TE: 'tight end', RB: 'back' };
  const last = (p) => { const w = String(p.n).split(' '); return /^(Jr\.?|Sr\.?|II|III|IV)$/.test(w[w.length - 1]) ? w[w.length - 2] : w[w.length - 1]; };
  function roleOf(B, d) { if (/^DL/.test(d.id)) { const i = B.dl.indexOf(d); return i <= 0 ? 'EDGE2' : i === B.dl.length - 1 ? 'EDGE' : i === 1 ? 'DT2' : 'DT'; } if (/^LB/.test(d.id)) return d.id === 'LB2' ? 'LB2' : 'LB'; return d.id; }
  function dname(g, side, B, d) { const k = roleOf(B, d), w = POS[k] || 'defender', p = g && g[side] && g[side].roster && (k !== 'LB' || d.id === 'LB' || d.id === 'LB0') && g[side].roster[k]; return { pos: w, t: p && p.n && !/walk-?on/i.test(p.n) ? `the ${w}, ${last(p)},` : `the ${w}` }; }
  const oname = (g, side, role) => { const p = g && g[side] && g[side].roster && g[side].roster[role]; return p && p.n ? last(p) : 'the ' + OP[role]; };
  const near = (L, x, y, t) => L.map((d) => { const q = at(d.kf, t); return [Math.hypot(q[0] - x, q[1] - y), d]; }).sort((a, b) => a[0] - b[0]).map((q) => q[1])[0];
  // {D} = the key defender. [who to look at, what it means when it is open, what it means when it is covered]
  const ZL = {
    slant: ['U', '{D} widened with the flat, so the slant hit the space behind him', '{D} sat inside, right in the slant window'], flat: ['U', '{D} dropped under the deeper route and left the flat open', '{D} stayed in the flat and never backed up'],
    stick: ['U', '{D} drifted outside, so the stick route sat down inside him', '{D} closed on the stick route'], hitch: ['C', '{D} bailed deep, so the hitch was open in front of him', '{D} squatted on the hitch'],
    curl: ['U', '{D} ran out to the flat, so the curl opened behind him', '{D} dropped right under the curl'], drag: ['U', '{D} dropped deep and the shallow cross ran free underneath', '{D} stayed low and took the shallow cross'],
    dig: ['H', '{D} ran with the vertical route, so the dig opened in front of him', '{D} sat down in front of the dig'], cross: ['U', '{D} never saw the crosser come in behind him', '{D} sank under the deep cross'],
    sail: ['U', '{D} stayed down on the flat, so the sail route opened over his head', '{D} got depth and stayed under the sail route'], corner: ['U', '{D} sat on the short route, so the corner route opened behind him', '{D} stayed deep over the corner route'],
    seam: ['H', '{D} had two vertical routes to cover, and the seam was the one he left', '{D} stayed on top of the seam'], post: ['H', '{D} stepped up on the shorter route, so the post ran in behind him', '{D} stayed deep and capped the post'],
    wheel: ['U', '{D} looked inside and let the wheel go by him up the sideline', '{D} ran with the wheel'], go: ['H', '{D} was late getting over the top of the go route', '{D} stayed over the top of the go route'],
    swing: ['U', '{D} dropped deep, which left the checkdown open', '{D} rallied down to the checkdown'], bubble: ['U', '{D} was caught inside, so the bubble had room', '{D} beat the block and got to the bubble'] };
  const deepCov = { corner: 1, wheel: 1 };
  const ML = { drag: ['{D} got caught in traffic on the crossing routes', '{D} ran right across the field with him'], cross: ['{D} had to chase the crosser through traffic and lost him', '{D} ran stride for stride with the crosser'], go: ['{D} got beat over the top with no help behind him', '{D} stayed on top of the go route'],
    post: ['{D} had outside position and lost the post inside', '{D} stayed inside of the post'], corner: ['{D} was playing inside and the corner route broke away from him', '{D} stayed on top of the corner route'], swing: ['{D} was slow getting out to the back', '{D} had the back man to man'] };
  const kinds = (B, x, y, t) => { const non = B.X.filter((d) => !B.rushers.has(d)), dp = non.filter((d) => B.deepers.includes(d)), un = non.filter((d) => !B.deepers.includes(d)); return { U: near(un.length ? un : non, x, y, t), H: near(dp.length ? dp : non, x, y, t), C: near(non.filter((d) => /^CB/.test(d.id)), x, y, t), A: near(non, x, y, t) }; };
  const SIDE = { L: 'left', R: 'right' };

  function explain(g, e) {
    if (!e || !e.offKey || !e.side || /^ko_|^pat_|^two_|punt|field_goal/.test(e.offKey) || typeof SimReplay === 'undefined') return null;
    if (e._why !== undefined) return e._why;
    let out = null; try { const x = e.res === 'penalty' && e.pres ? Object.assign({}, e, { res: e.pres }) : e, B = (SimReplay.build0 || SimReplay.build)(x); if (B) out = x.adv && x.adv.why ? adv(g, x, B) : basic(g, x, B); } catch (err) { console.error(err); }
    Object.defineProperty(e, '_why', { value: out, enumerable: false, configurable: true, writable: true }); return out;
  }
  function adv(g, e, B) {
    const a = e.adv, W = a.why, ds = other(e.side), C = A.CON[a.oc.concept], txt = e.text || '', res = e.res === 'fumble' ? (/SACK/.test(txt) ? 'sack' : /Complete/.test(txt) ? 'comp' : 'run') : e.res, F = (t, d) => cap(t.replace('{D}', dname(g, ds, B, d).t).replace(/,\s*\./g, '.').replace(/, ([a-z]+) his/, ', $1 his'));
    const mk = (line, d, t, lab) => ({ line: line.replace(/,\./g, '.').replace(/\s+/g, ' ').trim(), p: d, t, lab: lab || cap(dname(g, ds, B, d).pos) });
    let pre = a.rpo ? (a.rpo.thr ? (a.rpo.right ? 'The box was loaded, so he pulled it and threw. ' : 'He threw into a light box; the handoff was the better read. ') : (a.rpo.right ? 'The box was light, so he handed it off. ' : 'He handed it into a loaded box; the throw was the better read. ')) : '';
    if (W.kind === 'run') return runWhy(g, e, B, W, C, F, mk, pre);
    const t = B.Tt, hot = W.press && W.hot;
    if (res === 'sack') {
      const D = B.tk, from = SIDE[W.src]; let l;
      if (a.dc.pres !== 'none') l = W.hot < 0 ? (W.prot === 'free' ? `They blitzed five blockers with everyone out in a route, and {D} came free.` : `The blitz came from the ${from} and the line slid ${W.prot === 'left' ? 'left' : 'right'}. Nobody was there for {D}.`) : W.hot > 0 ? `The protection was right for the blitz, but {D} still beat his man.` : `Pressure came from the ${from}, and {D} got home before anyone came open.`;
      else l = a.notes && /twist/.test(a.notes[0] || '') ? `The ${A.DGAME[a.dc.game].short} freed up {D} on a four-man rush.` : `Only four rushed, but {D} won his one-on-one.`;
      return mk(l.replace('{D}', dname(g, ds, B, D).t).replace(/Nobody was there for (.*),\./, 'Nobody was there for $1.'), D, Math.min(0.48, B.Tt + 0.06), 'Free rusher');
    }
    if (e.scr) { const q = at(B.qb.kf, t), rs = near([...B.rushers], q[0], q[1], t), k = kinds(B, q[0], q[1] + 9, t); return W.press ? mk(F('{D} flushed him out of the pocket, and there was grass in front of him.', rs), rs, t, 'Pressure') : mk(W.man ? `Nobody was open, and in man coverage the defenders had their backs to him. He ran.` : `Every route was covered, so he took off.`, k.U, t); }
    if (!W.reads) { // screens
      const s = B.target ? at(B.target.kf, t) : [0, 0], k = kinds(B, s[0], s[1], t), hotD = a.dc.pres === 'fire' || a.dc.pres === 'all', good = res === 'comp' && e.yards >= 4;
      const rs = near([...B.rushers], 0, -5, t); if (good && hotD) return mk('They blitzed, and the screen went right behind the rushers.', rs, t, 'Rushed past it'); if (good && W.seq) return mk(seqLine(W) + ' The rushers ran right past the screen.', rs, t, 'Rushed past it');
      return good ? mk(F('{D} was late getting off his block, so the screen had room.', k.U), k.U, t) : mk(F(W.man ? '{D} was locked on in man coverage and got to it right away.' : '{D} was sitting underneath in zone, right where the screen went.', k.U), k.U, t);
    }
    const T = W.reads[W.read - 1] || W.reads[0], tp = B.target ? at(B.target.kf, Math.min(0.8, t + 0.05)) : [0, 8], k = kinds(B, tp[0], tp[1], t); let md = null; for (const [d, r] of B.manMap) if (r === B.target) md = d;
    const Z = ZL[T.rt] || ZL.slant, open = W.end === 'open' || W.end === 'dump', D = W.man && md ? md : W.man ? k.A : Z[0] === 'U' && !open && deepCov[T.rt] ? k.H : k[Z[0]] || k.A;
    let l = W.man ? (ML[T.rt] || [`{D} was a step behind on the ${A.RTN[T.rt]}`, `{D} was all over the ${A.RTN[T.rt]}`])[open ? 0 : 1] : Z[open ? 1 : 2];
    if (W.end === 'dump') return mk(`Nobody was open downfield, so he took the checkdown${res === 'comp' ? '' : ' and missed it'}.`, D, t);
    if (W.end === 'away') return mk(F(l, D) + '. Nothing else was open, so he threw it away.', D, t);
    l = F(l, D);
    if (W.end === 'force') l += res === 'comp' ? '. He fit it in anyway.' : res === 'int' ? ', and he threw it anyway.' : '. He tried to force it.';
    else {
      const n = W.read - 1; if (n > 0) l = (n === 1 ? 'First read covered. ' : `First ${NUM[n]} reads covered. `) + l; l += '.';
      if (res !== 'comp') l += W.press ? ' But pressure hurried the throw.' : ' The throw was off.';
      else if (W.seq && W.read <= 2) l += ' ' + seqLine(W); else if (W.hot > 0 && !W.press && a.dc.pres !== 'none') l += ' The protection picked up the pressure.'; else if (W.man && T.e >= 8 && T.r !== 'RB') l += ' That was the matchup to attack.';
    }
    return mk(pre + l, D, t);
  }
  const sObj = (id) => A.SETUP.find((s) => s.id === id);
  const seqLine = (W) => { const s = sObj(W.seq.id); return `The earlier ${s.n} set it up.`; };
  function runWhy(g, e, B, W, C, F, mk, pre) {
    const a = e.adv, good = e.yards >= Math.min(4, e.togo || 4), t = B.Th, ds = other(e.side), fx = W.fx.filter(([v]) => (good ? v > 0.04 : v < -0.04)).sort((x, y) => Math.abs(y[0]) - Math.abs(x[0]))[0], bl = [...B.rushers].filter((d) => !B.dl.includes(d))[0]; let D = B.tk, l, lab;
    if (a.oc.concept === 'sneak') return mk(good ? 'A sneak only needs a push: the center and guards got it.' : F('{D} got under the push.', D), D, t);
    const extra = B.X.find((d) => d.id === 'S2') || D;
    const v = (L) => L[(e.ball0 + e.clock + e.yards * 3 + 300) % L.length];
    if (!fx) l = e.yards >= 10 ? v(['Even numbers up front. {D} got blocked, and there was nobody left behind him.', '{D} was the one they had to block, and they did. After that it was open grass.']) : good ? v(['{D} got blocked. Even numbers, and the line won.', 'It was man on man up front, and the blocker got the better of {D}.', '{D} got moved off his spot, and that was the hole.']) : e.yards <= 0 ? v(['{D} beat his block at the line. The numbers were even; this one was won up front.', '{D} was in the backfield before the hole could open.']) : v(['{D} got off his block in time. The numbers were even.', 'Everyone was blocked at first, but {D} shed his man and made the stop.']);
    else switch (fx[1]) {
      case 'num': if (good) l = W.blk <= W.box ? 'Good numbers up front once the read is counted. {D} was a step late.' : v([`${W.blk} blockers for ${W.box} in the box. ${B.dl.includes(D) ? '{D} got sealed off.' : '{D} had to come from too far away.'}`, `A light box: ${W.box} defenders, ${W.blk} blockers. {D} got there late.`]); else { D = a.box > 6.5 && A.COV[a.dc.cov].high <= 1 && /^(DL)/.test(D.id) ? extra : D; l = W.box <= W.blk ? 'They had just enough bodies up front, and {D} came free.' : v([`${W.box} in the box against ${W.blk} blockers. {D} was the one nobody could block.`, `They had one more than the offense could block, and {D} came free.`, `Loaded box, ${W.box} against ${W.blk}. {D} was unblocked.`]); lab = 'Extra man'; } break;
      case 'front': l = good ? `${C.label} is a good answer to the ${A.FRONT[a.dc.front].replace(/ \(.*/, '')} front. {D} was the man they moved.` : `The ${A.FRONT[a.dc.front].replace(/ \(.*/, '')} front is a tough look for ${C.label}. {D} held his ground.`; if (B.dl.length) D = near(B.dl, 1.5, 0.8, t); break;
      case 'pres': D = bl || D; l = 'They blitzed, and {D} ran himself out of the play.'; lab = 'Blitzer'; break;
      case 'blitz': D = bl || D; l = good ? v(['{D} blitzed away from the run and left his spot empty.', 'The run went right where {D} had just blitzed from.']) : v(['{D} blitzed right into the run.', 'They guessed right: {D} blitzed the gap the run was going to.']); lab = 'Blitzer'; break;
      case 'cov': l = good ? 'They were in man coverage, chasing receivers. {D} was late to see the run.' : 'Zone coverage kept eyes in the backfield. {D} saw it all the way.'; break;
      case 'game': l = (a.notes[0] || '').replace(/: penetration.*/, '.'); break;
      case 'seq': l = seqLine(W) + ' {D} was leaning the other way.'; lab = 'Leaning'; break;
      case 'jump': l = `They have seen a lot of ${sObj(W.jump.id).n}. {D} was moving before the handoff.`; lab = 'Jumped it'; break;
    }
    l = l.replace('{D}', dname(g, ds, B, D).t); l = l.replace(/(^|\. )the /g, (m, q) => q + 'The '); return mk(pre + l, D, t, lab);
  }
  function basic(g, e, B) { // simple plays: say what the defensive call gave up or took away
    const ds = other(e.side), d = e.defKey, run = B.isRun, y = e.yards || 0, good = run ? y >= 4 : e.res === 'comp' && y >= 5, sack = e.res === 'sack', deep = e.offKey === 'deep_pass' || e.offKey === 'play_action', t = run ? B.Th : sack ? 0.42 : B.Tt;
    const L = { run_stop: { r: ['They had an extra man in the box, and the line still opened a hole.', 'They loaded the box, one more defender than the offense could block.'], p: ['They were packed in to stop the run, so there was space behind them.', 'Even with everyone up close, the receiver was covered.'] },
      blitz: { r: ['The blitz ran right past the play.', 'A blitzer hit the gap where the run was going.'], p: ['The ball was out before the blitz got there.', 'The blitz rushed the throw.'] }, cover2: { r: ['Both safeties were deep, so there were fewer defenders near the ball.', 'The front held up without help from the safeties.'], p: [deep ? 'He fit it in between the two deep safeties.' : 'The safeties stayed deep, so the short throw was open.', deep ? 'Two deep safeties took away the long throw.' : 'Five defenders underneath crowded the throw.'] },
      prevent: { r: ['Everyone was back guarding the deep ball, so the run had room.', 'They were spread out, but got to the ball.'], p: [deep ? 'He beat a defense that was built to stop this throw.' : 'They gave up the short throw to stop the long one.', 'Everyone was deep and nothing got behind them.'] }, base: { r: ['The line won its blocks.', 'A defender got off his block.'], p: ['The receiver found a gap in the coverage.', 'The coverage held up.'] } }[d] || null;
    if (!L) return null; const line = sack ? (d === 'blitz' ? 'They sent extra rushers, and one came free.' : 'The rush got home before anyone was open.') : L[run ? 'r' : 'p'][good ? 0 : 1];
    const tp = B.target ? at(B.target.kf, Math.min(0.8, t + 0.05)) : [0, 5], D = run || sack ? B.tk : kinds(B, tp[0], tp[1], t).A; return { line, p: D, t, lab: cap(dname(g, ds, B, D).pos) };
  }

  // ---------- Coach tab: the last snap taken apart, and what has been set up ----------
  const bar = (v) => `<i class="tc-b"><i style="width:${Math.round(100 * v)}%"></i></i>`;
  function readsHTML(g, e) {
    const W = e.adv && e.adv.why; if (!W) return ''; const R = [];
    if (W.reads) { const st = (x, i) => (i === W.read - 1 ? (W.end === 'open' ? ['Open', 'g'] : W.end === 'dump' ? ['Checkdown', 'g'] : W.end === 'away' ? ['Covered, thrown away', 'r'] : ['Covered, forced', 'r']) : x.s === 'c' ? ['Covered', 'r'] : ['Not reached', '']);
      R.push(`<h4>His reads</h4><ol class="tc-r">${W.reads.map((x, i) => { const s = st(x, i); return `<li class="${i === W.read - 1 ? 'on' : ''}"><b>${cap(A.RTN[x.rt])}</b><span>${esc(oname(g, e.side, x.r))} against the ${POS[x.d] || 'linebacker'}</span><em class="${s[1]}">${s[0]}</em></li>`; }).join('')}</ol>${W.press ? '<p>Pressure cut his time short.</p>' : ''}`); }
    if (W.kind === 'pass') { const p = Math.round(100 * W.pp), src = W.src ? `Pressure came from the ${SIDE[W.src]}. ` : 'They rushed four. '; R.push(`<h4>Protection</h4><p>${A.PROT[W.prot]}. ${src}${W.hot > 0 ? 'The protection was pointed at it. ' : W.hot < 0 ? (W.prot === 'free' ? 'Five blockers were not enough. ' : 'The line went the other way. ') : ''}A play like this gets pressured about ${p}% of the time.</p>`); }
    else R.push(`<h4>Numbers</h4><p>${W.box} in the box against ${W.blk} blockers.</p>`);
    if (W.help) R.push(`<p>They doubled ${esc(oname(g, e.side, W.help))}, so everyone else had one defender.</p>`); if (W.helpAdj) R.push(`<p>You have gone to ${esc(oname(g, e.side, W.helpAdj))} a lot. They are sliding help to him.</p>`);
    return R.join('');
  }
  function setupsHTML(g, side, mine) {
    const L = A.setups(g, side).filter((x) => x.n >= 2 && (x.lv > 0.1 || x.jump > 0)).sort((a, b) => b.lv - a.lv).slice(0, 3); if (!L.length) return `<p>${mine ? 'Nothing yet. Call the same kind of play a few times and the defense starts to lean. That is when the counter-punch opens.' : 'Nothing yet.'}</p>`;
    return L.map((x) => `<div class="tc-s"><b>${x.n} ${x.s.n}</b>${bar(x.lv)}<span>${x.s.does}${x.lv >= 0.6 ? '. ' + (mine ? 'Now is the time for ' : 'Watch for ') + x.s.next : ''}.${x.jump > 0.25 && mine ? ` They are starting to jump the ${x.s.n}.` : ''}</span></div>`).join('');
  }
  function coachBox(g, e, me) {
    const co = $('clCoach'); if (!co) return; let b = $('tcBox'); if (!b) { b = document.createElement('div'); b.id = 'tcBox'; } if (co.children[1] !== b) co.insertBefore(b, co.children[1] || null);
    const w = e && explain(g, e), my = me === 'home' || me === 'away' ? me : null; let h = '';
    if (w) h += `<div class="tc-w"><small>${esc(e.play)} against ${esc(e.def)}</small><p>${esc(w.line)}</p></div>` + (e.adv ? readsHTML(g, e) : '');
    if (g.adv && my) h += `<h4>What you have set up</h4>${setupsHTML(g, my, true)}<h4>What they are setting up</h4>${setupsHTML(g, other(my), false)}`;
    b.innerHTML = h || '<p>After each snap, the reason it worked or didn’t shows up here.</p>';
  }

  // ---------- at the line: protection and the matchup ----------
  const mvName = (g, m) => { const p = oname(g, g.poss, m.role); return m.mot ? `Motion ${p} inside on the ${POS[m.d]}` : `Look for ${p} first, on the ${POS[m.d]}`; };
  function lineHTML(g, AP, motion) {
    const oc = AP.oc, dc = AP.dc, C = A.CON[oc.concept], pass = C.kind === 'pass'; let h = '';
    if (pass) {
      A.srcOf(g, dc); if (AP.look.tell && !AP.clue) { const real = dc.src || (g.rng() < 0.5 ? 'L' : 'R'); AP.clue = g.rng() < 0.85 ? real : real === 'L' ? 'R' : 'L'; }
      h += `<div class="tl"><b>Protection</b>${AP.look.tell ? `<span>Blitz look on the ${SIDE[AP.clue]}.</span>` : ''}<div class="tl-g">${Object.keys(A.PROT).filter((k) => !(k === 'max' && A.FORMS[oc.form].empty)).map((k) => `<button type="button" class="btn${(oc.prot || 'std') === k ? ' on' : ''}" data-tprot="${k}" aria-pressed="${(oc.prot || 'std') === k}">${A.PROT[k]}</button>`).join('')}</div></div>`;
      const M = A.matchups(g, oc, dc).filter((m) => m.edge > 2).slice(0, 2);
      if (M.length) h += `<div class="tl"><b>Matchup</b><div class="tl-g tl-m">${M.map((m) => `<button type="button" class="btn${oc.hunt === m.role ? ' on' : ''}" data-thunt="${m.role}" data-tm="${m.mot}" aria-pressed="${oc.hunt === m.role}">${esc(mvName(g, m))}</button>`).join('')}</div>${oc.hunt && oc.mot || motion ? `<span>${A.ISMAN[dc.cov] ? 'A defender ran with him: man coverage.' : 'Nobody ran with him: zone.'}</span>` : ''}</div>`;
      else if (motion) h += `<div class="tl"><span>${A.ISMAN[dc.cov] ? 'A defender ran with the motion: man coverage.' : 'Nobody ran with the motion: zone.'}</span></div>`;
    }
    const p = A.primed(g, g.poss, oc.concept); if (p && p.lv > 0.3) h += `<div class="tl"><span>Set up: ${p.s.does.charAt(0).toLowerCase() + p.s.does.slice(1)}.</span></div>`;
    return h;
  }
  function lineClick(b, AP) { const d = b.dataset; if (d.tprot) { AP.oc = Object.assign({}, AP.oc, { prot: d.tprot }); return true; } if (d.thunt) { const on = AP.oc.hunt === d.thunt; AP.oc = Object.assign({}, AP.oc, { hunt: on ? null : d.thunt, mot: on ? 0 : +d.tm }); return true; } return false; }

  // ---------- practice: one idea, ten snaps, no score and no clock ----------
  const DR = [
    { id: 'c4', n: 'Beat Quarters', d: 'Four defenders deep. The space is underneath and in front of the safeties.', cov: ['c4', 'c4', 'c6'], c: ['curlflat', 'levels', 'drive', 'stick', 'dagger', 'fourverts'] },
    { id: 'c3', n: 'Beat Cover 3', d: 'One deep safety, corners bailing. Stretch the flat and the seams.', cov: ['c3'], c: ['flood', 'fourverts', 'curlflat', 'ycross', 'pa_shot', 'smash'] },
    { id: 'c2', n: 'Beat Cover 2', d: 'Two safeties split the field and the corners stay low. Go behind the corners.', cov: ['c2'], c: ['smash', 'cornerpost', 'dagger', 'fourverts', 'slant', 'flood'] },
    { id: 'man', n: 'Beat man coverage', d: 'Everyone has one defender. Use traffic, crossers and your best matchup.', cov: ['c1', 'c1', 'c2m', 'c0'], c: ['mesh', 'shallow', 'ycross', 'postwheel', 'shot', 'stick'] },
    { id: 'blz', n: 'Handle the blitz', d: 'They bring five or more. Point the protection at it, or get the ball out.', cov: ['c1', 'c3', 'c0'], pres: ['fire', 'fire', 'all'], tell: 1, c: ['slant', 'screen_rb', 'dagger', 'shot', 'draw', 'fourverts'] },
    { id: 'num', n: 'Run or pass by the box', d: 'Count the box against your blockers. Light box, run it. Loaded box, throw it.', cov: ['c2', 'c4', 'c1', 'c3'], pk: ['dime', 'nickel', 'base', 'heavy'], c: ['iz', 'power', 'oz', 'curlflat', 'pa_shot', 'rpo'] },
    { id: 'set', n: 'Set it up, then break it', d: 'Run at them until they lean, then hit the play that looks the same. Watch the meter.', cov: ['c3', 'c1', 'c4'], keep: 1, c: ['oz', 'pa_naked', 'counter', 'iz', 'pa_shot', 'slant'] },
    { id: 'mat', n: 'Find the matchup', d: 'Man coverage every snap. Move your best receiver onto the weakest defender. They will adjust.', cov: ['c1', 'c0', 'c1'], pk: ['base', 'nickel'], hunt: 1, c: ['ycross', 'slant', 'mesh', 'postwheel', 'dagger', 'shot'] },
    { id: 'drun', n: 'Stop the run', d: 'You call the defense on first down. Match their blockers without giving up the pass.', def: 1, run: 0.8, down: 1, togo: 10 },
    { id: 'd3', n: 'Stop 3rd and long', d: 'You call the defense on 3rd and 8. Hide it, rush it or drop everyone.', def: 1, run: 0.05, down: 3, togo: 8 },
  ];
  let P = null;
  const pickR = (r, L) => L[Math.floor(r() * L.length)];
  function pbox() { let b = $('prac'); if (!b) { b = document.createElement('div'); b.id = 'prac'; b.className = 'card'; $('setup').after(b); b.addEventListener('click', pclick); } return b; }
  function openP() { document.body.classList.add('cl-prac'); P = null; menu(); window.scrollTo(0, 0); }
  function closeP() { document.body.classList.remove('cl-prac'); P = null; const b = $('prac'); if (b) b.innerHTML = ''; window.scrollTo(0, 0); }
  function teams() { const D = window.__SIM__, p = window.__nniPick ? window.__nniPick() : null, me = window.__nniSide ? window.__nniSide() : 'home'; const ok = (n) => n && D.teams[n]; const h = ok(p && p.home) ? p.home : 'Georgia', a = ok(p && p.away) && p.away !== h ? p.away : Object.keys(D.teams).find((n) => n !== h); return me === 'away' ? [a, h] : [h, a]; }
  function menu() {
    const [m, o] = teams(), row = (x) => `<button type="button" class="pr-i" data-pd="${x.id}"><b>${x.n}</b><span>${x.d}</span></button>`;
    pbox().innerHTML = `<div class="pr-h"><div><div class="h2">Practice</div><p>${esc(m)} against ${esc(o)}. Pick one idea and run it 10 times. No score, no clock.</p></div><button type="button" class="btn" data-px="1">Back</button></div><h4>With the ball</h4>${DR.filter((x) => !x.def).map(row).join('')}<h4>On defense</h4>${DR.filter((x) => x.def).map(row).join('')}`;
  }
  function startD(id) {
    const d = DR.find((x) => x.id === id), [m, o] = teams(), g = E.init(window.__SIM__, m, o, { neutral: true, seed: (Math.random() * 1e9) | 0 }); A.setup(g, { human: 'home' }); g._noPen = true;
    P = { d, g, n: 0, log: [], cov: null }; rep();
  }
  function rep() { // line up the next snap
    const { d, g } = P, r = g.rng; g.over = false; g.ko = null; g.pat = null; g.poss = d.def ? 'away' : 'home'; g.down = d.down || 1; g.togo = d.togo || 10; g.ball = 35 + Math.floor(r() * 15); g.qtr = 1; g.clock = 600; g.score.home = g.score.away = 0; g.drive = g.drive || { plays: 0, yards: 0 }; g.hurry = {}; g.milk = {}; g.qb2 = null;
    if (!d.keep) { g.advHist = { home: [], away: [] }; g.seqH = { home: [], away: [] }; } if (!d.hunt || !g.huntH) g.huntH = { home: [], away: [] };
    P.st = 'call'; P.oc = null; P.prot = 'std'; P.hunt = null; P.w = null;
    if (d.def) { let oc = null; for (let i = 0; i < 40; i++) { oc = A.aiOff(g); if (oc.st) continue; const run = A.CON[oc.concept].kind !== 'pass'; if (run === (r() < d.run)) break; } if (oc.st) oc = { pers: '11', form: 'trips', concept: 'dagger' }; P.oc = oc; }
    else { const i = P.n % (d.pk ? d.pk.length : 1), pk = d.pk ? d.pk[(P.n * 3 + 1) % d.pk.length] : r() < 0.75 ? 'nickel' : 'dime', cov = d.pk && !d.hunt ? { dime: 'c4', nickel: 'c2', base: 'c3', heavy: 'c1' }[pk] : pickR(r, d.cov), pr = d.pres ? (cov === 'c0' ? 'all' : pickR(r, d.pres)) : cov === 'c0' ? 'all' : r() < 0.15 ? 'sim' : 'none';
      P.dc = { pkg: pk, front: pk === 'heavy' ? 'bear' : pickR(r, ['over', 'under', 'odd']), cov, pres: pr, disg: r() < 0.15, game: 'none', tag: A.ISMAN[cov] && r() < 0.3 ? 'press' : 'none', tell: d.tell ? r() < 0.8 : undefined };
      if (d.hunt) { const H = g.huntH.home.slice(-4), top = H.filter((x) => x).sort((a, b) => H.filter((y) => y === b).length - H.filter((y) => y === a).length)[0]; if (top && H.filter((x) => x === top).length >= 3) { P.dc.tag = 'bracket'; P.dbl = top; } else P.dbl = null; }
      P.look = A.look(g, P.dc); A.srcOf(g, P.dc); P.clue = P.look.tell && P.dc.src ? (r() < 0.88 ? P.dc.src : P.dc.src === 'L' ? 'R' : 'L') : null; }
    draw();
  }
  const formFor = (c) => { const T = P.g.home; if (['iz', 'power', 'oz', 'counter', 'pa_shot', 'pa_naked'].includes(c)) return { pers: '12', form: 'ace', concept: c }; const f = ['trips', 'doubles', 'pistol'].find((x) => A.allowed(c, x, T)); return { pers: '11', form: f || 'doubles', concept: c }; };
  const dots = () => `<div class="pr-dots" aria-label="${P.log.length} of 10 done">${Array.from({ length: 10 }, (_, i) => `<i class="${P.log[i] ? (P.log[i].ok ? 'g' : 'r') : i === P.log.length ? 'n' : ''}"></i>`).join('')}</div>`;
  const seg = (k, L, on) => `<div class="tl-g">${L.map(([v, t]) => `<button type="button" class="btn${on === v ? ' on' : ''}" data-${k}="${v}" aria-pressed="${on === v}">${t}</button>`).join('')}</div>`;
  function draw() {
    const { d, g } = P, b = pbox(), C = P.oc && A.CON[P.oc.concept]; let h = `<div class="pr-h"><div><div class="h2">${d.n}</div>${dots()}</div><button type="button" class="btn" data-pm="1">All drills</button></div>`;
    if (!P.n) h += `<p>${d.d}</p>`;
    if (d.def) {
      const oc = P.oc, dc = P.dcall || (P.dcall = { cov: 'c3', pres: 'none', pkg: 'nickel', disg: false });
      h += `<div class="tl"><b>${['', '1st', '2nd', '3rd', '4th'][g.down]} and ${g.togo}</b><span>They are in ${A.PERS[oc.pers].label} (${A.PERS[oc.pers].who}), ${A.FORMS[oc.form].label.replace(/ \(.*/, '')}.</span></div><div class="tl"><b>Coverage</b>${seg('pc', Object.keys(A.COV).map((k) => [k, A.COV[k].label]), dc.cov)}</div><div class="tl"><b>Rush</b>${seg('pp', [['none', 'Four'], ['sim', 'Four, disguised'], ['fire', 'Five'], ['all', 'Six or more']], dc.pres)}</div><div class="tl"><b>Personnel</b>${seg('pk', [['base', 'Base'], ['nickel', 'Nickel'], ['dime', 'Dime']], dc.pkg)}</div><button type="button" class="btn primary pr-go" data-pg="1">Snap it</button>`;
    } else {
      const lk = P.look, H = (x) => x.replace(/ \(.*/, ''); h += `<div class="tl"><b>What you see</b><span>${H(A.PKG[lk.pkg].label)}, ${lk.hi >= 2 ? 'two safeties deep' : lk.hi === 1 ? 'one safety deep' : 'nobody deep'}, ${lk.box} in the box.${P.clue ? ` Blitz look on the ${SIDE[P.clue]}.` : ''}${P.dbl ? ` They are shading help toward ${esc(oname(g, 'home', P.dbl))}.` : ''}</span></div>`;
      if (d.keep) h += `<div class="pr-set">${setupsHTML(g, 'home', true)}</div>`;
      h += `<div class="tl"><b>Your call</b><div class="pr-c">${d.c.map((c) => `<button type="button" class="btn${P.oc && P.oc.concept === c ? ' on' : ''}" data-pcall="${c}" aria-pressed="${!!(P.oc && P.oc.concept === c)}">${A.CON[c].label}<small>${A.CON[c].fam === 'run' ? 'Run' : 'Beats ' + A.CON[c].beats.split(':')[0]}</small></button>`).join('')}</div></div>`;
      if (P.oc && C.kind === 'pass') { h += `<div class="tl"><b>Protection</b>${seg('pprot', Object.entries(A.PROT), P.prot)}</div>`; const M = A.matchups(g, P.oc, P.dc).filter((m) => m.edge > 0 || d.hunt).slice(0, 3); if (M.length) h += `<div class="tl"><b>Matchup</b><div class="tl-g tl-m">${M.map((m) => `<button type="button" class="btn${P.hunt === m.role ? ' on' : ''}" data-ph="${m.role}" data-pmot="${m.mot}" aria-pressed="${P.hunt === m.role}">${esc(mvName(g, m))}</button>`).join('')}</div></div>`; }
      h += `<button type="button" class="btn primary pr-go" data-pg="1"${P.oc ? '' : ' disabled'}>${P.oc ? 'Snap it' : 'Pick a call'}</button>`;
    }
    b.innerHTML = h;
  }
  const success = (e) => !['int', 'fumble', 'sack'].includes(e.res) && (/TOUCHDOWN/.test(e.text || '') || (e.yards || 0) >= (e.down === 1 ? 0.4 : e.down === 2 ? 0.6 : 1) * e.togo);
  function snap() {
    const { d, g } = P; let e;
    if (d.def) { const c = P.dcall, wide = c.cov === 'c0' ? 'all' : c.pres; e = A.play(g, P.oc, { pkg: c.pkg, front: 'over', cov: c.cov, pres: wide, disg: g.rng() < 0.2, game: 'none', tag: 'none' }); }
    else { const oc = Object.assign({}, P.oc, { prot: P.prot }); if (P.hunt) { oc.hunt = P.hunt; oc.mot = P.mot; } e = A.play(g, oc, P.dc); }
    if (!e) return rep(); const s = success(e), ok = d.def ? !s : s, w = explain(g, e); P.log.push({ ok, y: e.yards || 0, k: d.def ? A.COV[e.adv.dc.cov].label : A.CON[e.adv.oc.concept].label, res: e.res }); P.n++;
    const b = pbox(), y = e.yards || 0, hd = /TOUCHDOWN/.test(e.text || '') ? 'Touchdown' : e.res === 'inc' ? 'Incomplete' : e.res === 'int' ? 'Intercepted' : e.res === 'sack' ? `Sacked, −${-y}` : e.res === 'fumble' ? 'Fumble' : y > 0 ? `+${y} yards` : y < 0 ? `−${-y} yards` : 'No gain';
    b.innerHTML = `<div class="pr-h"><div><div class="h2">${d.n}</div>${dots()}</div><button type="button" class="btn" data-pm="1">All drills</button></div><div id="prRep"></div><div class="pr-res ${ok ? 'g' : 'r'}"><b>${hd}</b><small>${esc(e.play)} against ${esc(e.def)}</small><p>${esc(w ? w.line : '')}</p></div><button type="button" class="btn primary pr-go" data-pn="1">${P.n >= 10 ? 'See how you did' : 'Next snap'}</button><details class="pr-m"><summary>Reads and protection</summary>${readsHTML(g, e)}</details>`;
    try { NNIBC.mount($('prRep'), g, e, 'home', { home: 0, away: 0 }); } catch (err) { console.error(err); } b.scrollIntoView({ block: 'start' });
  }
  function done() {
    const { d, log } = P, m = {}; for (const x of log) { const o = (m[x.k] = m[x.k] || { n: 0, ok: 0, y: 0 }); o.n++; o.ok += x.ok ? 1 : 0; o.y += x.res === 'int' || x.res === 'fumble' ? 0 : x.y; } const L = Object.entries(m).sort((a, b) => b[1].ok / b[1].n - a[1].ok / a[1].n || b[1].n - a[1].n), k = log.filter((x) => x.ok).length;
    pbox().innerHTML = `<div class="pr-h"><div><div class="h2">${d.n}</div>${dots()}</div><button type="button" class="btn" data-pm="1">All drills</button></div><p><b>${k} of 10 ${d.def ? 'stops' : 'successful'}.</b> ${d.def ? 'A stop keeps them off schedule.' : 'Success means staying on schedule: 4 yards on 1st and 10.'}</p><table class="rep"><tr><th>${d.def ? 'Coverage' : 'Call'}</th><th>Snaps</th><th>${d.def ? 'Stops' : 'Worked'}</th><th>Yards each</th></tr>${L.map(([q, o]) => `<tr><td>${q}</td><td>${o.n}</td><td>${o.ok}</td><td>${(o.y / o.n).toFixed(1)}</td></tr>`).join('')}</table><p>${d.d}</p><button type="button" class="btn primary pr-go" data-pd="${d.id}">Run it again</button>`;
  }
  function pclick(ev) {
    const b = ev.target.closest('button'); if (!b) return; const s = b.dataset;
    if (s.px) closeP(); else if (s.pm) menu(); else if (s.pd) startD(s.pd); else if (s.pn) (P.n >= 10 ? done : rep)(); else if (s.pg) snap();
    else if (s.pcall) { P.oc = formFor(s.pcall); P.hunt = null; draw(); } else if (s.pprot) { P.prot = s.pprot; draw(); } else if (s.ph) { const on = P.hunt === s.ph; P.hunt = on ? null : s.ph; P.mot = on ? 0 : +s.pmot; draw(); }
    else if (s.pc) { P.dcall.cov = s.pc; if (s.pc === 'c0') P.dcall.pres = 'all'; draw(); } else if (s.pp) { P.dcall.pres = s.pp; if (s.pp !== 'all' && P.dcall.cov === 'c0') P.dcall.cov = 'c1'; draw(); } else if (s.pk) { P.dcall.pkg = s.pk; draw(); }
  }
  function init() { const go = $('start'); if (!A || !go || $('pracBtn')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'pracBtn'; b.textContent = 'Practice one idea'; b.onclick = openP; go.after(b); }
  window.addEventListener('nni:start', () => { document.body.classList.remove('cl-prac'); setTimeout(() => { const b = $('tcBox'); if (b) b.innerHTML = ''; }, 0); });
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}; if (d.g) { let e = d.entry; if (!e) for (let i = d.g.log.length - 1; i >= 0 && !e; i--) if (d.g.log[i].offKey) e = d.g.log[i]; try { coachBox(d.g, e, d.me); } catch (err) { console.error(err); } } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 30)); else setTimeout(init, 30);
  return { explain, coachBox, lineHTML, lineClick, open: openP, close: closeP, drills: DR };
})();
window.NNITEACH = NNITEACH;
/*/TEACH*/</script>
