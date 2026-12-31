#!/usr/bin/env python3
"""Dec 30, 2026: the Next snap field shows the real formations at the line (call-sheet games).
Runs after sim_patch_ipad.py, on the joined page or the private page."""
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
if '/*LINEUP*/' in s: print('already patched'); sys.exit()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
R("  function fieldSVG(g, me, span, crop) {","""  /*LINEUP*/ // the formation and front that are really out there, in the same spots the replay uses.
  // Only what the offense can see is drawn: a disguised coverage shows its fake shell, never the real one.
  function lineup(g) {
    const AP = typeof window.__nniAP === 'function' ? window.__nniAP() : null, A = typeof SimAdv !== 'undefined' ? SimAdv : null;
    if (!AP || !A || !AP.oc || AP.oc.st || g.ko || g.pat || typeof SimReplay === 'undefined' || window.__nniG() !== g) return null;
    const me = window.__nniMe(), off = g.poss === me; let dc = null, name = null;
    if (off) { if (AP.stage !== 'line' || !AP.dc) return null; dc = Object.assign({}, AP.dc, { cov: (AP.look && AP.look.shown) || AP.dc.cov, pres: 'none' }); name = `${AP.look.hi >= 2 ? 'two safeties deep' : AP.look.hi === 1 ? 'one safety deep' : 'no deep safety'}`; }
    else { const r = AP.dsel && AP.dfull && AP.dfull[AP.dsel.i]; if (r) { let cov = r.cov; if (AP.disg) cov = A.COV[cov].high <= 1 ? 'c4' : 'c3'; dc = { pkg: r.pkg, front: AP.dsel.fr || r.front, cov, pres: 'none' }; name = AP.disg ? 'disguised' : A.COV[r.cov].label; } else { const q = AP.sug || {}; dc = { pkg: AP.pkg || q.pkg || 'nickel', front: q.front || 'over', cov: 'c3', pres: 'none' }; } }
    const B = (SimReplay.build0 || SimReplay.build)({ res: 'inc', yards: 0, text: '', togo: g.togo, ball0: g.ball, offKey: 'short_pass', offRole: 'WR1', defRole: 'CB1', side: g.poss, adv: { oc: AP.oc, dc } }); if (!B) return null;
    const ax = (x) => (Math.abs(x) < 8.6 ? x * 1.2 : x), hid = AP.oc.hunt && { WR1: 'X', WR2: 'Z', SLOT: 'H', TE: 'Y', RB: 'R' }[AP.oc.hunt], at0 = (p) => { let k = p.kf[0]; for (const q of p.kf) if (q[0] <= 0.1401) k = q; return k; };
    const O = B.O.map((p) => { const k = at0(p), q = p.id === 'Q', y = k[2]; return { x: /^OL/.test(p.id) ? -1.2 - Math.abs(k[1]) * 0.07 : q && y > -2 ? -3.1 : y < -1.5 ? y * 1.2 : -1.3, y: ax(k[1]), dn: /^OL/.test(p.id) || (Math.abs(k[1]) < 7 && y > -1.1), hot: p.id === hid, fr: AP.oc.mot && p.id === hid ? ax(p.kf[0][1]) : null }; });
    const X = B.X.map((p) => { const k = p.kf[0]; return { id: p.id, x: /^DL/.test(p.id) ? 1.6 : k[2] < 2 ? 2.2 : k[2] < 5 ? k[2] + 0.8 : k[2], y: ax(k[1]), dn: /^DL/.test(p.id) }; });
    if (off && AP.look && AP.look.tell && AP.clue) { const L = X.filter((p) => /^LB/.test(p.id)).sort((a, b) => a.y - b.y), b = AP.clue === 'L' ? L[0] : L[L.length - 1]; if (b) { b.x = 2.4; b.y = Math.max(10, Math.abs(b.y)) * (AP.clue === 'L' ? -1 : 1); b.creep = 1; } }
    const sh = (t) => String(t).replace(/ \\(.*/, ''), H = (t) => sh(t).replace(/ \\/ .*/, '');
    return { O, X, cap: [`${sh(A.FORMS[AP.oc.form].label)}, ${AP.oc.pers} personnel`, `${H(A.PKG[dc.pkg].label)} ${H(A.FRONT[dc.front])}${name ? ', ' + name : ''}`] };
  }
  function fieldSVG(g, me, span, crop) {""")
R("    } else {\n      const [O, D] = forms(g);","""    } else if (LU) {
      const ring = (p, c) => `<ellipse cx="${p.x * U}" cy="${p.y * dir * U}" rx="17" ry="21" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="3"/>`;
      for (const p of LU.X) { if (p.creep) pl += ring(p, '#ff8a5c'); pl += man(p.x, p.y * dir, K.d, -1, p.dn); }
      for (const p of LU.O) { if (p.fr != null) pl += `<path d="M${p.x * U} ${p.fr * dir * U}L${p.x * U} ${p.y * dir * U}" stroke="#ffe066" stroke-width="3" stroke-dasharray="9 7" fill="none"/>`; if (p.hot) pl += ring(p, '#ffe066'); pl += man(p.x, p.y * dir, K.o, 1, p.dn); }
    } else {
      const [O, D] = forms(g);""")
R("    let pl = '';\n    if (ko) {","    let pl = ''; const LU = lineup(g);\n    if (ko) {")
R("    return s + '</svg>';\n  }\n  // one player seen from above","""    if (LU) { const y0 = crop ? H - 62 : H - 44, big = vw < 900 ? 19 : 26, tag2 = (t, x, anc, c) => { const w = t.length * big * 0.56 + 22; return `<g><rect x="${anc === 'end' ? x - w : x}" y="${y0 - big * 0.4}" width="${w}" height="${big * 1.7}" rx="6" fill="#0b1220" fill-opacity=".88" stroke="${c}" stroke-width="2"/><text x="${anc === 'end' ? x - w / 2 : x + w / 2}" y="${y0 + big * 0.47}" text-anchor="middle" dominant-baseline="central" font-size="${big}" font-weight="700" fill="#fff" font-family="Inter,Arial,sans-serif">${esc(t)}</text></g>`; };
      const lite = (c) => (lum(c) < 0.12 ? '#9fb4e0' : c || '#fff'), a = dir === 1 ? 0 : 1; s += tag2(LU.cap[a], vx + 12, 'start', lite((a ? K.d : K.o).fill)) + tag2(LU.cap[1 - a], vx + vw - 12, 'end', lite((a ? K.o : K.d).fill)); }
    return s + '</svg>';
  }
  // one player seen from above""")
R("if (C.link) $('tip').innerHTML = C.link($('tip').innerHTML); return true;\n  }\n  // ---- play sheet helpers","if (C.link) $('tip').innerHTML = C.link($('tip').innerHTML); document.body.classList.toggle('cl-line', AP.stage === 'line'); try { if (typeof NNISHEET !== 'undefined' && NNISHEET.field) NNISHEET.field(); } catch (e) { console.error(e); } return true;\n  }\n  // ---- play sheet helpers")
R("AP.look = A.look(g, AP.dc); AP.stage = 'line'; renderCalls(); }","AP.look = A.look(g, AP.dc); AP.stage = 'line'; renderCalls(); if (window.__nniStage) window.__nniStage('next', true); }")
R("  function snapAdv(oc, dc) { ","  function snapAdv(oc, dc) { document.body.classList.remove('cl-line'); ")
R("  function build() {\n    const gm = $('game'), f = $('field');","  window.__nniStage = (k, show) => { touched = true; clearTimeout(timer); stage(k); if (show && innerWidth < 980) { const f = $('ffBox'); if (f) window.scrollTo({ top: f.getBoundingClientRect().top + scrollY - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } };\n  function build() {\n    const gm = $('game'), f = $('field');")
R("narrow && !full ? 74 : 120","narrow && !full ? (lineup(cur.g) ? 63 : 74) : 120")
R('/*/IPADCSS*/',"body.cl-game #ffBox .ff-zoom{top:8px;bottom:auto}\nbody.cl-game.cl-line #clRes,body.cl-game.cl-line #last{display:none!important}\n/*/IPADCSS*/")
open(f,'w',encoding='utf-8').write(s); print('lineup patch ok')
