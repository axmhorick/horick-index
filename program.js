(function () { if (document.getElementById('pg-css')) return; const st = document.createElement('style'); st.id = 'pg-css'; st.textContent = "/* ---- \ud83d\udcd6 Game programs ---- */\n.pg-back { align-items: flex-start; }\n.pg { width: min(720px, 100%); margin: 0 auto; font-family: 'Libre Caslon Text', Georgia, serif; color: var(--ink); }\n.pg-bar { position: sticky; top: 0; z-index: 2; display: flex; justify-content: flex-end; gap: 8px; padding: 8px 0; }\n.pg-body { display: flex; flex-direction: column; gap: 16px; padding: 0 0 24px; background: transparent; }\n.pg-page { background: var(--paper); color: var(--ink); border: 3px solid var(--ink); outline: 1px solid var(--ink); outline-offset: -8px; padding: clamp(16px, 4vw, 28px); display: flex; flex-direction: column; gap: 12px; box-shadow: 0 6px 22px rgba(0,0,0,.35); text-align: left; }\n.pg-page *, .pg-page *::before { box-sizing: border-box; }\n.pg-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font: 700 12px/1.2 Oswald, Arial Narrow, sans-serif; letter-spacing: .16em; text-transform: uppercase; }\n.pg-price { width: 46px; height: 46px; flex: none; border-radius: 50%; border: 2px solid var(--ink); display: flex; align-items: center; justify-content: center; font: 400 16px/1 'Alfa Slab One', Georgia, serif; letter-spacing: 0; }\n.pg-eyebrow { text-align: center; font: 500 13px/1.2 Oswald, Arial Narrow, sans-serif; letter-spacing: .3em; text-transform: uppercase; }\n.pg-title { margin: 0; text-align: center; font-weight: 400; line-height: .98; letter-spacing: .01em; }\n.pg-hero { position: relative; border: 3px solid; aspect-ratio: 560 / 250; overflow: hidden; }\n.pg-hero svg { position: absolute; inset: 0; width: 100%; height: 100%; }\n.pg-quip { text-align: center; font: italic 15px/1.45 'Libre Caslon Text', Georgia, serif; padding: 0 6px; }\n.pg-ptw { display: flex; flex-direction: column; gap: 1px; padding: 5px 0; border-bottom: 1px dotted var(--ink); } .pg-ptw b { font: 400 16px/1.2 'Alfa Slab One', Georgia, serif; } .pg-ptw span { font: 500 11.5px/1.3 Oswald, Arial Narrow, sans-serif; letter-spacing: .08em; text-transform: uppercase; } .pg-ptw i { font-size: 12.5px; }\n.pg-tag { position: absolute; left: 12px; bottom: 10px; padding: 3px 9px; border: 2px solid; font: italic 13px/1.3 'Libre Caslon Text', Georgia, serif; max-width: calc(100% - 24px); }\n.pg-final { position: absolute; right: 10px; top: 10px; padding: 6px 10px; background: #b3261e; color: #fff; font: 700 14px/1.1 Oswald, Arial Narrow, sans-serif; letter-spacing: .08em; transform: rotate(3deg); border: 2px solid #fff; }\n.pg-vs { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 12px; text-align: center; }\n.pg-tn { font: 400 clamp(19px, 4.4vw, 26px)/1.05 'Alfa Slab One', Georgia, serif; }\n.pg-tr { margin-top: 3px; font: 500 11.5px/1.3 Oswald, Arial Narrow, sans-serif; letter-spacing: .14em; text-transform: uppercase; }\n.pg-at { font: italic 24px/1 'Libre Caslon Text', Georgia, serif; }\n.pg-info { border-top: 2px solid var(--ink); border-bottom: 2px solid var(--ink); padding: 8px 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; font: 700 12.5px/1.3 Oswald, Arial Narrow, sans-serif; letter-spacing: .1em; text-transform: uppercase; }\n.pg-line-note { text-align: center; font: italic 14px/1.4 'Libre Caslon Text', Georgia, serif; }\n.pg-foot { display: flex; justify-content: space-between; gap: 8px; font: italic 11px/1.3 'Libre Caslon Text', Georgia, serif; }\n.pg-ph { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 3px double var(--ink); padding-bottom: 6px; }\n.pg-ph h3 { margin: 0; font: 400 clamp(28px, 6vw, 40px)/1 'Alfa Slab One', Georgia, serif; }\n.pg-ph span, .pg-sub { font: 700 11.5px/1.3 Oswald, Arial Narrow, sans-serif; letter-spacing: .2em; text-transform: uppercase; }\n.pg-sub { margin-top: 4px; }\n.pg-score { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; text-align: center; gap: 8px; }\n.pg-score b { display: block; font: 400 clamp(44px, 11vw, 64px)/1 'Alfa Slab One', Georgia, serif; }\n.pg-score span { font: 500 12px/1.2 Oswald, Arial Narrow, sans-serif; letter-spacing: .12em; text-transform: uppercase; }\n.pg-dash { font: italic 15px/1 'Libre Caslon Text', Georgia, serif; }\n.pg-wpl { display: flex; justify-content: space-between; gap: 10px; font: 500 12.5px/1.2 Oswald, Arial Narrow, sans-serif; letter-spacing: .06em; text-transform: uppercase; } .pg-wpl b { font: 400 18px/1 'Alfa Slab One', Georgia, serif; letter-spacing: 0; }\n.pg-wp { display: flex; height: 18px; border: 2px solid var(--ink); font: 700 13px/26px Oswald, Arial Narrow, sans-serif; }\n.pg-wp div { text-align: center; overflow: hidden; white-space: nowrap; min-width: 0; }\n.pg-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px 18px; }\n.pg-kv, .pg-tape, .pg-lu { width: 100%; border-collapse: collapse; font-size: 13.5px; }\n.pg-kv td { padding: 5px 0; border-bottom: 1px solid var(--ink); vertical-align: top; } .pg-kv td:first-child { width: 42%; padding-right: 8px; }\n.pg-kv i, .pg-tape i { font-size: 11.5px; }\n.pg-res.w { color: #1f6b35; } .pg-res.l { color: #b3261e; }\n.pg-tape th { font: 400 18px/1.2 'Alfa Slab One', Georgia, serif; padding: 4px 2px 6px; border-bottom: 2px solid var(--ink); text-align: center; }\n.pg-tape td { padding: 5px 2px; border-bottom: 1px solid var(--ink); text-align: center; } .pg-tape td:first-child { text-align: left; width: 44%; }\n.pg-edge { font-weight: 700; } .pg-sm { font-size: 12px; line-height: 1.4; }\n.pg-cap { font: italic 11.5px/1.4 'Libre Caslon Text', Georgia, serif; }\n.pg-unit { display: flex; flex-direction: column; gap: 2px; padding: 6px 0; border-bottom: 1px solid var(--ink); font-size: 13.5px; } .pg-unit span { font-style: italic; font-size: 12.5px; }\n.pg-box { border: 2px solid var(--ink); padding: 10px 14px; } .pg-box p { margin: 4px 0 0; font-size: 13.5px; line-height: 1.5; }\n.pg-th { font: 400 17px/1.2 'Alfa Slab One', Georgia, serif; margin-bottom: 4px; }\n.pg-form { display: flex; gap: 6px; flex-wrap: wrap; }\n.pg-g { flex: 1 1 0; min-width: 60px; border: 2px solid var(--ink); padding: 4px; text-align: center; display: flex; flex-direction: column; gap: 1px; font-size: 11px; line-height: 1.2; }\n.pg-g b { font: 400 18px/1 'Alfa Slab One', Georgia, serif; } .pg-g.w b { color: #1f6b35; } .pg-g.l b { color: #b3261e; } .pg-g i { font-style: normal; font-weight: 700; }\n.pg-inj { font-size: 13px; line-height: 1.45; padding: 2px 0; } .pg-inj b { font-family: Oswald, Arial Narrow, sans-serif; font-weight: 700; margin-right: 2px; }\n.pg-st { font: 700 10.5px/1 Oswald, Arial Narrow, sans-serif; letter-spacing: .08em; text-transform: uppercase; padding: 2px 5px; border: 1px solid currentColor; } .pg-st.out { color: #b3261e; }\n.pg-lh { padding: 7px 10px; font: 400 19px/1 'Alfa Slab One', Georgia, serif; }\n.pg-lu td { padding: 2px 4px 2px 0; font-size: 12.5px; line-height: 1.3; } .pg-lu td:first-child { width: 30px; text-align: right; padding-right: 8px; font: 700 12.5px Oswald, Arial Narrow, sans-serif; } .pg-lu td:nth-child(2) { width: 50px; font: 500 12px Oswald, Arial Narrow, sans-serif; letter-spacing: .05em; }\n.pg-q { color: #b3261e; font-size: 10.5px; }\n.pg-pff { display: inline-block; padding: 0 4px; border-radius: 3px; background: #1e407c; color: #fff; font: 600 10.5px/15px system-ui, sans-serif; }\n.pg-src { font: italic 10.5px/1.4 'Libre Caslon Text', Georgia, serif; border-top: 1px solid var(--ink); padding-top: 6px; }\n.pg-top span:nth-child(2) { white-space: nowrap; }\n@media (max-width: 520px) { .pg-top { font-size: 9.5px; letter-spacing: .06em; } .pg-info { font-size: 11px; } .pg-tape td, .pg-kv td { font-size: 12.5px; } }\n"; document.head.append(st); })();
// ---- CFP quarterfinal bowl names (Dec 22; tools/programs/qf_patch.py) ----
const PG_QF = {"Miami|Utah": "🏆 CFP Quarterfinal · Fiesta Bowl", "Iowa|Notre Dame": "🏆 CFP Quarterfinal · Cotton Bowl", "BYU|Georgia": "🏆 CFP Quarterfinal · Peach Bowl", "Texas|Wake Forest": "🏆 CFP Quarterfinal · Rose Bowl"};
try { if (typeof BOWLS === 'object' && BOWLS) for (const [k, v] of Object.entries(PG_QF)) if (!BOWLS[k] || !/Bowl/.test(BOWLS[k])) BOWLS[k] = v; } catch (e) {}

// ---- 📖 Game programs (Dec 8): a vintage souvenir program for every game, replacing the breakdown and retro TV view ----
// Pages: cover (unique art per bowl/playoff site from program_art.js, else a stadium scene in the home team's colors),
// the projection and the line, tale of the tape, scouting report (form, absences, bowl factors, press box notes),
// starting lineups. On the private page it also shows PFF efficiency and player grades when that data is present.
function pgEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function pgName(t) { const A = window.PROGRAM_ART; const n = A && A.names && A.names[t]; return n ? n[0] : String(t).replace(/\bSt\.$/, 'State').replace(/\bSt\. /, 'State ').replace(/^N\. /, 'North ').replace(/^S\. /, 'South ').replace(/^W\. /, 'West '); }
function pgNick(t) { const A = window.PROGRAM_ART; const n = A && A.names && A.names[t]; return n ? n[1] : ''; }
function pgLum(h) { h = String(h || '#777').replace('#', ''); if (h.length !== 6) return 0.2; const f = (i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(0) + 0.7152 * f(2) + 0.0722 * f(4); }
function pgMix(h, t, w) { h = h.replace('#', ''); t = t.replace('#', ''); let o = '#'; for (let i = 0; i < 6; i += 2) o += Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - w) + parseInt(t.slice(i, i + 2), 16) * w).toString(16).padStart(2, '0'); return o; }
function pgDark(c) { c = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#555555'; let n = 0; while (pgLum(c) > 0.12 && n++ < 12) c = pgMix(c, '#000000', 0.15); return c; }
const PG_TEXT2 = { 'N. Carolina': '#13294B', 'Iowa': '#111111', 'Missouri': '#111111', 'Army': '#111111', 'Purdue': '#111111', 'Vanderbilt': '#111111', 'Colorado': '#111111', 'UCF': '#111111', 'App. St.': '#111111', 'Kennesaw': '#111111', 'So. Miss': '#111111', 'Notre Dame': '#0C2340', 'Ga. Tech': '#003057', 'Wyoming': '#492F24', 'California': '#003262', 'Pittsburgh': '#003594', 'W. Virginia': '#002855', 'Michigan': '#00274C', 'Toledo': '#15397F', 'Kent St.': '#002664', 'Navy': '#00205B', 'Oregon': '#154733', 'San Jose St.': '#0055A2', 'Marshall': '#00B140', 'Tulane': '#006747' };
function pgText(t, c) { // team color for text on cream: keep the hue, darken only as far as big type needs
  c = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#555555';
  if (PG_TEXT2[t] && pgLum(c) > 0.3) return PG_TEXT2[t];
  if (pgLum(c) > 0.45) return PG_TEXT2[t] || '#1B1B1B';
  let n = 0; while (pgLum(c) > 0.2 && n++ < 12) c = pgMix(c, '#000000', 0.08); return c;
}
function pgOn(c) { return pgLum(c) > 0.35 ? '#141414' : '#F4EEE2'; }
function pgOrd(n) { n = Math.round(+n); if (!n) return '—'; const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
let pgArtLoad = null;
function pgLoadArt() {
  if (window.PROGRAM_ART) return Promise.resolve();
  if (pgArtLoad) return pgArtLoad;
  pgArtLoad = new Promise((res) => { const s = document.createElement('script'); s.src = (/\/private\//.test(location.pathname) ? '../' : '') + 'program_art.js?v=' + Math.floor(Date.now() / 3e5); s.onload = res; s.onerror = res; document.head.append(s); setTimeout(res, 2500); });
  return pgArtLoad;
}
function pgFonts(extra) {
  const fam = ['Alfa+Slab+One', 'Oswald:wght@500;700', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'];
  if (extra && extra !== 'Alfa Slab One') fam.push(extra.replace(/ /g, '+'));
  const href = 'https://fonts.googleapis.com/css2?' + fam.map((f) => 'family=' + f).join('&') + '&display=swap';
  if (document.querySelector(`link[data-pg="${href}"]`)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.pg = href; document.head.append(l);
}
function pgStadiumArt(bg, p, k, a, c) { // default cover: a stadium under the lights in both teams' colors
  let s = `<rect x="0" y="0" width="560" height="250" fill="${bg}"></rect>`;
  for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 97) % 560}" cy="${(i * 53) % 90 + 8}" r="${i % 3 ? 1.6 : 2.4}" fill="${p}" opacity="0.7"></circle>`;
  for (const x of [70, 490]) { s += `<path d="M${x} 250 V70" stroke="${p}" stroke-width="5"></path><rect x="${x - 26}" y="44" width="52" height="30" rx="3" fill="${k}" stroke="${p}" stroke-width="2"></rect>`; for (let j = 0; j < 8; j++) s += `<circle cx="${x - 18 + (j % 4) * 12}" cy="${52 + Math.floor(j / 4) * 12}" r="4" fill="${c}"></circle>`; s += `<path d="M${x - 26} 74 L${x - 110} 250 H${x + 110} L${x + 26} 74 z" fill="${c}" opacity="0.08"></path>`; }
  s += `<path d="M0 150 Q280 96 560 150 V250 H0 z" fill="${k}"></path>`;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) { const x = 6 + i * 12.2 + (r % 2) * 6, y = 140 - 26 * Math.sin(Math.PI * x / 560) + r * 11 + 14; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${(i + r) % 3 === 0 ? a : (i + r) % 3 === 1 ? p : c}" opacity="0.85"></circle>`; }
  s += `<path d="M30 250 L90 196 H470 L530 250 z" fill="#2f6b3a"></path>`;
  for (let i = 0; i <= 10; i++) { const t = i / 10; s += `<path d="M${90 + 380 * t} 196 L${30 + 500 * t} 250" stroke="#f4efe2" stroke-width="${i === 5 ? 2.5 : 1.2}" opacity="0.8"></path>`; }
  s += `<path d="M130 92 l40 10 l-40 10 z" fill="${a}"></path><path d="M130 92 V124" stroke="${p}" stroke-width="2"></path><path d="M430 92 l-40 10 l40 10 z" fill="${c}"></path><path d="M430 92 V124" stroke="${p}" stroke-width="2"></path>`;
  return s;
}
function pgMascots(r, th) {
  const A = window.PROGRAM_ART || {}, G = A.glyphs, N = A.names || {}; if (!G || th.scene === 'none') return '';
  const gl = (t) => G[(N[t] || [])[2]] || G.ball, col = (t) => { const c = igColor(t); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#777777'; };
  const fill = (svg, c) => svg.replace(/\{C\}/g, c).replace(/\{K\}/g, '#161412').replace(/\{P\}/g, '#F4EEE2');
  // put a mascot with its center at (x, y): size s, turned rot degrees, facing left if fl
  const halo = (svg) => svg.replace(/\{[CKP]\}/g, '#F4EEE2').replace(/stroke-width="[\d.]+"/g, 'stroke-width="10"').replace(/opacity="[\d.]+"/g, '');
  const put = (t, x, y, s, rot, fl) => { s *= 1.12; return `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${fl ? -s : s} ${s}) translate(-60 -45)"><g opacity=".92">${halo(gl(t))}</g>${fill(gl(t), col(t))}</g>`; };
  const P = '#F4EEE2', K = '#161412';
  const sh = (x, w, y) => `<ellipse cx="${x}" cy="${y || 238}" rx="${w}" ry="5" fill="#000" opacity=".25"></ellipse>`;
  const ball = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || -20})"><ellipse rx="15" ry="9" fill="#7a4b2a" stroke="${K}" stroke-width="2"></ellipse><path d="M-6 0 h12 M-3 -3 v6 M0 -3 v6 M3 -3 v6" stroke="${P}" stroke-width="1.6"></path></g>`;
  const speed = (x, y, dir) => [0, 12, 24].map((d, i) => `<path d="M${x} ${y + d} h${dir * (34 - i * 8)}" stroke="${P}" stroke-width="3" stroke-linecap="round" opacity=".85"></path>`).join('');
  const bang = (x, y) => `<path d="M${x} ${y} l3 -20 h6 l-3 20 z" fill="${P}" stroke="${K}" stroke-width="1.5"></path><circle cx="${x + 1.5}" cy="${y + 7}" r="3" fill="${P}" stroke="${K}" stroke-width="1.5"></circle>`;
  const stars = (x, y) => [[-18, 0], [0, -10], [18, 0]].map(([dx, dy]) => `<path d="M${x + dx} ${y + dy - 7} l2 5 h5 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 h5 z" fill="#F2C14E" stroke="${K}" stroke-width="1"></path>`).join('') + `<ellipse cx="${x}" cy="${y}" rx="26" ry="8" fill="none" stroke="${P}" stroke-width="1.5" stroke-dasharray="4 4"></ellipse>`;
  const puff = (x, y) => [0, 1, 2].map((i) => `<circle cx="${x + i * 10}" cy="${y - (i % 2) * 6}" r="${7 - i}" fill="${P}" opacity=".7"></circle>`).join('');
  if (String(th.scene || '').startsWith('chase:')) {
    const ch = G[th.scene.slice(6)] || G.gator;
    return sh(100, 34) + sh(210, 34) + sh(480, 60) + put(r.away, 100, 200, 0.72, -6, true) + put(r.home, 212, 196, 0.72, 4, true) + speed(150, 182, 1) + speed(262, 178, 1) + bang(92, 150) + bang(206, 146)
      + `<g transform="translate(556 122) scale(-1.15 1.15)">${fill(ch, '#5E8C3A')}</g>`;
  }
  const sp = +r.home_spread || 0, fav = sp <= 0 ? r.home : r.away, dog = fav === r.home ? r.away : r.home;
  let h = 0; for (const c of r.away + '|' + r.home + '|' + (r.week || '')) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const ACTS = ['leap', 'chase', 'faceoff', 'carry'];
  const act = ACTS.includes(th.act) ? th.act : ACTS[h % ACTS.length];
  let out = '';
  if (act === 'leap') out = sh(240, 50) + put(dog, 240, 214, 0.9, 168) + stars(232, 168) + put(fav, 350, 100, 0.95, -22, true) + ball(302, 96, -30) + speed(400, 86, 1);
  else if (act === 'tug') { const mid = fav === r.away ? 250 : 310; out = sh(110, 40) + sh(450, 40) + `<path d="M130 196 Q${mid} 210 430 196" stroke="#C9A66B" stroke-width="6" fill="none"></path><path d="M${mid} 204 l-6 18 h12 z" fill="#C8102E"></path>` + put(r.away, 104, 188, 0.85, -16) + put(r.home, 456, 188, 0.85, 16, true) + puff(150, 232) + puff(390, 232) + bang(280, 150); }
  else if (act === 'chase') out = sh(160, 36) + sh(390, 40) + put(dog, 160, 194, 0.78, -8, true) + bang(150, 140) + speed(210, 180, 1) + put(fav, 390, 190, 0.9, 6, true) + speed(450, 178, 1) + puff(470, 232);
  else if (act === 'faceoff') out = sh(222, 40) + sh(338, 40) + put(r.away, 222, 192, 0.9, 6) + put(r.home, 338, 192, 0.9, -6, true) + `<path d="M280 112 l-12 26 h10 l-8 24 l22 -32 h-11 l9 -18 z" fill="#F2C14E" stroke="${K}" stroke-width="1.5"></path><path d="M196 150 q-4 8 0 12 q4 -4 0 -12 M364 150 q-4 8 0 12 q4 -4 0 -12" fill="#9fd3ff" stroke="${K}" stroke-width="1"></path>`;
  else if (act === 'carry') out = `<path d="M500 240 V150 M476 150 h48 M476 150 v-50 M524 150 v-50" stroke="#F2C14E" stroke-width="6" fill="none"></path>` + sh(380, 40) + sh(210, 50) + put(fav, 380, 188, 0.9, -4) + ball(420, 180, 20) + speed(330, 176, -1) + put(dog, 210, 212, 0.9, 24) + `<path d="M262 228 q10 -10 22 -4 M256 236 q12 -6 22 0" stroke="${P}" stroke-width="2.5" fill="none"></path>`;
  else if (act === 'seesaw') out = `<path d="M262 238 l18 -30 l18 30 z" fill="#8a5a2b" stroke="${K}" stroke-width="2"></path><path d="M110 166 L450 226" stroke="#C9A66B" stroke-width="10" stroke-linecap="round"></path>` + put(fav, 420, 186, 1.0, 10, true) + put(dog, 150, 108, 0.75, -24) + bang(206, 92) + puff(470, 234);
  else out = sh(280, 80) + put(dog, 250, 214, 0.85, 172) + put(fav, 300, 168, 0.9, -8) + ball(350, 140, -40) + stars(250, 180) + `<path d="M360 120 l8 -14 M372 126 l14 -8 M374 140 h14" stroke="${P}" stroke-width="3" stroke-linecap="round"></path>`;
  return (h >> 3) % 2 ? `<g transform="translate(560 0) scale(-1 1)">${out}</g>` : out;
}
function pgTrophyArt(bg, p, k, a, c) {
  return pgStadiumArt(bg, p, k, a, c) + `<g transform="translate(280 128)"><path d="M-40 -70 h80 v18 q0 46 -40 54 q-40 -8 -40 -54 z" fill="#D4AF37" stroke="${k}" stroke-width="3"></path><path d="M-40 -60 q-26 0 -26 20 q0 22 30 26 M40 -60 q26 0 26 20 q0 22 -30 26" stroke="#D4AF37" stroke-width="6" fill="none"></path><rect x="-8" y="2" width="16" height="22" fill="#D4AF37"></rect><rect x="-30" y="24" width="60" height="14" rx="2" fill="#D4AF37" stroke="${k}" stroke-width="2"></rect></g>`;
}
function pgTheme(r) {
  const A = window.PROGRAM_ART || {}, bw = bowlFor(r) || '';
  const mt = bw && (A.match || []).find(([n]) => bw.includes(n));
  const key = mt ? mt[1] : /CFP/.test(bw) ? 'CFP@' + r.home : bw;
  const art = A.games && A.games[key];
  if (art) return Object.assign({ key }, art);
  const tp = trophyFor(r), hc = igColor(r.home), ac = igColor(r.away);
  const panel = pgDark(hc), FONTS = ['Alfa Slab One', 'Abril Fatface', 'Ultra', 'Bowlby One SC', 'Holtwood One SC', 'Shrikhand', 'Rye', 'Bungee'];
  let hsh = 0; for (const ch of r.home + r.away) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  const stl = ok('stadiums'), sr = stl && (stl.find((x) => x.team === `${r.away}@${r.home}`) || (+r.neutral ? null : stl.find((x) => x.team === r.home)));
  const venue = sr ? sr.stadium : '';
  const lines = tp ? tp.name.replace(/\s*\(.*\)/, '').toUpperCase().split(/\s+/) : bw ? bw.replace(/^🏆\s*/, '').toUpperCase().split(/\s+/) : (venue ? venue.toUpperCase().split(/\s+/) : [pgName(r.home).toUpperCase()]);
  const ln = []; for (const w of lines) { if (ln.length && (ln[ln.length - 1] + ' ' + w).length <= 12) ln[ln.length - 1] += ' ' + w; else ln.push(w); }
  const nk = (t) => (pgNick(t) || pgName(t)).toUpperCase(), HN = nk(r.home), AN = nk(r.away), sp = +r.home_spread || 0;
  const HEADS = [[AN, 'AT THE GATES'], ['HOME SWEET', 'HOME'], [AN + ' VS.', HN], ['SATURDAY', 'SHOWDOWN'], ['STAND YOUR', 'GROUND'], ['NO PLACE', 'LIKE HOME']];
  const fav = sp < 0 ? r.home : r.away, dog = sp < 0 ? r.away : r.home, Rk = ok('rankings') || [], rk = (t) => +((Rk.find((x) => x.team === t) || {}).rank || 99);
  const QUIPS = Math.abs(sp) >= 17 ? [`${pgName(fav)} is favored by ${Math.abs(sp)}. ${pgName(dog)} has taped that number to the locker room wall.`, `The line is ${Math.abs(sp)} points. The ${pgNick(dog) || pgName(dog)} have never been great at math.`]
    : Math.abs(sp) <= 3 ? [`The line says coin flip. The ${pgNick(r.home) || pgName(r.home)} say home cooking.`, `Vegas couldn't pick a side. Neither could the ${pgNick(r.away) || pgName(r.away)}' travel agent.`]
    : rk(r.home) <= 25 && rk(r.away) <= 25 ? ['Two top-25 teams, one afternoon, zero excuses.', 'Clear your Saturday: this one has playoff fingerprints all over it.']
    : [`The ${pgNick(r.away) || pgName(r.away)} come to town. The ${pgNick(r.home) || pgName(r.home)} plan to be lousy hosts.`, `${pgName(r.home)} would like ${pgName(r.away)} to enjoy the visit, the pregame meal and absolutely nothing else.`];
  const lines2 = tp ? ln.slice(0, 3) : HEADS[hsh % HEADS.length].filter(Boolean);
  return { key: '', scene: 'face', lines: lines2, eyebrow: tp ? `${tp.emoji} ${tp.name.replace(/\s*\(.*\)/, '')} · Week ${r.week}` : bw ? 'The ' + (r.date || '').slice(0, 4) + ' ' + bw.replace(/^🏆\s*/, '') : `Week ${r.week}${venue ? ' · ' + venue : ''}`, font: FONTS[hsh % FONTS.length], pal: ['#F3EADA', panel, '#161412', pgDark(ac), pgLum(hc) > 0.12 ? hc : pgMix(hc, '#ffffff', 0.35)], tag: tp ? `${tp.name.replace(/\s*\(.*\)/, '')} on the line. ${QUIPS[hsh % QUIPS.length]}` : QUIPS[hsh % QUIPS.length], city: '', venue, svg: (tp ? pgTrophyArt : pgStadiumArt)(panel, '#F3EADA', '#161412', igColor(r.away), pgLum(hc) > 0.12 ? hc : pgMix(hc, '#ffffff', 0.35)) };
}
const PG_W = { 'Alfa Slab One': 0.72, 'Abril Fatface': 0.56, 'Rye': 0.8, 'Bowlby One SC': 0.82, 'Righteous': 0.6, 'Monoton': 1.02, 'Bungee': 0.74, 'Ultra': 0.84, 'Holtwood One SC': 1.0, 'Shrikhand': 0.68, 'Pirata One': 0.5 };
function pgBuild(r) {
  const e = pgEsc, D = window.__DATA__ || {};
  const R = ok('rankings') || [], S = ok('stats') || [];
  const A = R.find((x) => x.team === r.away) || {}, H = R.find((x) => x.team === r.home) || {};
  const SA = S.find((x) => x.team === r.away) || {}, SH = S.find((x) => x.team === r.home) || {};
  const th = pgTheme(r); pgFonts(th.font);
  const [paper, panel, ink, acc] = th.pal;
  const fx = (t) => { const c = igColor(t); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#777777'; };
  let caF = fx(r.away), chF = fx(r.home); { const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const a1 = rgb(caF), b1 = rgb(chF); if (Math.hypot(a1[0] - b1[0], a1[1] - b1[1], a1[2] - b1[2]) < 70) chF = pgMix(chF, '#ffffff', 0.45); }
  const ca = pgText(r.away, caF), ch = pgText(r.home, chF);
  const accT = pgLum(acc) < 0.3 ? acc : ink, hdr = pgLum(panel) < 0.2 ? panel : ink;
  const final = !!(r.result && r.away_pts !== '');
  const bw = bowlFor(r), tp = trophyFor(r);
  const stl = ok('stadiums'), sr = stl && (stl.find((x) => x.team === `${r.away}@${r.home}`) || (+r.neutral ? null : stl.find((x) => x.team === r.home)));
  const venue = th.venue || (sr ? sr.stadium : '');
  const where = th.city ? (venue && (venue + th.city).length < 30 ? `${venue} · ${th.city}` : th.city) : (venue || (+r.neutral ? 'Neutral site' : pgName(r.home)));
  const tvl = ok('tv'), tv = tvl && tvl.find((x) => x.away === r.away && x.home === r.home && String(x.week) === String(r.week));
  const dt = r.date ? new Date(r.date + 'T12:00:00') : null;
  const dateL = dt ? dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Week ' + r.week;
  const kick = String(r.kickoff || '').replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+/, '').replace(/\s*ET$/, '').replace(/\bAM\b/, 'A.M.').replace(/\bPM\b/, 'P.M.');
  const longest = Math.max(...th.lines.map((l) => l.length)), size = Math.min(84, Math.floor(560 / (longest * (PG_W[th.font] || 0.8))));
  const rec = (T) => String(T.record || '').replace('-', '–');
  const seed = (t) => { const c = cfpRank(t); return c ? ` · CFP No. ${c}` : ''; };

  // ---- page 1: cover
  let stamp = '';
  if (final) stamp = `<div class="pg-final">FINAL · ${e(pgName(r.away))} ${e(r.away_pts)} – ${e(pgName(r.home))} ${e(r.home_pts)}</div>`;
  const side = (t, T, c) => `<div><div class="pg-tn" style="color:${c}">${e(pgName(t).toUpperCase())}</div><div class="pg-tr">${e((pgNick(t) || '').toUpperCase())}${pgNick(t) ? ' · ' : ''}${e(rec(T))} · Index No. ${e(T.rank || '—')}${e(seed(t))}</div></div>`;
  const cover = `<section class="pg-page pg-cover">
    <div class="pg-top"><span>${e(bw ? 'Bowl season' : 'Week ' + r.week)} · ${e(String((+(r.date || '').slice(0, 4) || 0) - ((r.date || '').slice(5, 7) <= '06' ? 1 : 0) || ''))}</span><span style="color:${accT}">★ Souvenir Program ★</span><span class="pg-price">$5</span></div>
    <div class="pg-eyebrow">${e(th.eyebrow || '')}</div>
    <h2 class="pg-title" style="font-family:'${e(th.font)}',serif;font-size:min(${size}px, ${(size / 6.2).toFixed(1)}vw);color:${pgLum(panel) < 0.12 ? panel : accT}">${th.lines.map(e).join('<br>')}</h2>
    <div class="pg-hero" style="background:${panel};border-color:${ink}"><svg aria-hidden="true" viewBox="0 0 560 250" preserveAspectRatio="xMidYMax slice">${th.svg || ''}${pgMascots(r, th)}</svg>${stamp}</div>
    ${th.tag ? `<div class="pg-quip">${e(th.tag)}</div>` : ''}
    <div class="pg-vs">${side(r.away, A, ca)}<div class="pg-at" style="color:${accT}">${+r.neutral ? 'vs.' : 'at'}</div>${side(r.home, H, ch)}</div>
    <div class="pg-info"><span>${e(dateL)}</span><span style="color:${accT}">Kickoff ${e(kick)} ET</span><span>${e(where)}</span></div>
    ${tp ? `<div class="pg-line-note">${e(tp.emoji)} ${e(tp.name)} on the line</div>` : ''}
    <div class="pg-foot"><span>Published by The No Name Index</span><span>An unofficial fan publication</span></div>
  </section>`;

  // ---- page 2: the projection
  const ml = +r.model_line, pH = igPhi(ml / 14), pA = 1 - pH;
  const sp = +r.home_spread, vf = sp < 0 ? `${pgName(r.home)} −${Math.abs(sp)}` : sp > 0 ? `${pgName(r.away)} −${sp}` : 'Pick’em';
  const hf = ml > 0 ? `${pgName(r.home)} −${Math.abs(ml).toFixed(1)}` : ml < 0 ? `${pgName(r.away)} −${Math.abs(ml).toFixed(1)}` : 'Even';
  const res = (x) => x ? ` · <b class="pg-res ${x === 'win' ? 'w' : x === 'loss' ? 'l' : ''}">${e(String(x).toUpperCase())}</b>` : '';
  const rows2 = [['Vegas line', e(vf)], ['Index line', e(hf)], ['Spread pick', `<b>${e(r.pick || '—')}</b> <i>${Math.abs(+r.edge || 0).toFixed(1)} pts</i>${res(r.result)}`],
    ['Over/under', `${e(r.total || '—')} <i>(model ${(+r.model_total || 0).toFixed(1)})</i>`], ['Total pick', `<b>${e(r.total_pick || '—')}</b>${r.total_edge !== '' && r.total_edge != null ? ` <i>${Math.abs(+r.total_edge).toFixed(1)} pts</i>` : ''}${res(r.total_result)}`]];
  for (const x of ttRows(r)) rows2.push([`${pgName(x.team)} team total <i>(model ${x.model.toFixed(1)})</i>`, `<b>${e(x.pick)}</b> <i>${Math.abs(x.edge).toFixed(1)} pts</i>${res(x.res)}`]);
  rows2.push(['Home field', +r.neutral ? 'Neutral site' : `${(+r.hfa).toFixed(1)} pts`]);
  const gd = [['Kickoff', kickText(r) + ' ET'], ['Site', (venue || 'Neutral site') + (+r.neutral && venue ? ' (neutral)' : '') + (+r.night ? ' (night)' : '')], ['Weather', igWx(r)]];
  if (tv) { gd.push(['TV', tv.network]); if (tv.announcers) gd.push(['Booth', tv.announcers.replace(/ \((play-by-play|analyst|reporter)\)/g, (m, k) => ({ 'play-by-play': ' (PBP)', analyst: ' (analyst)', reporter: ' (sideline)' })[k])]); }
  if (bw) gd.push([/CFP/.test(bw) ? 'Playoff' : 'Bowl', bw.replace(/^🏆\s*/, '')]);
  const proj = `<section class="pg-page"><div class="pg-ph"><h3 style="color:${hdr}">${final ? 'The Final' : 'The Projection'}</h3><span>Page 2</span></div>
    <div class="pg-score"><div><b style="color:${ca}">${e(final ? r.away_pts : r.model_away_pts)}</b><span>${e(pgName(r.away))}</span></div><div class="pg-dash">${final ? 'Final' : 'Projected'}</div><div><b style="color:${ch}">${e(final ? r.home_pts : r.model_home_pts)}</b><span>${e(pgName(r.home))}</span></div></div>
    ${final ? `<div class="pg-cap">The Index projected ${e(r.model_away_pts)}–${e(r.model_home_pts)}.</div>` : ''}
    <div class="pg-sub">Win probability</div>
    <div class="pg-wpl"><span style="color:${ca}">${e(pgName(r.away))} <b>${Math.round(pA * 100)}%</b></span><span style="color:${ch}"><b>${Math.round(pH * 100)}%</b> ${e(pgName(r.home))}</span></div>
    <div class="pg-wp"><div style="width:${(pA * 100).toFixed(1)}%;background:${caF}"></div><div style="width:${(pH * 100).toFixed(1)}%;background:${chF}"></div></div>
    <div class="pg-two"><div><div class="pg-sub">The line</div><table class="pg-kv">${rows2.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table></div>
    <div><div class="pg-sub">Game day</div><table class="pg-kv">${gd.map(([k, v]) => `<tr><td>${e(k)}</td><td>${e(v)}</td></tr>`).join('')}</table></div></div>
    <div class="pg-cap">Win probability assumes a 14-point standard deviation around the Index line.</div></section>`;

  // ---- page 3: tale of the tape
  const tape = [];
  const tr3 = (lab, a, h, low, fmt) => { if (a === '' || h === '' || a == null || h == null || isNaN(+a) || isNaN(+h)) return; const av = +a, hv = +h, aw = low ? av < hv : av > hv, hw = low ? hv < av : hv > av; tape.push(`<tr><td>${lab}</td><td class="${aw ? 'pg-edge' : ''}">${fmt(av)}</td><td class="${hw ? 'pg-edge' : ''}">${fmt(hv)}</td></tr>`); };
  const rk = (v) => 'No. ' + Math.round(v), o = (v) => pgOrd(v), f0 = (v) => v.toFixed(0), f1 = (v) => v.toFixed(1), f2 = (v) => v.toFixed(2);
  tape.push(`<tr><td>Record</td><td><b>${e(rec(A))}</b></td><td><b>${e(rec(H))}</b></td></tr>`);
  tr3('No Name Index rank', A.rank, H.rank, true, rk);
  if (cfpRank(r.away) || cfpRank(r.home)) tape.push(`<tr><td>CFP ranking</td><td>${cfpRank(r.away) ? 'No. ' + cfpRank(r.away) : '—'}</td><td>${cfpRank(r.home) ? 'No. ' + cfpRank(r.home) : '—'}</td></tr>`);
  tr3('Index rating', A.rating, H.rating, false, (v) => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1));
  tr3('Offense', A.off_rk, H.off_rk, true, o); tr3('Defense', A.def_rk, H.def_rk, true, o); tr3('Special teams', A.st_rk, H.st_rk, true, o);
  tr3('Résumé', A.resume_rk, H.resume_rk, true, o); tr3('Schedule faced', A.sos_rk, H.sos_rk, true, o); tr3('Roster talent', A.talent_rk, H.talent_rk, true, o); tr3('Toughness', A.toughness_rk, H.toughness_rk, true, o);
  if (A.eff_rk || H.eff_rk) { tr3('PFF efficiency', A.eff_rk, H.eff_rk, true, o); tr3('PFF offense EPA/play', A.off_epa, H.off_epa, false, (v) => (v > 0 ? '+' : '') + v.toFixed(3)); tr3('PFF defense EPA/play', A.def_epa, H.def_epa, true, (v) => (v > 0 ? '+' : '') + v.toFixed(3)); }
  tr3('Passing yards/game', SA.pass_ypg, SH.pass_ypg, false, f0); tr3('Rushing yards/carry', SA.rush_ypc, SH.rush_ypc, false, f2);
  tr3('Pass yards allowed/game', SA.pass_ypg_allowed, SH.pass_ypg_allowed, true, f0); tr3('Rush yards/carry allowed', SA.rush_ypc_allowed, SH.rush_ypc_allowed, true, f2);
  if (SA.pass_td !== undefined) tape.push(`<tr><td>TD passes / interceptions</td><td>${e(SA.pass_td)} / ${e(SA.pass_int)}</td><td>${e(SH.pass_td)} / ${e(SH.pass_int)}</td></tr>`);
  tr3('Penalty yards/game', SA.pen_yds_g, SH.pen_yds_g, true, f0);
  const lastT = (s) => String(s || '').replace(/(\d+)-(\d+)/, '$1–$2');
  tape.push(`<tr><td>Last time out</td><td class="pg-sm">${e(lastT(A.last_result))}</td><td class="pg-sm">${e(lastT(H.last_result))}</td></tr>`);
  const unit = (oT, dT, O, Dd) => { const a = +O.off_rk, b = +Dd.def_rk; if (!a || !b) return ''; const adv = a < b ? `${pgName(oT)} offense` : a > b ? `${pgName(dT)} defense` : 'Even'; return `<div class="pg-unit"><b>${e(pgName(oT))} offense (${pgOrd(a)}) vs. ${e(pgName(dT))} defense (${pgOrd(b)})</b><span>Edge: ${e(adv)}${a !== b ? ` by ${Math.abs(a - b)} spots` : ''}</span></div>`; };
  const mtw = (() => { const c = []; for (const [oT, dT, so, sd] of [[r.away, r.home, SA, SH], [r.home, r.away, SH, SA]]) { if (+so.rush_ypc_rk && +sd.rush_ypc_allowed_rk) c.push(['run', oT, dT, +so.rush_ypc_rk, +sd.rush_ypc_allowed_rk, so.rush_ypc, sd.rush_ypc_allowed]); if (+so.pass_ypg_rk && +sd.pass_ypg_allowed_rk) c.push(['pass', oT, dT, +so.pass_ypg_rk, +sd.pass_ypg_allowed_rk, so.pass_ypg, sd.pass_ypg_allowed]); }
    if (!c.length) return ''; let b = c.reduce((x, y) => Math.max(y[3], y[4]) < Math.max(x[3], x[4]) ? y : x);
    if (Math.max(b[3], b[4]) <= 45) return b[0] === 'run' ? `Strength on strength: ${pgName(b[1])}'s ground game (${pgOrd(b[3])}, ${b[5]} yards a carry) against a ${pgName(b[2])} run defense that allows ${b[6]} (${pgOrd(b[4])}).` : `Strength on strength: ${pgName(b[1])}'s passing game (${pgOrd(b[3])}, ${b[5]} yards a game) against a ${pgName(b[2])} pass defense ranked ${pgOrd(b[4])}.`;
    b = c.reduce((x, y) => (y[4] - y[3]) > (x[4] - x[3]) ? y : x);
    return b[0] === 'run' ? `Edge on the ground: ${pgName(b[1])} runs for ${b[5]} yards a carry (${pgOrd(b[3])}), and ${pgName(b[2])} gives up ${b[6]} (${pgOrd(b[4])}).` : `Edge through the air: ${pgName(b[1])} throws for ${b[5]} yards a game (${pgOrd(b[3])}), and ${pgName(b[2])}'s pass defense ranks ${pgOrd(b[4])}.`; })();
  const abA = e(pgName(r.away)), abH = e(pgName(r.home));
  const tapeP = `<section class="pg-page"><div class="pg-ph"><h3 style="color:${hdr}">Tale of the Tape</h3><span>Page 3</span></div>
    <table class="pg-tape"><thead><tr><th></th><th style="color:${ca}">${abA}</th><th style="color:${ch}">${abH}</th></tr></thead><tbody>${tape.join('')}</tbody></table>
    <div class="pg-cap">Bold = the edge. Ranks are among 138 FBS teams.</div>
    <div class="pg-sub">Where it’s won: unit vs. unit</div>${unit(r.away, r.home, A, H)}${unit(r.home, r.away, H, A)}
    ${mtw ? `<div class="pg-box"><div class="pg-sub" style="color:${accT}">Matchup to watch</div><p>${e(mtw)}</p></div>` : ''}</section>`;

  // ---- page 4: scouting report
  const formBox = (t, T, c) => { const g = String(T.form_note || '').split(';').map((s) => s.trim()).filter(Boolean).slice(0, 4).reverse(); const tiles = g.map((x) => { const m = x.match(/^([WL])\s+(vs|at)\s+(.+?)\s+([+-]\d+)$/); return m ? `<div class="pg-g ${m[1] === 'W' ? 'w' : 'l'}"><b>${m[1]}</b><span>${m[2] === 'at' ? '@ ' : ''}${e(m[3])}</span><i>${+m[4] > 0 ? '+' : ''}${e(m[4].replace('+', ''))}</i></div>` : ''; }).join(''); return `<div><div class="pg-th" style="color:${c}">${e(pgName(t))}</div><div class="pg-form">${tiles || '<span class="pg-sm">No recent FBS games.</span>'}</div></div>`; };
  const INJ = ok('injuries') || [];
  const rankSt = (s) => /season/i.test(s) ? 0 : /^out/i.test(s) ? 1 : /doubt/i.test(s) ? 2 : /quest/i.test(s) ? 3 : 4;
  const posRank = { QB: 0, OT: 1, EDGE: 2, WR: 3, CB: 4, DL: 5, IOL: 6, S: 7, LB: 8, TE: 9, RB: 10 };
  const injBox = (t, T, c) => { const L = INJ.filter((x) => x.team === t && !/probable/i.test(x.status)); const key = L.filter((x) => x.starter === '1').sort((a, b) => rankSt(a.status) - rankSt(b.status) || (posRank[a.pos] ?? 11) - (posRank[b.pos] ?? 11)); const rest = L.filter((x) => x.starter !== '1');
    let h = `<div><div class="pg-th" style="color:${c}">${e(pgName(t))}</div>`;
    if (!key.length) h += '<div class="pg-sm">No starters listed out.</div>';
    for (const x of key) { const stt = /opt.?out/i.test(x.injury || '') ? 'Opted out' : /portal/i.test(x.injury || '') ? 'Portal' + (/doubt/i.test(x.status) ? ' (likely out)' : '') : /season/i.test(x.status) ? 'Out for season' : x.status; h += `<div class="pg-inj"><b>${e(x.pos)}</b> ${e(x.player)} <span class="pg-st ${/out/i.test(stt) ? 'out' : ''}">${e(stt)}</span>${+x.games_missed ? `<i> · missed last ${e(x.games_missed)}</i>` : ''}</div>`; }
    if (rest.length) h += `<div class="pg-sm">Also listed: ${e(rest.map((x) => `${x.player} (${x.pos}, ${/season/i.test(x.status) ? 'season' : String(x.status).toLowerCase()})`).join(', '))}.</div>`;
    if (+T.injury_adj) h += `<div class="pg-sm">Rating adjustment for injuries: ${(+T.injury_adj).toFixed(1)} pts.</div>`;
    return h + '</div>'; };
  let bowlF = '';
  if (r.bowl_note) { const byT = {}; String(r.bowl_note).split(';').map((s) => s.trim()).filter(Boolean).forEach((s) => { const i = s.indexOf(':'); if (i > 0) (byT[s.slice(0, i)] = byT[s.slice(0, i)] || []).push(s.slice(i + 1).trim()); });
    const adj = +r.bowl_adj || 0;
    bowlF = `<div class="pg-sub">Bowl factors</div><div class="pg-two">${[[r.away, ca], [r.home, ch]].map(([t, c]) => `<div><div class="pg-th" style="color:${c}">${e(pgName(t))}</div>${(byT[t] || ['None.']).map((n) => `<div class="pg-inj">${e(n.charAt(0).toUpperCase() + n.slice(1))}</div>`).join('')}</div>`).join('')}</div><div class="pg-cap">${adj ? `Net effect on the projection: ${Math.abs(adj).toFixed(1)} pts toward ${e(pgName(adj > 0 ? r.home : r.away))}.` : 'These cancel out.'} Opt-outs are listed player by player under Notable absences.</div>`; }
  const notes = []; for (const [t, T] of [[r.away, A], [r.home, H]]) { const g = String(T.form_note || '').split(';').map((s) => s.trim()).filter(Boolean); const w = g.filter((x) => x.startsWith('W')).length, n = g.length; if (n >= 3) { if (w === n) notes.push(`${pgName(t)} won each of its last ${n}.`); else if (!w) notes.push(`${pgName(t)} lost each of its last ${n}.`); else if (w >= n - 1) notes.push(`${pgName(t)} won ${w} of its last ${n}.`); else if (w <= 1) notes.push(`${pgName(t)} dropped ${n - w} of its last ${n}.`); } }
  for (const [t, T] of [[r.away, A], [r.home, H]]) { if (+T.rk_chg >= 5) notes.push(`${pgName(t)} climbed ${T.rk_chg} spots in the Index last week.`); else if (+T.rk_chg <= -5) notes.push(`${pgName(t)} fell ${-T.rk_chg} spots in the Index last week.`); }
  const ga = +A.road_wins; if (!+r.neutral && ga >= 3) notes.push(`${pgName(r.away)} has ${ga} road wins this season.`);
  const TAL = ok('talent') || [], PFFP = (D.pff_players || []);
  const watch = (t) => { const dep = (ok('depth') || []).filter((x) => x.team === t), st = (nm) => dep.find((x) => x.starter === nm);
    const inj = (nm) => { const x = INJ.find((i) => i.team === t && i.player === nm); return x ? x.status : ''; };
    const out = []; const add = (row, why) => { if (!row || out.some((o) => o.row.starter === row.starter) || /^out/i.test(inj(row.starter))) return; out.push({ row, why }); };
    if (PFFP.length) { const g = PFFP.filter((p) => p.team === t && +p.snaps >= 150).sort((a, b) => b.grade - a.grade); for (const p of g) { const row = dep.find((x) => x.s_num === p.num && x.side === p.side); if (row) { add(row, `Highest PFF grade on the team (${(+p.grade).toFixed(1)})`); break; } } }
    const tr = TAL.find((x) => x.team === t); if (tr && tr.top_prospects) for (const m of String(tr.top_prospects).matchAll(/#(\d+)\s+([^(]+?)\s*\(([^)]+)\)/g)) { const row = st(m[2].trim()); if (row) { add(row, `No. ${m[1]} on the 2027 NFL big board`); break; } }
    const S2 = (ok('stats') || []).find((x) => x.team === t) || {};
    if (out.length < 2) { const qb = dep.find((x) => x.pos === 'QB'); add(qb, S2.pass_td ? `Runs an offense with ${S2.pass_td} TD passes and ${S2.pass_int} picks` : 'The starting quarterback'); }
    if (out.length < 2) { const rb = dep.find((x) => x.pos === 'RB'); add(rb, S2.rush_ypc ? `Leads a ground game at ${S2.rush_ypc} yards a carry` : 'The lead back'); }
    return out.slice(0, 2).map((o) => ({ ...o, st: inj(o.row.starter) })); };
  const watchBox = (t, c) => { const L = watch(t); return `<div><div class="pg-th" style="color:${c}">${e(pgName(t))}</div>${L.length ? L.map((o) => `<div class="pg-ptw"><b>#${e(o.row.s_num)} ${e(o.row.starter)}</b> <span>${e(PMAP0[o.row.pos] || o.row.pos)} · ${e(o.row.s_class || '')}${o.st ? ' · ' + e(o.st) : ''}</span><i>${e(o.why)}</i></div>`).join('') : '<div class="pg-sm">No depth chart on file.</div>'}</div>`; };
  const PMAP0 = { 'WR-X': 'WR', 'WR-Z': 'WR', 'WR-SL': 'WR', LDE: 'DE', RDE: 'DE', LDT: 'DT', RDT: 'DT', LCB: 'CB', RCB: 'CB' };
  const scout = `<section class="pg-page"><div class="pg-ph"><h3 style="color:${hdr}">Scouting Report</h3><span>Page 4</span></div>
    <div class="pg-box"><div class="pg-sub" style="color:${accT}">⭐ Players to watch</div><div class="pg-two" style="margin-top:6px">${watchBox(r.away, ca)}${watchBox(r.home, ch)}</div></div>
    <div class="pg-sub">Last four games vs. expectations</div><div class="pg-two">${formBox(r.away, A, ca)}${formBox(r.home, H, ch)}</div>
    <div class="pg-cap">Oldest to newest. The number is how many points better (+) or worse (−) than the ratings expected.</div>
    ${bowlF}
    <div class="pg-sub">Notable absences</div><div class="pg-two">${injBox(r.away, A, ca)}${injBox(r.home, H, ch)}</div>
    ${notes.length ? `<div class="pg-box"><div class="pg-sub">Notes from the press box</div><p>${e(notes.slice(0, 4).join(' '))}</p></div>` : ''}</section>`;

  // ---- page 5: starting lineups
  const DEP = ok('depth') || [], PFF = new Map(); for (const p of D.pff_players || []) PFF.set(p.team + '|' + p.side + '|' + p.num, p);
  const PMAP = { 'WR-X': 'WR', 'WR-Z': 'WR', 'WR-SL': 'WR', 'WR-Y': 'WR', 'WR-H': 'WR', 'WR-A': 'WR', 'WR-F': 'WR', LDE: 'DE', RDE: 'DE', LDT: 'DT', RDT: 'DT', 'TE-H': 'TE', 'SB-A': 'SB', 'SB-Z': 'SB', LCB: 'CB', RCB: 'CB', FCB: 'CB', BCB: 'CB', LILB: 'ILB', RILB: 'ILB', LOLB: 'OLB', ROLB: 'OLB' };
  const injS = new Map(INJ.filter((x) => x.team === r.away || x.team === r.home).map((x) => [x.team + '|' + x.player, x.status]));
  const lineCol = (t, c) => { const rows = DEP.filter((x) => x.team === t).sort((a, b) => +a.order - +b.order); if (!rows.length) return `<div><div class="pg-lh" style="background:${c};color:${pgOn(c)}">${e(pgName(t))}</div><div class="pg-sm">No depth chart on file.</div></div>`;
    let h = `<div><div class="pg-lh" style="background:${c};color:${pgOn(c)}">${e(pgName(t))}</div>`;
    for (const [sd, lab, cap] of [['O', 'Offense', 12], ['D', 'Defense', 12], ['ST', 'Specialists', 3]]) { const L = rows.filter((x) => x.side === sd).slice(0, cap); if (!L.length) continue; h += `<div class="pg-sub" style="color:${accT}">${lab}</div><table class="pg-lu">`;
      for (const x of L) { const s = injS.get(t + '|' + x.starter); const tag = s && /quest|doubt|out/i.test(s) ? ` <i class="pg-q">(${/quest/i.test(s) ? 'Q' : /doubt/i.test(s) ? 'D' : 'Out'})</i>` : ''; const pf = PFF.get(t + '|' + sd + '|' + x.s_num); h += `<tr><td>${e(x.s_num)}</td><td>${e(PMAP[x.pos] || x.pos)}</td><td>${e(x.starter)}${tag}${pf ? ` <span class="pg-pff" title="PFF season grade">${(+pf.grade).toFixed(1)}</span>` : ''}</td></tr>`; }
      h += '</table>'; }
    return h + '</div>'; };
  const upd = DEP.find((x) => x.team === r.home || x.team === r.away);
  const lu = `<section class="pg-page"><div class="pg-ph"><h3 style="color:${hdr}">Starting Lineups</h3><span>Page 5</span></div><div class="pg-two">${lineCol(r.away, caF)}${lineCol(r.home, chF)}</div>
    <div class="pg-cap">(Q) questionable · (D) doubtful · from the latest team depth charts${upd && upd.updated ? ' (updated ' + e(upd.updated) + ')' : ''}${PFF.size ? ' · PFF season grades in the boxes' : ''}. Subject to change.</div>
    <div class="pg-src">Ratings, projections and picks: The No Name Index. Team stats: cfbstats.com. Forecast: National Weather Service. TV: Awful Announcing / 506 Sports. Depth charts: Ourlads.</div></section>`;

  const back = igEl('div', 'ig-back pg-back'); back.setAttribute('role', 'dialog'); back.setAttribute('aria-label', `${r.away} at ${r.home} game program`);
  const pg = igEl('div', 'pg'); pg.style.setProperty('--paper', paper); pg.style.setProperty('--ink', ink);
  const close = () => { back.remove(); document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  const esc = (ev) => { if (ev.key === 'Escape') close(); };
  back.addEventListener('click', (ev) => { if (ev.target === back) close(); }); document.addEventListener('keydown', esc);
  const bar = igEl('div', 'pg-bar'); const x = igEl('button', 'ig-close', 'Close ✕'); x.type = 'button'; x.onclick = close;
  const body = igEl('div', 'pg-body'); body.innerHTML = cover + proj + tapeP + scout + lu;
  bar.append(pgPdfBtn(pg, body, igFile(r, 'program'), paper), x);
  pg.append(bar, body); back.append(pg); document.body.append(back); document.body.style.overflow = 'hidden'; x.focus();
}

function pgLoadPdf_unused() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'; sc.onload = () => res(window.jspdf); sc.onerror = () => rej(new Error('Could not load the PDF tool')); document.head.append(sc); });
}
function pgPdfBtn(pg, body, name, paper) { // browser print-to-PDF: one sheet per program page, scaled to fit
  const b = igEl('button', 'ig-save', '⤓ Save PDF'); b.type = 'button'; b.title = 'Save this program as a PDF (choose "Save as PDF" in the print window)';
  b.onclick = () => {
    if (!document.getElementById('pg-print-css')) { const st = document.createElement('style'); st.id = 'pg-print-css';
      st.textContent = `@page { size: letter; margin: 0; }
@media print { :root, html, html body, html:root body { background: #fff !important; background-image: none !important; } body::before, body::after { display: none !important; } .pg-back, .pg, .pg-body { background: #fff !important; } body > *:not(.pg-back) { display: none !important; }
  .pg-back { position: static !important; overflow: visible !important; background: none !important; padding: 0 !important; inset: auto !important; }
  .pg { width: 8.5in !important; max-width: none !important; margin: 0 !important; padding: 0.3in !important; box-sizing: border-box !important; } .pg-bar { display: none !important; } .pg-body { gap: 0 !important; padding: 0 !important; }
  .pg-page { box-shadow: none !important; break-after: page; margin-bottom: 0.6in; break-inside: avoid; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .pg-page:last-child { break-after: auto; } .pg-page * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`; document.head.append(st); }
    const pages = [...body.querySelectorAll('.pg-page')], w0 = pg.style.width, t0 = document.title;
    pg.style.width = '8.5in'; pg.style.padding = '0.3in'; pg.style.boxSizing = 'border-box'; const H = 10.3 * 96; // printable height of a letter sheet at 0.3in margins
    for (const el of pages) { el.style.zoom = ''; const h = el.offsetHeight; if (h > H) el.style.zoom = (H / h).toFixed(3); }
    const done = () => { for (const el of pages) el.style.zoom = ''; pg.style.width = w0; pg.style.padding = ''; pg.style.boxSizing = ''; document.title = t0; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); document.title = name; setTimeout(() => { window.print(); setTimeout(done, 1500); }, 50);
  };
  return b;
}

window.pgOpen = (r) => pgLoadArt().then(() => pgBuild(r));
