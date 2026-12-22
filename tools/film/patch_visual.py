# Film Room visual upgrade (Dec 22): players with helmets, facemasks, pads, pants, socks and running legs facing
# where they move; stadium lights, ribbon boards, painted end zones, glowing lines, vignette; TV score bug, ball
# flight trail and a result banner when the play ends (after it ends, so no-spoilers still holds); tidier toolbar
# and collapsible filters.
s = open('film_tpl.html', encoding='utf-8').read()
assert '/*VIS*/' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)

# ---------- CSS ----------
rep("""@media (max-width: 820px) {
  html, body { height:auto; }""", """/*VIS*/
.bug { position:absolute; left:12px; bottom:12px; display:flex; align-items:stretch; border-radius:8px; overflow:hidden; box-shadow:0 6px 20px rgba(0,0,0,.45); font:700 13px/1 Oswald, Inter, sans-serif; letter-spacing:.04em; pointer-events:none; }
.bug > span { display:flex; align-items:center; padding:7px 10px; }
.bug .tm1, .bug .tm2 { color:#fff; min-width:54px; justify-content:center; text-shadow:0 1px 2px rgba(0,0,0,.5); }
.bug .mid { background:#0b1222; color:#eef2ff; gap:8px; }
.bug .dd { background:#ffcf4a; color:#111; }
.rban { position:absolute; left:50%; top:42%; transform:translate(-50%,-50%) scale(.6); opacity:0; pointer-events:none; padding:10px 26px; border-radius:10px; font:700 clamp(22px,4vw,44px)/1 Oswald, sans-serif; letter-spacing:.08em; color:#fff; text-shadow:0 2px 10px rgba(0,0,0,.6); box-shadow:0 10px 40px rgba(0,0,0,.5); transition:transform .35s cubic-bezier(.2,1.6,.4,1), opacity .25s; }
.rban.on { transform:translate(-50%,-50%) scale(1); opacity:1; }
.rban small { display:block; font:600 13px/1.3 Inter, sans-serif; letter-spacing:0; margin-top:4px; opacity:.9; text-align:center; }
.bar .tools { display:flex; gap:6px; flex-wrap:wrap; margin-left:auto; padding-left:8px; border-left:1px solid var(--line); }
#fdet { padding:0 0 4px; } #fdet > summary { cursor:pointer; list-style:none; padding:2px 14px 6px; color:var(--mut); font:600 11.5px/1 Inter, sans-serif; letter-spacing:.06em; text-transform:uppercase; }
#fdet > summary::-webkit-details-marker { display:none; } #fdet > summary::before { content:'▸ '; } #fdet[open] > summary::before { content:'▾ '; }
#fdet > summary b { color:#ffd76a; }
@media (max-width: 820px) {
  .bug { left:6px; bottom:6px; font-size:11px; } .bug > span { padding:5px 7px; } .bug .tm1, .bug .tm2 { min-width:40px; }
  .bar .tools { margin-left:0; padding-left:0; border-left:0; flex-basis:100%; flex-wrap:nowrap; overflow-x:auto; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
  .bar .tools .btn { flex:none; }
@media (max-width: 820px) {
  html, body { height:auto; }""".replace("@media (max-width: 820px) {\n  html, body { height:auto; }", "}\n@media (max-width: 820px) {\n  html, body { height:auto; }", 1) if False else """/*VIS*/
.bug { position:absolute; left:12px; bottom:12px; display:flex; align-items:stretch; border-radius:8px; overflow:hidden; box-shadow:0 6px 20px rgba(0,0,0,.45); font:700 13px/1 Oswald, Inter, sans-serif; letter-spacing:.04em; pointer-events:none; }
.bug > span { display:flex; align-items:center; padding:7px 10px; }
.bug .tm1, .bug .tm2 { color:#fff; min-width:54px; justify-content:center; text-shadow:0 1px 2px rgba(0,0,0,.5); }
.bug .mid { background:#0b1222; color:#eef2ff; gap:8px; }
.bug .dd { background:#ffcf4a; color:#111; }
.rban { position:absolute; left:50%; top:42%; transform:translate(-50%,-50%) scale(.6); opacity:0; pointer-events:none; padding:10px 26px; border-radius:10px; font:700 clamp(22px,4vw,44px)/1 Oswald, sans-serif; letter-spacing:.08em; color:#fff; text-shadow:0 2px 10px rgba(0,0,0,.6); box-shadow:0 10px 40px rgba(0,0,0,.5); transition:transform .35s cubic-bezier(.2,1.6,.4,1), opacity .25s; }
.rban.on { transform:translate(-50%,-50%) scale(1); opacity:1; }
.rban small { display:block; font:600 13px/1.3 Inter, sans-serif; letter-spacing:0; margin-top:4px; opacity:.9; text-align:center; }
.bar .tools { display:flex; gap:6px; flex-wrap:wrap; margin-left:auto; padding-left:8px; border-left:1px solid var(--line); }
#fdet { padding:0 0 4px; } #fdet > summary { cursor:pointer; list-style:none; padding:2px 14px 6px; color:var(--mut); font:600 11.5px/1 Inter, sans-serif; letter-spacing:.06em; text-transform:uppercase; }
#fdet > summary::-webkit-details-marker { display:none; } #fdet > summary::before { content:'▸ '; } #fdet[open] > summary::before { content:'▾ '; }
#fdet > summary b { color:#ffd76a; }
@media (max-width: 820px) {
  .bug { left:6px; bottom:6px; font-size:11px; } .bug > span { padding:5px 7px; } .bug .tm1, .bug .tm2 { min-width:40px; }
  .bar .tools { margin-left:0; padding-left:0; border-left:0; flex-basis:100%; flex-wrap:nowrap; overflow-x:auto; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
  .bar .tools .btn { flex:none; }
}
@media (max-width: 820px) {
  html, body { height:auto; }""")

# ---------- markup ----------
rep("""      <div class="quiz" id="quiz"></div>
    </div>""", """      <div class="quiz" id="quiz"></div>
      <div class="bug" id="bug"></div>
      <div class="rban" id="rban"></div>
    </div>""")
rep("""      <button class="btn" id="trails" title="Show routes and paths">Routes</button>""", """      <div class="tools">
      <button class="btn" id="trails" title="Show routes and paths">Routes</button>""")
rep("""      <button class="btn" id="quizb" title="Guess the throw: the play freezes when the QB lets it go; tap the receiver you think he's throwing to">🎯 Guess the throw</button>
    </div>""", """      <button class="btn" id="quizb" title="Guess the throw: the play freezes when the QB lets it go; tap the receiver you think he's throwing to">🎯 Guess the throw</button>
      </div>
    </div>""")
rep("""    <div class="fbar" id="fbar">""", """    <details id="fdet" open><summary>Filters <b id="fcount"></b></summary>
    <div class="fbar" id="fbar">""")
rep("""    <div class="chips" id="chips"></div>
    <div id="report"></div>""", """    <div class="chips" id="chips"></div>
    </details>
    <div id="report"></div>""")
rep("""<button data-r="cuts">✂️ Cut-ups</button>""", """<button data-r="cuts">✂️ Cuts</button>""")
# live room hides the whole filter block
rep("""$('fbar').style.display = r === 'live' ? 'none' : ''; $('chips').style.display = r === 'live' ? 'none' : '';""",
    """$('fdet').style.display = r === 'live' ? 'none' : '';""")

# ---------- stadium + field ----------
rep("""function drawField(st) {""", """// stadium light towers (world x, y) and the glow they throw
const TOWERS = [[-8, -24], [40, -30], [80, -30], [128, -24], [-8, 77], [40, 83], [80, 83], [128, 77]];
function drawLights() {
  for (const [x, y] of TOWERS) {
    const top = proj(x, 34, y), foot = proj(x, 12, y); if (!top) continue;
    const R = clamp(60 * cam.focal / top[2], 18, 140);
    const g = ctx.createRadialGradient(top[0], top[1], 0, top[0], top[1], R); g.addColorStop(0, 'rgba(255,250,225,.95)'); g.addColorStop(0.12, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(top[0], top[1], R, 0, Math.PI * 2); ctx.fill();
    if (foot) { ctx.strokeStyle = 'rgba(160,170,190,.35)'; ctx.lineWidth = Math.max(1, 0.4 * cam.focal / top[2]); ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke(); }
  }
}
function paintText(txt, x0, y0, x1, y1, h, color, stroke) { // text painted flat on the field from (x0,y0) to (x1,y1)
  const a = proj(x0, 0.02, y0), b = proj(x1, 0.02, y1), up = proj((x0 + x1) / 2 + 1, 0.02, (y0 + y1) / 2), c = proj((x0 + x1) / 2, 0.02, (y0 + y1) / 2); if (!a || !b || !c || !up) return;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 30) return;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  const squash = clamp(Math.hypot(up[0] - c[0], up[1] - c[1]) / (len / Math.hypot(x1 - x0, y1 - y0)), 0.15, 1);
  ctx.scale(1, squash); let fs = len / Math.max(4, txt.length * 0.62); fs = Math.min(fs, h * len / Math.hypot(x1 - x0, y1 - y0));
  ctx.font = `700 ${fs}px Oswald, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = Math.max(1, fs * 0.08); ctx.strokeStyle = stroke; ctx.strokeText(txt, 0, 0); }
  ctx.fillStyle = color; ctx.fillText(txt, 0, 0); ctx.restore();
}
function drawField(st) {""")
rep("""  polyGround([[-12, -9], [132, -9], [132, 62.3], [-12, 62.3]], '#1d4a2a');
  drawStands();""", """  polyGround([[-12, -9], [132, -9], [132, 62.3], [-12, 62.3]], '#1d4a2a');
  drawStands(); drawLights();""")
# ribbon boards on the stand facades + softer crowd
rep("""  for (const c of CROWD) { const s = proj(c[0], c[1], c[2]); if (!s || s[2] > 260) continue; const r = clamp(0.32 * cam.focal / s[2], 0.4, 3); ctx.fillStyle = c[3]; ctx.globalAlpha = 0.55; ctx.fillRect(s[0] - r / 2, s[1] - r / 2, r, r); }
  ctx.globalAlpha = 1;""", """  for (const c of CROWD) { const s = proj(c[0], c[1], c[2]); if (!s || s[2] > 260) continue; const r = clamp(0.32 * cam.focal / s[2], 0.4, 3); ctx.fillStyle = c[3]; ctx.globalAlpha = 0.38; ctx.fillRect(s[0] - r / 2, s[1] - r / 2, r, r); }
  ctx.globalAlpha = 1;
  if (ST) { const oc = colorOf(ST.offTeam), dc = colorOf(ST.defTeam);
    for (let x = -4; x < 124; x += 16) { const col = (x / 16) % 2 ? mix(oc, '#000', 0.25) : mix(dc, '#000', 0.25);
      polyGround([[x, -7.2, 0.4], [x + 16, -7.2, 0.4], [x + 16, -7.6, 1.6], [x, -7.6, 1.6]], col); polyGround([[x, 60.5, 0.4], [x + 16, 60.5, 0.4], [x + 16, 60.9, 1.6], [x, 60.9, 1.6]], col); } }""")
# mowing pattern + painted end zones + glowing lines
rep("""  polyGround([[0, 0], [10, 0], [10, 53.33], [0, 53.33]], mix(oc, '#0b1426', 0.35));
  polyGround([[110, 0], [120, 0], [120, 53.33], [110, 53.33]], mix(dc, '#0b1426', 0.35));""", """  polyGround([[0, 0], [10, 0], [10, 53.33], [0, 53.33]], mix(oc, '#0b1426', 0.35));
  polyGround([[110, 0], [120, 0], [120, 53.33], [110, 53.33]], mix(dc, '#0b1426', 0.35));
  for (let y = 0; y < 53.3; y += 13.33) if ((y / 13.33) % 2) polyGround([[10, y], [110, y], [110, y + 13.33], [10, y + 13.33]], 'rgba(255,255,255,.025)');
  paintText(String(st.offTeam).toUpperCase(), 5, 49, 5, 4.3, 7, 'rgba(255,255,255,.85)', mix(oc, '#000', 0.4));
  paintText(String(st.defTeam).toUpperCase(), 115, 4.3, 115, 49, 7, 'rgba(255,255,255,.85)', mix(dc, '#000', 0.4));
  paintText('NNI', 60, 23.5, 60, 30.2, 5, 'rgba(255,255,255,.18)');""")
rep("""  lineGround([st.los, 0], [st.los, 53.33], 0.3, 'rgba(70,150,255,.95)', 0.04);
  if (st.P.dn && st.P.ds && st.los + st.P.ds < 110) lineGround([st.los + st.P.ds, 0], [st.los + st.P.ds, 53.33], 0.3, 'rgba(255,214,0,.95)', 0.04);""",
    """  lineGround([st.los, 0], [st.los, 53.33], 1.0, 'rgba(70,150,255,.18)', 0.035); lineGround([st.los, 0], [st.los, 53.33], 0.3, 'rgba(90,170,255,.98)', 0.04);
  if (st.P.dn && st.P.ds && st.los + st.P.ds < 110) { const fx = st.los + st.P.ds; lineGround([fx, 0], [fx, 53.33], 1.1, 'rgba(255,214,0,.2)', 0.035); lineGround([fx, 0], [fx, 53.33], 0.32, 'rgba(255,224,40,.98)', 0.04); }""")

# ---------- players ----------
PLAYER = r"""function drawPlayer(it, st, t) {
  const { q, x, y } = it, off = q.side === 'O';
  const base = proj(x, 0, y), top = proj(x, 2.0, y); if (!base || !top) return;
  const r = Math.max(1.2, 0.4 * cam.focal / base[2]), hgt = base[1] - top[1];
  const tc = off ? colorOf(st.offTeam) : colorOf(st.defTeam);
  const jersey = off ? tc : '#f2f4f8', trim = off ? '#ffffff' : tc, pants = off ? '#e9eaee' : mix(tc, '#222', 0.15), helm = off ? mix(tc, '#000', 0.12) : tc;
  const P = (h) => proj(x, h, y);
  // facing: where he is moving, else downfield for the offense / toward the ball for the defense
  let hx = it.vx || 0, hy = it.vy || 0; const sp = Math.hypot(hx, hy);
  if (sp < 0.02) { hx = off ? 1 : -1; hy = 0; } else { hx /= sp; hy /= sp; }
  const ah = proj(x + hx * 0.8, 0, y + hy * 0.8), fsx = ah ? clamp((ah[0] - base[0]) / Math.max(4, r * 2), -1, 1) : 0;
  const away = ah ? ah[2] > base[2] + 0.25 : false;   // running away from the camera: we see his back
  const run = clamp(sp / 0.35, 0, 1), ph = (t * 11 + (x + y) * 0.7), sw = Math.sin(ph) * run;
  // shadow
  const sh = proj(x + 0.3, 0, y + 0.3); if (sh) { ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], r * 1.3, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
  if (SHOW_SHELL && !hidden() && !off && st.isPass && st.rushers.has(q.num)) { const blz = !DLAB.test(q.lab) && q.p0[0] - st.los > 1.5; ctx.strokeStyle = blz ? '#ff5468' : '#ff9a3d'; ctx.lineWidth = Math.max(1.5, r * 0.25); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 1.7, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); }
  const hip = P(0.95), sho = P(1.55), head = P(1.83); if (!hip || !sho || !head) return;
  const lw = Math.max(1, r * 0.42);
  // legs: pants to the knee, then socks and cleats; they swing along the running direction
  for (const s of [-1, 1]) {
    const fx = base[0] + s * r * 0.32 + sw * s * r * 0.9 * (Math.abs(fsx) + 0.25) * Math.sign(fsx || 1), fy = base[1] - (s * sw > 0 ? r * 0.25 * run : 0);
    const kx = (hip[0] + s * r * 0.3 + fx) / 2, ky = (hip[1] + fy) / 2;
    ctx.strokeStyle = pants; ctx.lineWidth = lw * 1.15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hip[0] + s * r * 0.3, hip[1]); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.strokeStyle = '#1a1d26'; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = '#0c0d10'; ctx.beginPath(); ctx.ellipse(fx + fsx * r * 0.15, fy, r * 0.32, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  }
  // arms swing against the legs
  for (const s of [-1, 1]) {
    const shx = sho[0] + s * r * 0.95, hx2 = shx - s * sw * r * 0.6 * Math.sign(fsx || 1) + s * r * 0.1, hy2 = hip[1] - r * 0.1;
    ctx.strokeStyle = jersey; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(shx, sho[1] + r * 0.2); ctx.lineTo((shx + hx2) / 2, (sho[1] + hy2) / 2); ctx.stroke();
    ctx.strokeStyle = '#2a2d36'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo((shx + hx2) / 2, (sho[1] + hy2) / 2); ctx.lineTo(hx2, hy2); ctx.stroke();
  }
  // torso: shoulder pads wider than the waist
  ctx.fillStyle = jersey; ctx.beginPath();
  ctx.moveTo(hip[0] - r * 0.62, hip[1] + r * 0.1); ctx.lineTo(hip[0] + r * 0.62, hip[1] + r * 0.1);
  ctx.lineTo(sho[0] + r * 1.08, sho[1] + r * 0.25); ctx.quadraticCurveTo(sho[0] + r * 1.1, sho[1] - r * 0.25, sho[0] + r * 0.55, sho[1] - r * 0.28);
  ctx.lineTo(sho[0] - r * 0.55, sho[1] - r * 0.28); ctx.quadraticCurveTo(sho[0] - r * 1.1, sho[1] - r * 0.25, sho[0] - r * 1.08, sho[1] + r * 0.25); ctx.closePath(); ctx.fill();
  ctx.lineWidth = Math.max(0.6, r * 0.1); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
  // shoulder stripes
  ctx.strokeStyle = trim; ctx.lineWidth = Math.max(0.6, r * 0.14);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sho[0] + s * r * 0.75, sho[1] - r * 0.15); ctx.lineTo(sho[0] + s * r * 1.02, sho[1] + r * 0.3); ctx.stroke(); }
  // number (front or back)
  if (LABELS && r > 4) { ctx.fillStyle = off ? (lum(jersey) > 0.6 ? '#111' : '#fff') : tc; ctx.font = `700 ${Math.min(r * 1.0, 22)}px Oswald, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(jn(q.num).slice(1), (hip[0] + sho[0]) / 2, (hip[1] + sho[1]) / 2 + r * 0.05); }
  // helmet with a center stripe and a facemask on the side he faces
  const hr = r * 0.62, hcx = head[0], hcy = head[1];
  ctx.fillStyle = helm; ctx.beginPath(); ctx.arc(hcx, hcy, hr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(hcx - hr * 0.3, hcy - hr * 0.35, hr * 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = Math.max(0.6, hr * 0.22); ctx.beginPath(); ctx.arc(hcx, hcy, hr * 0.92, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  if (!away && r > 2) { const mx = hcx + fsx * hr * 0.55; ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = Math.max(0.6, hr * 0.16); ctx.beginPath();
    ctx.moveTo(mx - hr * 0.45, hcy + hr * 0.05); ctx.lineTo(mx + hr * 0.45, hcy + hr * 0.05); ctx.moveTo(mx - hr * 0.4, hcy + hr * 0.38); ctx.lineTo(mx + hr * 0.4, hcy + hr * 0.38); ctx.moveTo(mx, hcy - hr * 0.05); ctx.lineTo(mx, hcy + hr * 0.5); ctx.stroke(); }
  if (LABELS >= 2 && r > 2.5) {
    const lab = LABELS === 2 ? q.lab : (nm(st.G, q.side, q.team, q.num) || q.lab);
    ctx.font = `600 ${clamp(r * 0.9, 9, 13)}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const w = ctx.measureText(lab).width + 6; ctx.fillStyle = 'rgba(5,8,16,.7)'; ctx.fillRect(hcx - w / 2, hcy - hr - 15, w, 14);
    ctx.fillStyle = off ? '#fff' : '#ffd7a8'; ctx.fillText(lab, hcx, hcy - hr - 2);
  }
  if (POSF && POSRX[POSF] && POSRX[POSF].test(q.lab || '') && (q.side === 'O') === POSO.includes(POSF)) { ctx.strokeStyle = '#3ee0ff'; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 1.9, r * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (QUIZ.active && QUIZ.cands.includes(q)) { ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(base[0], (base[1] + top[1]) / 2, Math.max(14, hgt * 0.7), 0, Math.PI * 2); ctx.stroke(); }
  it.hit = [base[0], (base[1] + top[1]) / 2, Math.max(16, hgt * 0.75)];
}
"""
a = s.index('function drawPlayer(it, st, t) {'); b = s.index('function drawBall(st, t, fr) {')
s = s[:a] + PLAYER + s[b:]
# velocity for facing and the running stride
rep("""    items.push({ q, x, y, z: c[2], oc, dc });""", """    const fp = FRP || fr; items.push({ q, x, y, z: c[2], oc, dc, vx: (x - fp[i * 2]) / 3, vy: (y - fp[i * 2 + 1]) / 3 });""")
rep("""  const f = clamp(Math.round(T / DT), 0, ST.frames.length - 1), fr = ST.frames[f];""", """  const f = clamp(Math.round(T / DT), 0, ST.frames.length - 1), fr = ST.frames[f]; FRP = ST.frames[Math.max(0, f - 3)];""")
rep("""function draw() {""", """let FRP = null;
function draw() {""")
# ball trail in flight
rep("""function drawBall(st, t, fr) {
  const b = st.ballAt(t, fr); const s = proj(b[0], b[2], b[1]); if (!s) return;""", """function drawBall(st, t, fr) {
  const b = st.ballAt(t, fr); const s = proj(b[0], b[2], b[1]); if (!s) return;
  if (b[2] > 1.3) { ctx.lineCap = 'round'; let prev = null;
    for (let k = 12; k >= 0; k--) { const tt = t - k * 0.04; if (tt < 0) continue; const fk = st.frames[clamp(Math.round(tt / DT), 0, st.frames.length - 1)], bb = st.ballAt(tt, fk); if (bb[2] < 1) { prev = null; continue; } const p = proj(bb[0], bb[2], bb[1]); if (p && prev) { ctx.strokeStyle = `rgba(255,235,170,${(0.6 * (1 - k / 12)).toFixed(2)})`; ctx.lineWidth = Math.max(1, clamp(0.18 * cam.focal / p[2], 1, 6) * (1 - k / 14)); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); } prev = p; } }""")
# vignette + score bug + banner
rep("""  ST.items = items;""", """  ST.items = items;
  const vg = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (!ST.bugged) { ST.bugged = 1; drawBug(); }
  if (!ST.bannered && T >= (ST.tEnd || ST.T) - 0.02 && !(NOSPOIL && !WATCHED.has(wkey(CUR))) && !(QUIZ.on && !QUIZ.done)) { ST.bannered = 1; showBanner(); }""")
NEW = r"""
// ---------- 📺 score bug + result banner ----------
function abbr2(t) { return abbr(t).length > 5 ? abbr(t).slice(0, 5) : abbr(t); }
function drawBug() {
  const P = ST.P, oc = colorOf(ST.offTeam), dc = colorOf(ST.defTeam), sd = P.sd || 0;
  const lead = sd > 0 ? `${abbr2(ST.offTeam)} +${sd}` : sd < 0 ? `${abbr2(ST.defTeam)} +${-sd}` : 'Tied';
  const late = (P.q === 2 || P.q >= 4) && clk(P.c) <= 240;
  $('bug').innerHTML = `<span class="tm1" style="background:${oc}">🏈 ${esc(abbr2(ST.offTeam))}</span><span class="tm2" style="background:${dc}">${esc(abbr2(ST.defTeam))}</span><span class="mid">Q${P.q > 4 ? 'OT' : P.q} ${esc(P.c || '')}<b style="color:#ffd76a">${lead}</b>${late && P.tmo != null ? `<i style="font-style:normal;opacity:.8">${P.tmo || 0} TO</i>` : ''}</span>${P.dn ? `<span class="dd">${ORD[P.dn]} & ${P.x0 + P.ds >= 100 ? 'GOAL' : P.ds}</span>` : ''}`;
}
let BANT = 0;
function showBanner() {
  const P = ST.P, g = P.g != null ? Math.round(P.g) : 0, z = $('rban'); let txt, sub = '', col = colorOf(ST.offTeam);
  if (P.td) { txt = 'TOUCHDOWN'; } else if (P.it) { txt = 'INTERCEPTED'; col = colorOf(ST.defTeam); } else if (P.sk) { txt = 'SACK'; col = colorOf(ST.defTeam); sub = g < 0 ? `loss of ${-g}` : ''; }
  else if (P.to) { txt = 'TURNOVER'; col = colorOf(ST.defTeam); } else if (P.rp === 'P' && P.pr && P.pr !== 'COMPLETE' && !P.sc) { txt = 'INCOMPLETE'; col = '#3a4256'; }
  else if (P.fd) { txt = 'FIRST DOWN'; sub = g > 0 ? `+${g} yards` : ''; } else { txt = g > 0 ? `+${g} YARDS` : g < 0 ? `LOSS OF ${-g}` : 'NO GAIN'; col = g > 0 ? col : '#3a4256'; }
  if (P.epa != null && !P.td) sub = (sub ? sub + ' · ' : '') + `EPA ${P.epa > 0 ? '+' : ''}${P.epa.toFixed(2)}`;
  z.style.background = `linear-gradient(180deg, ${mix(col, '#ffffff', 0.12)}, ${mix(col, '#000000', 0.25)})`; z.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : '');
  z.classList.add('on'); clearTimeout(BANT); BANT = setTimeout(() => z.classList.remove('on'), 2400);
}
function fcount() { const n = ['fsit', 'fpers', 'fform', 'fcov'].filter((id) => $(id).value).length + (FILTER !== 'all' ? 1 : 0); $('fcount').textContent = n ? `· ${n} on` : ''; }
if (innerWidth <= 820) $('fdet').open = false;
"""
rep("""window.FILM = {""", NEW + """window.FILM = { showBanner, """)
# filter count in the summary
rep("""function renderList() {
  const SRC = sourcePlays(); if (!SRC) return;""", """function renderList() {
  const SRC = sourcePlays(); if (!SRC) return; try { fcount(); } catch (e) {}""")
# banner hides when a new play is picked
rep("""  if (typeof ref === 'number') ref = REF(GAME.id, ref);""", """  if (typeof ref === 'number') ref = REF(GAME.id, ref);
  { const z = document.getElementById('rban'); if (z) z.classList.remove('on'); }""")
open('film_tpl.html', 'w', encoding='utf-8').write(s); print('visual patched')
