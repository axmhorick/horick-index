# 🎨 Visual pass on live game screens (Dec 22): top-down helmeted players + stadium turf on the field, real figures in the
# broadcast replay, team-color scoreboard with names that fit on phones. Safe to re-run (skips if already applied).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*VISCSS*/' in s: print('vis already in', p); sys.exit()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
def between(a, b, new):
    global s; i = s.index(a); assert s.count(a) == 1, a[:60]; j = s.index(b, i); s = s[:i] + new + s[j:]

# ---------- the field (SVG) ----------
between("    const ol = [[-0.6, 0]", "    let O, D;", "    const ol = [[-1, 0], [-1.2, -2.5], [-1.2, 2.5], [-1.5, -5], [-1.5, 5]];\n")
rep("O = ol.concat([[-1, 4.9], [-1, -4.9], [-1.4, 0], [-4.2, 0], [-6.6, 0], [-1, 9]]);", "O = ol.concat([[-1.4, 7.6], [-1.4, -7.6], [-3.5, 0], [-6.2, 0], [-8.8, 0], [-1.4, 13]]);")
rep("D = [[1, -4], [1, -1.3], [1, 1.3], [1, 4], [1, 6.2], [1, -6.2], [3.2, -2.2], [3.2, 2.2], [2.5, 9], [2.5, -9], [6, 0]];", "D = [[1.6, -6.3], [1.6, -3.7], [1.6, -1.2], [1.6, 1.3], [1.6, 3.8], [1.6, 6.4], [4.8, -3], [4.8, 3], [3.4, 13], [3.6, -10.5], [8, 0]];")
rep("O = ol.concat([[-5, 0], [-5.2, 1.9], [-0.8, -21],", "O = ol.concat([[-6, 0], [-6.2, 3], [-0.8, -21],")
rep("D = [[1, -4.2], [1, -1.4], [1, 1.4], [1, 4.2], [5.5, 0],", "D = [[1.6, -6], [1.6, -1.9], [1.6, 1.9], [1.6, 6], [6, 0],")
rep("O = ol.concat([[-1, 4.9], [-5, 0], [-5.2, 1.9], [-0.8, -20],", "O = ol.concat([[-1.4, 7.6], [-6, 0], [-6.2, 3], [-0.8, -20],")
rep("D = [[1, -4.2], [1, -1.4], [1, 1.4], [1, 4.2], [5, -2.6], [5, 2.6],", "D = [[1.6, -6], [1.6, -1.9], [1.6, 1.9], [1.6, 6], [5.4, -3.4], [5.4, 3.4],")
between("    s += `<defs><linearGradient id=\"ffTurf\"", "    for (const [side, x0] of [[L, 0], [Rt, 110 * U]])", r"""    s += `<defs><linearGradient id="ffTurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c7a3b"/><stop offset=".5" stop-color="#348a45"/><stop offset="1" stop-color="#236530"/></linearGradient>
      <pattern id="ffGrass" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M2 5l1-4M7 11l1-4M11 4l-1-3M4 13l-1-3M12 12l1-3" stroke="#0f3b1b" stroke-opacity=".32" stroke-width="1"/><path d="M5 8l1-3M10 9l-1-3" stroke="#a9e6a0" stroke-opacity=".16" stroke-width="1"/></pattern>
      <radialGradient id="ffLight" gradientUnits="userSpaceOnUse" cx="${vx + vw / 2}" cy="${H * 0.45}" r="${Math.max(vw * 0.62, H * 0.75)}"><stop offset="0" stop-color="#fffbe0" stop-opacity=".17"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000814" stop-opacity=".5"/></radialGradient>
      <linearGradient id="ffDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
      <filter id="ffGlow" x="-20" y="-20" width="${W + 40}" height="${H + 40}" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#ffTurf)"/>`;
    for (let y = 10; y < 110; y += 10) s += `<rect x="${y * U}" y="0" width="${5 * U}" height="${H}" fill="#d9ffcf" fill-opacity=".075"/>`;
    s += `<rect width="${W}" height="${H}" fill="url(#ffGrass)"/><text x="${W / 2}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="92" font-weight="800" fill="#fff" fill-opacity=".1" font-family="Oswald,Impact,sans-serif">NNI</text>`;
""")
rep("""fill="${esc(c)}"/><text x="${x0 + 5 * U}" y="${cy}" transform""", """fill="${esc(c)}"/>${Array.from({ length: 14 }, (_, k) => `<path d="M${x0} ${k * 44 - 60}l${10 * U} 60v18l-${10 * U} -60z" fill="${lum(c) > 0.6 ? '#000' : '#fff'}" fill-opacity=".07"/>`).join('')}<rect x="${x0}" y="0" width="${10 * U}" height="${H}" fill="url(#ffGrass)"/><text x="${x0 + 5 * U}" y="${cy}" transform""")
rep("""fill="#fff" fill-opacity=".7" font-family="Oswald,Impact,sans-serif">${n}</text><text""", """fill="#fff" fill-opacity=".82" font-family="Oswald,Impact,sans-serif">${n}</text>${n < 50 ? `<path d="M${y * U + (y < 60 ? -30 : 30)} ${H * 0.13 - 6}v12l${y < 60 ? -10 : 10} -6z" fill="#fff" fill-opacity=".7"/>` : ''}<text""")
rep("""    s += `<line class="ff-mv" x1="${los}" x2="${los}" y1="0" y2="${H}" stroke="#5aa0ff" stroke-width="5"/>`;""", """    s += `<rect width="${W}" height="7" fill="#fff" fill-opacity=".92"/><rect y="${H - 7}" width="${W}" height="7" fill="#fff" fill-opacity=".92"/><rect width="${W}" height="${H}" fill="url(#ffLight)"/>`;
    s += `<line class="ff-mv" x1="${los}" x2="${los}" y1="0" y2="${H}" stroke="#4aa3ff" stroke-opacity=".75" stroke-width="14" filter="url(#ffGlow)"/><line class="ff-mv" x1="${los}" x2="${los}" y1="0" y2="${H}" stroke="#7cc0ff" stroke-width="5"/>`;""")
rep("""s += `<line class="ff-mv" x1="${toGo}" x2="${toGo}" y1="0" y2="${H}" stroke="#ffd400" stroke-width="5"/>`;""", """s += `<line class="ff-mv" x1="${toGo}" x2="${toGo}" y1="0" y2="${H}" stroke="#ffd400" stroke-opacity=".75" stroke-width="14" filter="url(#ffGlow)"/><line class="ff-mv" x1="${toGo}" x2="${toGo}" y1="0" y2="${H}" stroke="#ffe14a" stroke-width="5"/>`;""")
between("    const oc = g[off].color || '#ddd'", "    pl += `<ellipse cx=\"${(ko", r"""    const K = typeof NNIBC !== 'undefined' && NNIBC.kits ? NNIBC.kits(g, off) : { o: { fill: g[off].color || '#ddd', trim: '#fff' }, d: { fill: g[other(off)].color || '#888', trim: '#fff' } };
    let pl = '';
    if (ko) {
      const R = [[10, -18], [10, -9], [10, 0], [10, 9], [10, 18], [16, -12], [16, 0], [16, 12], [24, -6], [24, 6], [40, 0]];
      for (const [x, y] of R) pl += man(x, y, K.d, -1);
      for (let i = 0; i < 11; i++) if (i !== 5) pl += man(-1.2, (i - 5) * 4.6, K.o, 1);
      pl += man(-6, 2, K.o, 1);
    } else {
      const [O, D] = forms(g);
      for (const [x, y] of D) pl += man(x, y, K.d, -1, x < 2);
      for (const [x, y] of O) pl += man(x, y, K.o, 1, x > -2 && Math.abs(y) < 9);
    }
""")
rep("rx=\"8\" ry=\"5\" fill=\"#8a4b1c\" stroke=\"#fff\" stroke-width=\"2\"/>`;", "rx=\"8\" ry=\"5\" fill=\"#8a4b1c\" stroke=\"#fff\" stroke-width=\"1.5\"/>`;")
rep("${(ko ? -1.6 : 0.4) * U}", "${(ko ? 0 : 0.3) * U}")
between("  function xMark(x, y, c) {", "  function field() {", r"""  // one player seen from above: shadow, pads with sleeves, arms (hands down in a stance), helmet with stripe and facemask; f = 1 faces downfield
  function man(x, y, k, f, down) {
    const c = esc(k.fill), tr = esc(k.trim || '#fff'), wh = lum(k.fill) > 0.86, hel = wh ? tr : c, st = wh ? '#fff' : tr, r = down ? 7 : 3;
    return `<g transform="translate(${x * U},${y * U}) scale(${f * (down ? 1.14 : 1.5)},${down ? 1.14 : 1.5})"><ellipse cx="-2" cy="4" rx="10" ry="13" fill="#000" fill-opacity=".34"/>
      <path d="M0 -9q${r} 0 ${r + 3} 3M0 9q${r} 0 ${r + 3} -3" stroke="#d9a77c" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      <rect x="-6.5" y="-12" width="12" height="24" rx="6" fill="${c}" stroke="#05080f" stroke-opacity=".55" stroke-width="1"/>
      <path d="M-5 -8.6h9M-5 8.6h9" stroke="${tr}" stroke-width="1.7" stroke-opacity=".9"/><rect x="-6.5" y="-12" width="12" height="24" rx="6" fill="url(#ffDome)" opacity=".5"/>
      <path d="M6.5 -3.6q4 3.6 0 7.2" stroke="#dfe4ee" stroke-width="1.6" fill="none"/><circle cx="2" r="6.2" fill="${hel}" stroke="#05080f" stroke-opacity=".6" stroke-width="1"/><path d="M-4 0h11.5" stroke="${st}" stroke-width="2"/><circle cx="2" r="6.2" fill="url(#ffDome)" opacity=".6"/></g>`;
  }
""")
rep("narrow && !full ? 62 : 120", "narrow && !full ? 54 : 120")

# ---------- broadcast replay (canvas) ----------
rep("  return { makeScene, draw, driveChart, drives, screen, overlay, abbr, kits, mount };", "  return { makeScene, draw, driveChart, drives, screen, overlay, abbr, kits, mount };") if "abbr, kits, mount };" in s else None
rep("ctx.fillRect(0, yS - 4 * dpr, W, 4 * dpr); }", """ctx.fillRect(0, yS - 4 * dpr, W, 4 * dpr);
      const rh = Math.max(5 * dpr, yS * 0.13), rw = 150 * dpr, ro = ((cam * ppy * 0.76) % (rw * 2) + rw * 2) % (rw * 2); // ribbon boards along the wall
      for (let i = -1; i * rw - ro < W; i++) { const sd = ((i % 2) + 2) % 2 ? 'away' : 'home', c = g[sd].color || '#444'; ctx.fillStyle = c; ctx.fillRect(i * rw - ro, yS - rh, rw, rh); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(i * rw - ro, yS - rh, rw, rh); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 ${Math.round(rh * 0.72)}px Oswald, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(g[sd].name).toUpperCase(), (i + 0.5) * rw - ro, yS - rh / 2 + dpr * 0.5); }
      if (!st.ez) for (const fx of [0.12, 0.5, 0.88]) { const lg = ctx.createRadialGradient(W * fx, 0, 0, W * fx, 0, H * 0.34); lg.addColorStop(0, 'rgba(255,250,225,.85)'); lg.addColorStop(0.1, 'rgba(255,240,200,.35)'); lg.addColorStop(1, 'rgba(255,235,180,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H * 0.34); } }""")
rep("(x / 5) % 2 ? '#2f7a39' : '#2a6c33'", "(x / 5) % 2 ? '#368848' : '#2c7439'")
rep("ctx.strokeStyle = 'rgba(80,150,255,.95)'; line(S.los, 0, S.los, 53.3, 2.4);", "ctx.strokeStyle = 'rgba(70,150,255,.22)'; line(S.los, 0, S.los, 53.3, 9); ctx.strokeStyle = 'rgba(110,185,255,.98)'; line(S.los, 0, S.los, 53.3, 2.4);")
rep("ctx.strokeStyle = 'rgba(255,214,0,.95)'; line(S.fdX, 0, S.fdX, 53.3, 2.4);", "ctx.strokeStyle = 'rgba(255,214,0,.24)'; line(S.fdX, 0, S.fdX, 53.3, 9); ctx.strokeStyle = 'rgba(255,224,50,.98)'; line(S.fdX, 0, S.fdX, 53.3, 2.4);")
between("      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(px + r * 0.35", "    }\n    // the ball (and its shadow", r"""      figure(ctx, p, px, py, r * 0.74, S, P, w, t, dpr);
""")
rep("  function draw(cv, g, S, t, st) {", r"""  // a player on the TV angle: running legs, arms, pads, number, helmet and facemask, facing the way he moves
  const shade = (c, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return c || '#555'; const n = parseInt(m[1], 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',')})`; };
  function figure(ctx, p, px, py, r, S, P, w, t, dpr) {
    const k = p.k, wh = lum(k.fill) > 0.86, helm = wh ? k.trim : k.fill, pants = wh ? shade(k.trim, -0.1) : '#e8eaef';
    const q = at(p.kf, Math.max(0, t - 0.02)), v = S.toW(q[0], q[1]), a = P(v[0], v[1]), b = P(w[0], w[1]);
    let dx = b[0] - a[0], dy = b[1] - a[1]; const sp = Math.hypot(dx, dy) / r, run = clamp(sp / 0.55, 0, 1);
    if (sp < 0.05) { dx = (p.side === 'o' ? 1 : -1) * S.dir; dy = 0; } else { const n = Math.hypot(dx, dy); dx /= n; dy /= n; }
    const sw = Math.sin(t * 46 + (parseInt(p.num, 10) || 0)) * run, sg = dx < 0 ? -1 : 1, hipY = py - r * 1.7, shY = py - r * 3.1, hdY = py - r * 3.95;
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,.36)'; ctx.beginPath(); ctx.ellipse(px + r * 0.5, py + r * 0.1, r * 1.5, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    if (p.hot && t > 0.12) { ctx.strokeStyle = p.side === 'o' ? '#ffe066' : '#ff6b6b'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.ellipse(px, py, r * 1.9, r * 0.75, 0, 0, Math.PI * 2); ctx.stroke(); }
    const leg = (x0, y0, x1, y1, c, l) => { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    for (const s of [-1, 1]) { const f = s * sw, fx = px + s * r * 0.38 + f * r * (0.3 + Math.abs(dx)) * sg, fy = py - Math.max(0, -f) * r * 0.55, kx = (px + s * r * 0.34 + fx) / 2 + Math.max(0, f) * r * 0.25 * sg, ky = (hipY + fy) / 2;
      leg(px + s * r * 0.34, hipY, kx, ky, pants, r * 0.62); leg(kx, ky, fx, fy, '#1b1f2a', r * 0.42); ctx.fillStyle = '#0b0c10'; ctx.beginPath(); ctx.ellipse(fx + sg * r * 0.14, fy, r * 0.36, r * 0.17, 0, 0, Math.PI * 2); ctx.fill(); }
    for (const s of [-1, 1]) { const ax = px + s * r * 0.98, hx = ax - s * sw * r * 0.8 * sg + s * r * 0.08, hy = hipY + r * 0.05 - run * r * 0.45; leg(ax, shY + r * 0.3, (ax + hx) / 2 + s * r * 0.1, (shY + hy) / 2, k.fill, r * 0.52); leg((ax + hx) / 2 + s * r * 0.1, (shY + hy) / 2, hx, hy, '#c99a72', r * 0.34); }
    const gr = ctx.createLinearGradient(px - r, 0, px + r, 0); gr.addColorStop(0, shade(k.fill, 0.14)); gr.addColorStop(1, shade(k.fill, -0.28));
    ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = Math.max(0.6, r * 0.1);
    ctx.beginPath(); ctx.moveTo(px - r * 0.68, hipY + r * 0.1); ctx.lineTo(px + r * 0.68, hipY + r * 0.1); ctx.lineTo(px + r * 1.15, shY + r * 0.35); ctx.quadraticCurveTo(px + r * 1.15, shY - r * 0.25, px + r * 0.55, shY - r * 0.28); ctx.lineTo(px - r * 0.55, shY - r * 0.28); ctx.quadraticCurveTo(px - r * 1.15, shY - r * 0.25, px - r * 1.15, shY + r * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = k.trim; ctx.lineWidth = Math.max(0.7, r * 0.15); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px + s * r * 0.72, shY - r * 0.18); ctx.lineTo(px + s * r * 1.05, shY + r * 0.36); ctx.stroke(); }
    ctx.fillStyle = k.num; ctx.font = `800 ${Math.max(6, Math.round(r * 1.22))}px Oswald, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.num, px, (hipY + shY) / 2 + r * 0.12);
    const hr = r * 0.74; ctx.fillStyle = helm; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = Math.max(0.6, r * 0.1); ctx.beginPath(); ctx.arc(px, hdY, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = wh ? '#fff' : k.trim; ctx.lineWidth = Math.max(0.7, hr * 0.24); ctx.beginPath(); ctx.arc(px, hdY, hr * 0.86, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.beginPath(); ctx.arc(px - hr * 0.3, hdY - hr * 0.4, hr * 0.26, 0, Math.PI * 2); ctx.fill();
    if (dy > -0.75) { const mx = px + dx * hr * 0.62; ctx.strokeStyle = '#d5dae4'; ctx.lineWidth = Math.max(0.7, hr * 0.17); ctx.beginPath(); ctx.moveTo(mx - hr * 0.42, hdY + hr * 0.1); ctx.lineTo(mx + hr * 0.42, hdY + hr * 0.1); ctx.moveTo(mx - hr * 0.36, hdY + hr * 0.46); ctx.lineTo(mx + hr * 0.36, hdY + hr * 0.46); ctx.stroke(); }
    ctx.restore();
  }
  function draw(cv, g, S, t, st) {""")
rep("    { const [bx, by] = P(bw[0], bw[1]), s = SC(bw[1]), h = bt[2] * ppy * 0.55;", """    if (bt[2] > 0.8) { let pv = null; ctx.save(); ctx.lineCap = 'round'; for (let i = 10; i >= 0; i--) { const z = ballAt(S, t - i * 0.01); if (z[2] < 0.6) { pv = null; continue; } const zw = S.toW(z[0], z[1]), zp = P(zw[0], zw[1]), pt = [zp[0], zp[1] - z[2] * ppy * 0.55 - R * 1.6]; if (pv) { ctx.strokeStyle = `rgba(255,236,170,${(0.65 * (1 - i / 10)).toFixed(2)})`; ctx.lineWidth = (3.4 - i * 0.25) * dpr; ctx.beginPath(); ctx.moveTo(pv[0], pv[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke(); } pv = pt; } ctx.restore(); } // throw trail
    { const [bx, by] = P(bw[0], bw[1]), s = SC(bw[1]), h = bt[2] * ppy * 0.55;""")
rep("ctx.ellipse(bx, by - h - R * 0.2, 4.6", "ctx.ellipse(bx + R * 0.35, by - h - R * 1.5 * s, 4.6")

# ---------- team abbreviations ----------
rep("const SP = { 'Ohio St': 'OSU',", "const SP = { Texas: 'TEX', Georgia: 'UGA', Alabama: 'BAMA', Oklahoma: 'OU', Oregon: 'ORE', Florida: 'FLA', Kentucky: 'UK', Nebraska: 'NEB', Miami: 'MIA', Indiana: 'IND', Louisville: 'LOU', Arkansas: 'ARK', Auburn: 'AUB', Missouri: 'MIZZ', Wisconsin: 'WIS', Illinois: 'ILL', Purdue: 'PUR', Maryland: 'MD', Virginia: 'UVA', Houston: 'HOU', Baylor: 'BAY', Kansas: 'KU', Syracuse: 'SYR', California: 'CAL', Washington: 'WASH', Vanderbilt: 'VANDY', Northwestern: 'NU', Cincinnati: 'CIN', Kennesaw: 'KENN', Liberty: 'LIB', Louisiana: 'ULL', Delaware: 'DEL', Hawaii: 'HAW', Wyoming: 'WYO', Nevada: 'NEV', Memphis: 'MEM', Tulsa: 'TLSA', Tulane: 'TUL', Toledo: 'TOL', Buffalo: 'BUFF', 'Ohio St': 'OSU',", s.count("const SP = { 'Ohio St': 'OSU',"))

# ---------- scoreboard ----------
rep("$(s + 'Chip').style.background = g[s].color; $(s + 'Sub')", "$(s + 'Name').dataset.s = typeof NNIBC !== 'undefined' ? NNIBC.abbr(g[s].name) : g[s].name; $('awayPts').closest('.score').style.setProperty(s === 'away' ? '--aw' : '--hm', g[s].color || '#334'); $(s + 'Chip').style.background = g[s].color; $(s + 'Sub')")
css = """<style>/*VISCSS*/
#game .score{position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,0) 46%,rgba(0,0,0,.3)),linear-gradient(100deg,color-mix(in srgb,var(--aw,#234) 82%,#05080f) 0 31%,#0a101d 31.3% 68.7%,color-mix(in srgb,var(--hm,#432) 82%,#05080f) 69% 100%);border-color:rgba(255,255,255,.2)}
#game .score .chip{display:none}
#game .score .tname{color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.65)}
#game .score .tsub{color:rgba(255,255,255,.88);text-shadow:0 1px 2px rgba(0,0,0,.7)}
@media (max-width:620px){#game .score .tname{font-size:0;line-height:1}#game .score .tname::after{content:attr(data-s);font-size:25px;font-weight:800;letter-spacing:.03em}#game .score{padding:12px 10px}}
#ffBox{border-color:rgba(255,255,255,.22);box-shadow:0 10px 30px rgba(0,0,0,.55)}
</style>
"""
i = s.index('</head>') if '</head>' in s else s.index('<body'); s = s[:i] + css + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('vis applied', p)
