# ⚡ Rush overlay (Dec 22): a track for every rusher, blitzers, stunts and droppers, a caption, filters, and pressure trends in the scouting report.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function drawRush(' in s: sys.exit('already')
def rep(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
rep("function drawTrails(st, t) {", r"""const RCOL = { bz: '#ff5468', st: '#c08bff', dl: '#ff9a3d', dr: '#4fd6ff' };
function rushKind(st, q) { const p = st.press; if (!p || q.side !== 'D') return ''; if (st.rushers.has(q.num)) return p.stunt && (q.num === p.stunt.loop || q.num === p.stunt.pick) ? 'st' : p.blitz.some((b) => b.num === q.num) ? 'bz' : 'dl'; return p.drops.concat(p.bail).some((d) => d.num === q.num) ? 'dr' : ''; }
function drawRush(st, t) { // each rusher's track since the snap; once you've seen the play, the whole path shows faintly from the start
  if (!SHOW_RUSH || !st.isPass || hidden()) return; const f0 = Math.round(st.snap / DT), fe = Math.min(st.frames.length - 1, Math.round(Math.min(st.tThrow || st.tEnd, st.tEnd) / DT)), fn = clamp(Math.round(t / DT), f0, fe), all = !spoilHidden();
  for (let i = 0; i < st.pl.length; i++) {
    const k = rushKind(st, st.pl[i]); if (!k) continue; const c = RCOL[k], w = k === 'dl' ? 0.2 : 0.3, at = (f) => [st.frames[f][i * 2], st.frames[f][i * 2 + 1]];
    const line = (a, b) => { for (let f = a; f < b; f += 3) lineGround(at(f), at(Math.min(b, f + 3)), w, c, 0.05); const e = at(b), d = at(Math.max(a, b - 6)), dx = e[0] - d[0], dy = e[1] - d[1], L = Math.hypot(dx, dy); if (L > 0.25) { const u = dx / L, v = dy / L, z = 0.75; polyGround([[e[0] + u * z, e[1] + v * z, 0.05], [e[0] - v * z * 0.6, e[1] + u * z * 0.6, 0.05], [e[0] + v * z * 0.6, e[1] - u * z * 0.6, 0.05]], c); } };
    if (all && fn < fe) { ctx.globalAlpha = 0.32; line(f0, fe); } if (fn > f0 + 2) { ctx.globalAlpha = 0.9; line(f0, fn); }
  } ctx.globalAlpha = 1;
}
const GAPN = { A: 'A gap', B: 'B gap', C: 'C gap', E: 'edge' };
function rushText(P, N) { // [kind, text] parts for the caption and the breakdown
  const p = pressOf(P), o = []; if (P.rp !== 'P') { if (P.bl) o.push(['bz', 'Run blitz called']); return o; } if (!p.n) return o;
  o.push([P.bl || p.sim ? 'bz' : 'dl', `${p.n}-man ${p.sim ? 'simulated pressure' : P.bl ? 'blitz' : 'rush'}`]); if (p.blitz.length) o.push(['bz', p.blitz.map((b) => `${N(b.num)} (${b.lab}) ${b.side} ${GAPN[b.gap]}`).join(', ')]);
  if (p.stunt) o.push(['st', `Stunt${p.stunt.sure ? '' : ' (likely)'}: ${N(p.stunt.loop)} loops around ${N(p.stunt.pick)}`]); else if (P.stn) o.push(['st', 'Stunt up front']);
  if (p.drops.length) o.push(['dr', `${p.drops.map((d) => N(d.num)).join(', ')} drop${p.drops.length === 1 ? 's' : ''} into coverage`]); if (p.bail.length) o.push(['dr', `${p.bail.map((d) => N(d.num)).join(', ')} showed blitz, then dropped`]); if (p.mug) o.push(['bz', `${p.mug[0]}${p.mug.slice(1).toLowerCase()} look`]); return o;
}
let RCAP = ''; function rushCap(st, t) { const z = $('rcap'); if (!z) return; const on = SHOW_RUSH && !hidden() && !QUIZ.active && (t >= st.snap + 0.25 || !spoilHidden()), h = on ? rushText(st.P, jn).map(([k, x]) => `<span style="--c:${RCOL[k]}">${esc(x)}</span>`).join('') : ''; if (h !== RCAP) { RCAP = h; z.innerHTML = h; } }
function drawTrails(st, t) {""")
rep("  if (SHOW_TRAILS) drawTrails(ST, T);\n", "  if (SHOW_TRAILS) drawTrails(ST, T);\n  drawRush(ST, T); rushCap(ST, T);\n")
rep("let SHOW_TRAILS = false, LABELS = 1, SHOW_SHELL = false;", "let SHOW_TRAILS = false, LABELS = 1, SHOW_SHELL = false, SHOW_RUSH = true;")
i = s.index("  if (SHOW_SHELL && !hidden() && !off && st.isPass && st.rushers.has(q.num)) {"); j = s.index("\n", i)
s = s[:i] + "  if ((SHOW_RUSH || SHOW_SHELL) && !hidden() && !off && st.isPass && (t >= st.snap || !spoilHidden())) { const k = rushKind(st, q); if (k) { ctx.strokeStyle = RCOL[k]; ctx.lineWidth = Math.max(1.5, r * 0.25); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 1.7, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); } }" + s[j:]
rep('      <button class="btn" id="quizb"', '      <button class="btn on" id="rushb" title="Rush overlay: blitzers red, stunts purple, linemen orange, droppers blue">⚡ Rush</button>\n      <button class="btn" id="quizb"')
rep("const LS = {", "setTimeout(() => { SHOW_RUSH = LS.get('filmRush', true); $('rushb').classList.toggle('on', SHOW_RUSH); $('rushb').onclick = (e) => { SHOW_RUSH = !SHOW_RUSH; LS.set('filmRush', SHOW_RUSH); e.currentTarget.classList.toggle('on', SHOW_RUSH); }; }, 0);\nconst LS = {")
rep("SHOW_TRAILS, SHOW_SHELL, POSF, QUIZ.active", "SHOW_TRAILS, SHOW_SHELL, SHOW_RUSH, POSF, QUIZ.active")
rep('      <div class="bug" id="bug"></div>', '      <div class="rcap" id="rcap"></div>\n      <div class="bug" id="bug"></div>')
rep("\n.bug { position:absolute;", '\n.rcap { position:absolute; left:12px; bottom:50px; display:flex; flex-direction:column; align-items:flex-start; gap:4px; max-width:min(440px, 88%); pointer-events:none; } .rcap span { background:rgba(6,11,24,.84); color:#eef2ff; font:600 12.5px/1.3 Inter, sans-serif; padding:4px 9px; border-radius:6px; border-left:4px solid var(--c); } .quiz[style*="block"] ~ .rcap { display:none; }\n@media (max-width: 820px) { .rcap { left:6px; bottom:36px; } .rcap span { font-size:11px; padding:3px 7px; } }\n.bug { position:absolute;')
i = s.index("    if (P.ru && P.rp === 'P') { const bl = P.ru.filter("); j = s.index("\n", i)
s = s[:i] + "    { const x = rushText(P, N); if (x.length) rows.push(['Rush', x.map((y) => y[1]).join(' · ')]); }" + s[j:]
rep("    if (P.mug) rows.push(['Mugged A-gaps', P.mug.toLowerCase()]);\n", "")
rep("['bz', 'Blitzes'], ['pr',", "['bz', 'Blitzes'], ['stn', 'Stunts'], ['sim', 'Sim pressures'], ['dld', 'Linemen drop'], ['mug', 'Mug looks'], ['pr',")
rep("case 'bz': return P.bl;", "case 'bz': return P.bl; case 'stn': return P.rp === 'P' && P.stn; case 'sim': return pressOf(P).sim; case 'dld': return pressOf(P).drops.length > 0; case 'mug': return !!P.mug;")
rep("<h5>Front and package</h5>", "${presHtml(Q, k)}<h5>Front and package</h5>")
rep("function tendRows(L) {", r"""const PRK = [['Stunts', (P) => P.stn, 'st'], ['Simulated pressure', (P) => pressOf(P).sim, 'sim'], ['Lineman or edge drops', (P) => pressOf(P).drops.length > 0, 'dr'], ['Mug looks', (P) => P.mug, 'mug']];
function presHtml(Q, k) { // how they bring pressure in this situation
  const Z = Q.filter(([P]) => P.ru), n = Z.length; if (n < 6) return ''; const nat = (NATL[k] || {}).P || {}, cmp = (v, a) => (!a || n < 15 ? '' : v >= a * 1.5 ? ` <em class="up" title="National average ${pct(a)}">${(v / a).toFixed(1)}× avg</em>` : v <= a * 0.5 ? ` <em class="dn" title="National average ${pct(a)}">rare</em>` : '');
  const who = {}, gap = {}; let nb = 0; for (const [P, , G] of Z) for (const b of pressOf(P).blitz) { const w = nm(G, 'D', whose(), b.num) || jn(b.num); who[w] = (who[w] || 0) + 1; gap[b.gap] = (gap[b.gap] || 0) + 1; nb++; }
  const tp = (o, m, f) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, m).map(([a, c]) => `${f ? f(a) : esc(a)} ${pct(c / nb)}`).join(' · ');
  return `<h5>Pressure (${n})</h5>${PRK.map(([a, f, c]) => { const v = Z.filter(([P]) => f(P)).length / n; return `<p>${a}: <b>${pct(v)}</b>${cmp(v, nat[c])}</p>`; }).join('')}${nb >= 3 ? `<p>Who blitzes: ${tp(who, 4)}</p><p>Where: ${tp(gap, 4, (g) => GAPN[g])}</p>` : ''}`;
}
function tendRows(L) {""")
rep(".tb em { font:", ".td em, .tb em { font:"); s = s.replace(".tb em.up {", ".td em.up, .tb em.up {").replace(".tb em.dn {", ".td em.dn, .tb em.dn {")
open(p, 'w', encoding='utf-8').write(s); print('rush ok')
