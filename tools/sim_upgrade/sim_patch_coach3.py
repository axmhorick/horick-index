#!/usr/bin/env python3
"""Coach upgrade, part 3: the Playbook (own plays, words, opponent, printing, player assignments) and the player camera.
Runs after sim_patch_coach2.py on the joined page or the private page. The kit blocks are replaced on a second run."""
import sys, os
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'coach'); f=sys.argv[1]; s=open(f,encoding='utf-8').read()
rd=lambda n:open(os.path.join(H,n),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
def B(tag,new):
    global s
    a,z='/*%s*/'%tag,'/*/%s*/'%tag
    if a in s: i,j=s.index(a),s.index(z)+len(z); s=s[:i]+new[new.index(a):new.index(z)+len(z)]+s[j:]
    else: R('</body>\n</html>',new.strip()+'\n</body>\n</html>')
first='/*COACHKIT*/' not in s
if first:
    R("return { RULES, ruleOf,","return { OPEN, setUser: (u) => { USERT = u; }, RULES, ruleOf,")
    R("  function profile(T, b) {\n    const P = TEND && TEND[T.name],","  let USERT = null; const tendOf = (n) => (USERT && USERT[n] ? Object.assign({}, TEND && TEND[n], USERT[n]) : TEND && TEND[n]); // an opponent the user loaded comes first\n  function profile(T, b) {\n    const P = tendOf(T.name),")
    R("    const P = TEND && TEND[T.name], d = P && P.def && P.def[b];","    const P = tendOf(T.name), d = P && P.def && P.def[b];")
    R("    const C = CON[cid], F = FORMS[fid]; if (!C || !F) return false;","    const C = CON[cid], F = FORMS[fid]; if (!C || !F || (C.custom && C.form !== fid)) return false;")
    R("  const SHEET_D = [","  SHEET_O.forEach((x) => { const q = x[2]; x[2] = (C) => !C.custom && q(C); }); SHEET_O.unshift(['📓 Mine', '#ffd24a', (C) => !!C.custom]);\n  const SHEET_D = [")
    R("const keep = new Set([$('pracBtn'), h,","const keep = new Set([$('pracBtn'), $('kitBtn'), h,")
    # 3D replay from any player's eyes
    R("      else if (m === 'sky') {","      else if (m === 'man' && S.P[V.pi]) { const p = S.P[V.pi], [mx, my] = pos(S, V.pi, t), d = p.side === 'o' ? 1 : -1, tx = d > 0 ? mx + 22 : Math.min(mx - 9, b[0] - 4); setCam([mx - d * 0.7, 2.3, my], [tx, 0.9, lerp(my, d > 0 ? 26.67 : b[1], d > 0 ? 0.25 : 0.55)]); cam.focal = Math.min(W, H * 1.4) * 0.55; }\n      else if (m === 'sky') {")
    R("if (V.mode === 'safety' && i === S.deep) return; const [x, y]","if (V.mode === 'safety' && i === S.deep) return; if (V.mode === 'man' && i === V.pi) return; const [x, y]")
    R("data-cam=\"${k}\">${l}</button>`).join('')}</div>","data-cam=\"${k}\">${l}</button>`).join('')}<select class=\"l3-chip l3-man\" aria-label=\"See it as a player\"><option value=\"\">See it as…</option></select></div>")
    R("    V.onCam = setCam; setCam(o.cam || 'broadcast');","""    V.onCam = setCam; setCam(o.cam || 'broadcast');
    { const sel = el.querySelector('.l3-man'), NM = { OL0: 'Left tackle', OL1: 'Left guard', OL2: 'Center', OL3: 'Right guard', OL4: 'Right tackle', Q: 'Quarterback', R: 'Running back', F: 'Fullback', X: 'X receiver', Z: 'Z receiver', H: 'Slot', Y: 'Tight end', T: 'Second tight end', CB1: 'Left corner', CB2: 'Right corner', NB: 'Nickel', DB6: 'Dime back', S: 'Free safety', S2: 'Strong safety', LB: 'Linebacker', LB2: 'Weak linebacker' };
      const fill = () => { const S = V.S; if (!S || sel._s === S) return; sel._s = S; sel.innerHTML = '<option value="">See it as…</option>' + S.P.map((p, i) => `<option value="${i}">${NM[p.id] || (/^DL/.test(p.id) ? 'Defensive lineman ' + (+p.id.slice(2) + 1) : /^LB/.test(p.id) ? 'Linebacker' : p.lab ? 'Player ' + (p.num || p.lab) : 'Player ' + (p.num || i + 1))}</option>`).join(''); };
      sel.addEventListener('pointerdown', fill); sel.addEventListener('focus', fill); setTimeout(fill, 60); sel.onchange = () => { if (sel.value === '') return setCam('broadcast'); V.pi = +sel.value; setCam('man'); }; }""")
    # practice against a loaded opponent
    R("  function rep() { // line up the next snap","""  function versus(o, onD) { // ten snaps against the opponent's own tendencies
    const m = teams()[0] === o.team ? teams()[1] : teams()[0], g = E.init(window.__SIM__, m, o.team, { neutral: true, seed: (Math.random() * 1e9) | 0 }); A.setup(g, { human: 'home' }); g._noPen = true; document.body.classList.add('cl-prac');
    const d = { id: 'vs', n: onD ? `Stop ${o.name}` : `Attack ${o.name}`, d: onD ? 'They call plays the way your scouting file says they do. Down and distance change every snap.' : 'They line up in the coverages from your scouting file. Down and distance change every snap.', vs: 1, def: onD ? 1 : 0, cov: ['c3'], c: [] }; P = { d, g, n: 0, log: [], cov: null, opp: o, onD }; rep(); window.scrollTo(0, 0);
  }
  function vsSpot(g) { const r = g.rng, q = pickR(r, [[1, 10], [1, 10], [1, 10], [2, 8], [2, 5], [2, 2], [3, 2], [3, 5], [3, 9]]); g.down = q[0]; g.togo = q[1]; g.ball = r() < 0.2 ? 84 : 30 + Math.floor(r() * 25); }
  function rep() { // line up the next snap""")
    R("    P.st = 'call'; P.oc = null;","    if (d.vs) vsSpot(g); if (A.newSpot) A.newSpot(g, g.poss, pickR(r, [0, 6.67, -6.67]));\n    P.st = 'call'; P.oc = null;")
    R("const run = A.CON[oc.concept].kind !== 'pass'; if (run === (r() < d.run)) break;","const run = A.CON[oc.concept].kind !== 'pass'; if (d.vs || run === (r() < d.run)) break;")
    R("      if (d.hunt) { const H = g.huntH.home","      if (d.vs) { P.dc = A.aiDef(g, { pers: '11', form: 'trips', concept: 'stick' }); d.c = A.callSheet(g, 'home', A.bucket(g)).map((x) => x.concept).filter((x, i, L) => L.indexOf(x) === i).slice(0, 8); for (const c in A.CON) if (A.CON[c].custom && d.c.length < 14) d.c.push(c); }\n      if (d.hunt) { const H = g.huntH.home")
    R("  const formFor = (c) => { const T = P.g.home;","  const formFor = (c) => { const T = P.g.home; if (A.CON[c].custom) { const f = A.CON[c].form; return { pers: A.FORMS[f].pers.includes('11') ? '11' : A.FORMS[f].pers[0], form: f, concept: c }; }")
    R("h += `<div class=\"tl\"><b>What you see</b><span>${H(","h += `<div class=\"tl\"><b>${d.vs ? `${['', '1st', '2nd', '3rd', '4th'][g.down]} and ${g.togo}` : 'What you see'}</b><span>${H(")
    R("else if (s.pd) startD(s.pd);","else if (s.pd === 'vs') versus(P.opp, P.onD); else if (s.pd) startD(s.pd);")
    R("  return { explain, coachBox,","  return { versus, explain, coachBox,")
B('COACHKITCSS',rd('kit.css')); B('COACHKIT',rd('kit.js'))
open(f,'w',encoding='utf-8').write(s); print('coach3 ok')
