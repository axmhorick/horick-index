#!/usr/bin/env python3
"""Coach upgrade, part 2: what the coach sees (blocking, rules, coaching points, hash and flip). Runs right after sim_patch_coach1.py."""
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
if '/*COACHUI*/' in s: print('already patched'); sys.exit()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
R("else if (l) put(b, l, 'climb');","else if (l && Math.abs(X(l) - X(b)) < 6.5) put(b, l, 'climb');")
R("      case 'seq': l = seqLine(W)","      case 'room': { const rm = Math.round(26.65 + (e.bx || 0) * (B.sg < 0 ? 1 : -1)); l = good ? `They ran it to the wide side, with ${rm} yards of grass. {D} could not get there.` : `They ran it into the boundary. Only ${rm} yards to the sideline, and {D} had help from it.`; break; }\n      case 'seq': l = seqLine(W)")
R("const extra = B.X.find((d) => d.id === 'S2') || D;","const extra = (B.BK && B.BK.free[0]) || B.X.find((d) => d.id === 'S2') || D;")
R("D = a.box > 6.5 && A.COV[a.dc.cov].high <= 1 && /^(DL)/.test(D.id) ? extra : D;","D = B.BK && B.BK.free.length ? (B.BK.free.includes(D) ? D : B.BK.free[0]) : a.box > 6.5 && A.COV[a.dc.cov].high <= 1 && /^(DL)/.test(D.id) ? extra : D;")
R("on the ${A.RTN[T.rt]}`, `{D} was all over the ${A.RTN[T.rt]}`]","on the ${T.n || A.RTN[T.rt]}`, `{D} was all over the ${T.n || A.RTN[T.rt]}`]")
R("<b>${cap(A.RTN[x.rt])}</b>","<b>${cap(x.n || A.RTN[x.rt])}</b>")
R("    else R.push(`<h4>Numbers</h4><p>${W.box} in the box against ${W.blk} blockers.</p>`);","    else R.push(`<h4>Numbers</h4><p>${W.box} in the box against ${W.blk} blockers.</p>`);\n    R.push(coachHTML(g, e));")
R("  function setupsHTML(g, side, mine) {","""  /*COACHUI*/
  const BKT = { base: (b, d) => `${b} blocks ${d}`, reach: (b, d) => `${b} reaches ${d}`, down: (b, d) => `${b} blocks down on ${d}`, double: (b, d, c) => `${b} helps double ${d}${c ? `, then climbs to ${c}` : ''}`, climb: (b, d) => `${b} goes straight up to ${d}`, kick: (b, d) => `${b} pulls across and kicks out ${d}`, wrap: (b, d) => `${b} pulls and turns up on ${d}`, trap: (b, d) => `${b} traps ${d}`, lead: (b, d) => `${b} leads on ${d}` };
  function blockerName(B, b) { const i = B.O.indexOf(b); if (/^OL/.test(b.id)) return SimReplay.OLN[B.sg < 0 ? 4 - i : i]; return { Y: 'tight end', T: 'second tight end', F: 'fullback', R: 'running back', H: 'slot' }[b.id.replace(/b+$/, '')] || 'receiver'; }
  function defName(B, d) { const x = d.kf[0][1], s = Math.abs(x) < 1.6 ? 'middle ' : (x < 0 ? 'left ' : 'right '); const k = roleOf(B, d); return k === 'S2' ? 'the safety in the box' : k === 'NB' ? 'the nickel' : `the ${/^LB/.test(k) ? s + 'linebacker' : Math.abs(x) < 0.7 ? 'nose' : s + (POS[k] || 'defender')}`; }
  function coachHTML(g, e) {
    const a = e.adv, W = a.why, C = A.CON[a.oc.concept], out = []; let B = null; try { B = (SimReplay.build0 || SimReplay.build)(e.res === 'penalty' && e.pres ? Object.assign({}, e, { res: e.pres }) : e); } catch (err) { return ''; }
    if (B.BK) { // who had who
      const L = B.BK.list.map((q) => cap(BKT[q.kind](`the ${blockerName(B, q.b)}`, defName(B, q.d), q.climb ? defName(B, q.climb) : ''))), fr = B.BK.free.map((d) => defName(B, d));
      out.push(`<details class="tc-d"><summary>Who blocked who</summary><ul>${L.map((x) => `<li>${x}.</li>`).join('')}</ul>${B.BK.key ? `<p>Nobody blocks ${defName(B, B.BK.key)}. The quarterback reads him.</p>` : ''}<p>${fr.length ? `Not blocked: ${fr.join(' and ')}.` : 'Everyone in the box had a blocker.'}</p></details>`);
      out.push(`<details class="tc-d"><summary>Defensive run fits</summary><ul>${B.BK.fits.map((q) => `<li>${cap(defName(B, q.d))}: ${q.gap}.</li>`).join('')}</ul></details>`);
    }
    const ru = A.rulePlain(a.dc); if (ru && W.kind === 'pass') out.push(`<details class="tc-d"><summary>${A.COV[a.dc.cov].label} rules: ${ru.n}</summary><p>${ru.d}</p><p>${wheelRule(a.dc)}</p></details>`);
    const T = W.reads && W.reads[W.read - 1], cp = A.CP[T ? T.rt : W.kind === 'run' ? A.cpKey(a.oc.concept) : 'bubble'], ex = W.kind === 'pass' && (e.res === 'sack' || (W.press && e.res !== 'comp')) ? A.CP.prot : null;
    if (cp) out.push(`<details class="tc-d"><summary>Coaching points</summary><ul>${(ex || cp).map((x) => `<li>${x}</li>`).join('')}</ul></details>`);
    if (e.bx != null) out.push(`<p>Ball on the ${A.hashName(e.bx).replace('middle of the field', 'middle')}. Formation strength was ${sideWord(e.bx, a.oc.str)}.</p>`);
    return out.join('');
  }
  const wheelRule = (dc) => ({ c4: { mod: 'Wheel: the outside linebacker carries him until the corner can take over.', palms: 'Wheel: the corner has him, because number 2 went to the flat.', solo: 'Wheel from number 3: the inside linebacker has to run with him.', spot: 'Wheel: nobody carries him by rule. This is the weak spot.' }[dc.rule], c3: { match: 'Wheel: the flat defender runs with him.', cloud: 'Wheel to the strong side: the low corner takes him.' }[dc.rule] || 'Wheel: the corner has him if number 1 goes inside.', c2: 'Wheel: the corner in the flat has to sink with him.', c6: 'Wheel: strong side the linebacker carries him, weak side the corner sinks.' }[dc.cov] || 'Wheel: whoever has him in man runs with him.');
  const sideWord = (x, str) => { const r = str !== 'L', to = Math.abs(x) < 1 ? '' : (r ? x < 0 : x > 0) ? ', to the field' : ', into the boundary'; return `${r ? 'right' : 'left'}${to}`; };
  function setupsHTML(g, side, mine) {""")
R("    const p = A.primed(g, g.poss, oc.concept); if (p && p.lv > 0.3)","    { const x = A.ballX(g); h = `<div class=\"tl tl-h\"><span>${x === 0 || Math.abs(x) < 1 ? 'Ball in the middle.' : `Ball on the ${A.hashName(x)}.`} Strong ${sideWord(x, oc.str)}.</span><button type=\"button\" class=\"btn\" data-tflip=\"1\">Flip it</button></div>` + h; }\n    const p = A.primed(g, g.poss, oc.concept); if (p && p.lv > 0.3)")
R("<div class=\"ps-gt\"><span>🔀 D-","${(() => { const L = A.RULES[r.cov], cur = AP.rule && L && L[AP.rule] ? AP.rule : A.ruleDef(r, AP.oc.form); return L && Object.keys(L).length > 1 ? `<div class=\"ps-gt\"><span>Rules:</span>${Object.entries(L).map(([k, v]) => `<button type=\"button\" class=\"ps-fc${k === cur ? ' on' : ''}\" data-trule=\"${k}\" title=\"${v.d}\">${v.n}</button>`).join('')}</div><p class=\"ps-rule\">${L[cur].d}</p>` : ''; })()}<div class=\"ps-gt\"><span>🔀 D-")
R("/*/TEACHCSS*/",".tc-d{border-top:1px solid var(--line)}.tc-d summary{cursor:pointer;font-weight:700;font-size:14px;padding:10px 0}.tc-d ul{margin:0 0 8px;padding-left:18px;font-size:14px;line-height:1.5;color:#c3cde6}.tl-h{display:flex;align-items:center;justify-content:space-between;gap:10px}.tl-h .btn{width:auto!important;min-height:42px;padding:8px 14px;font-size:13.5px;margin:0;flex:none}.tl-h span{font-size:13.5px;line-height:1.4;color:#c3cde6}.ps-rule{flex:1 1 100%;font-size:12.5px;line-height:1.35;color:#c3cde6;margin:0}\n/*/TEACHCSS*/")
R("const Z = ZL[T.rt] || ZL.slant,","if (W.man && T.rt === 'swing' && (!md || !/^LB/.test(md.id))) { const q = B.lbs.filter((d) => !B.rushers.has(d)); if (q.length) md = near(q, tp[0], tp[1], t); }\n    const Z = ZL[T.rt] || ZL.slant,")
open(f,'w',encoding='utf-8').write(s); print('coach2 ok')
