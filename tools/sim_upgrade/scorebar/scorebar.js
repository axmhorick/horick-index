/*SCOREBAR*/
// 📺 The No Name Index: modern TV score bar for the PRIVATE Game Sim (Dec 26, 2026; replaced the pixel-art retro view).
// Under the call sheet's full field: rank, team, record, a team-color panel with a logo slot, timeouts, score, quarter,
// clock, down & distance, possession arrow, and the bowl's name. On the field: the offense's QB line (top right), your
// call (bottom left), TOUCHDOWN / FIELD GOAL / TURNOVER flashes, and a Game over panel.
// Logo slot: shows the school's abbreviation in its colors. You can drop in your own logo image per team (🖼️ Logos:
// an image file or a link), saved on this device only. No logos are bundled with the page.
const NNISB = (() => {
  const $ = (id) => document.getElementById(id);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const BOWLS = __SB_BOWLS__;
  let cur = null, prev = null, qb = { home: { td: 0, int: 0 }, away: { td: 0, int: 0 } }, lastCall = null, flash = null, flashT = null;
  let on = true; try { on = localStorage.getItem('nniSB') !== '0'; } catch (e) {}
  const logos = () => { try { return JSON.parse(localStorage.getItem('nniLogos') || '{}'); } catch (e) { return {}; } };
  const setLogo = (team, url) => { const L = logos(); if (url) L[team] = url; else delete L[team]; try { localStorage.setItem('nniLogos', JSON.stringify(L)); } catch (e) { alert('That image is too big to save on this device. Try a smaller one (under ~300 KB).'); } render(); };

  const hex = (c, d) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); return m ? '#' + m[1] : d; };
  const lum = (c) => { const n = parseInt(hex(c, '#777777').slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
  const AB = { 'Notre Dame': 'ND', 'Texas A&M': 'A&M', 'Miami-OH': 'M-OH', 'N. Carolina': 'UNC', 'S. Carolina': 'SC', 'Ole Miss': 'MISS', 'Va. Tech': 'VT', 'Ga. Tech': 'GT',
    Alabama: 'BAMA', Georgia: 'UGA', Oklahoma: 'OU', Michigan: 'MICH', Tennessee: 'TENN', Kentucky: 'UK', Missouri: 'MIZZ', Nebraska: 'NEB', Wisconsin: 'WIS', Illinois: 'ILL',
    Indiana: 'IU', Louisville: 'LOU', Pittsburgh: 'PITT', Clemson: 'CLEM', Arizona: 'ARIZ', Houston: 'HOU', Florida: 'UF', Virginia: 'UVA', Washington: 'UW', Northwestern: 'NU',
    Minnesota: 'MINN', Stanford: 'STAN', California: 'CAL', Colorado: 'COLO', Maryland: 'MD', Arkansas: 'ARK', Kansas: 'KU', Syracuse: 'CUSE', Vanderbilt: 'VANDY', Cincinnati: 'CINCY',
    Memphis: 'MEM', Liberty: 'LIB', Marshall: 'MRSH', Wyoming: 'WYO', 'Wake Forest': 'WAKE', 'Boston Coll.': 'BC', 'W. Virginia': 'WVU', 'New Mexico': 'UNM', 'N. Mex. St.': 'NMSU' };
  function abbr(n) {
    n = String(n || ''); if (AB[n]) return AB[n];
    const w = n.replace(/[.']/g, '').split(/[\s-]+/).filter(Boolean);
    if (w.length > 1) return (w[w.length - 1] === 'St' ? w.slice(0, -1).map((x) => x[0]).join('') + 'SU' : w.map((x) => x[0]).join('')).toUpperCase().slice(0, 4);
    return n.length <= 6 ? n.toUpperCase() : n.slice(0, 4).toUpperCase();
  }
  const bowlOf = (g) => { const a = g.away.name, h = g.home.name; const b = BOWLS.find((r) => (r[2] === a && r[3] === h) || (r[2] === h && r[3] === a)); return b ? b[0] : ''; };
  const CALLN = { base: 'Base D', run_stop: 'Load the box', blitz: 'Blitz', cover2: 'Cover 2', prevent: 'Prevent', inside_run: 'Inside run', outside_run: 'Outside run', qb_sneak: 'QB sneak',
    screen: 'Screen', short_pass: 'Short pass', medium_pass: 'Intermediate', deep_pass: 'Deep shot', play_action: 'Play action', punt: 'Punt', field_goal: 'Field goal', pat_kick: 'PAT', two_run: '2-pt run', two_pass: '2-pt pass' };
  const PASS = new Set(['screen', 'short_pass', 'medium_pass', 'deep_pass', 'play_action', 'two_pass']);
  const ORD = ['', '1st', '2nd', '3rd', '4th'];

  function css() {
    if ($('sbCss')) return; const st = document.createElement('style'); st.id = 'sbCss';
    st.textContent = `
#sbOv{position:relative;pointer-events:none;z-index:2}
#sbOv .sb-qb{position:absolute;top:8px;right:10px;padding:4px 10px;border-radius:6px;background:rgba(6,12,28,.72);color:#fff;font:700 13px/1.2 Oswald,'Arial Narrow',system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;backdrop-filter:blur(4px)}
#sbOv .sb-qb b{color:#ffd54a;font-weight:700;margin-right:6px}
#sbOv .sb-call{position:absolute;left:10px;bottom:10px;min-width:96px;padding:5px 12px;border-radius:6px;background:linear-gradient(180deg,#183a7a,#0d2252);border:1.5px solid rgba(255,255,255,.85);color:#fff;text-align:center;font:700 12px/1.25 Oswald,'Arial Narrow',system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,.4)}
#sbOv .sb-call i{display:block;font-style:normal;font-size:10px;opacity:.75}
#sbOv .sb-flash{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%) scale(.6);opacity:0;padding:8px 26px;border-radius:8px;background:rgba(6,12,28,.86);color:#ffd54a;font:800 clamp(22px,4.2vw,40px)/1 Oswald,Impact,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;transition:transform .25s ease,opacity .25s ease;box-shadow:0 8px 30px rgba(0,0,0,.5)}
#sbOv .sb-flash.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
#sbOv .sb-over{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:auto}
#sbOv .sb-over b{padding:8px 22px;border-radius:8px;background:rgba(6,12,28,.9);color:#fff;font:800 24px/1 Oswald,Impact,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}
#sbOv .sb-over button{padding:8px 18px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:#0d2252;color:#fff;font:700 14px/1 system-ui,sans-serif;cursor:pointer}
#sbBar{position:relative;margin:-4px 0 6px;border-radius:0 0 10px 10px;overflow:hidden;background:linear-gradient(180deg,#14213f 0%,#0a1328 55%,#070d1d 100%);color:#fff;font-family:Oswald,'Arial Narrow',system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.45);border-top:2px solid rgba(255,255,255,.14)}
#sbBar .sb-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto minmax(0,1fr);align-items:stretch;min-height:52px}
#sbBar .sb-t{display:flex;align-items:center;gap:10px;min-width:0;padding:0 10px}
#sbBar .sb-t.h{flex-direction:row-reverse;text-align:right}
#sbBar .sb-nm{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;font-size:17px;letter-spacing:.04em;text-transform:uppercase}
#sbBar .sb-nm small{font-size:12px;font-weight:600;opacity:.75;margin:0 5px}
#sbBar .sb-nm .rk{font-size:12px;opacity:.8;margin:0 5px 0 0}
#sbBar .sb-t.h .sb-nm .rk{margin:0 0 0 5px}
#sbBar .sb-panel{flex:none;align-self:stretch;width:82px;display:flex;align-items:center;justify-content:center;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
#sbBar .sb-logo{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;letter-spacing:.02em;border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 6px rgba(0,0,0,.35)}
#sbBar .sb-logo img{width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}
#sbBar .sb-logo.img{border:0;box-shadow:none;background:none!important}
#sbBar .sb-sc{display:flex;align-items:center;gap:8px;padding:0 12px}
#sbBar .sb-sc.h{flex-direction:row-reverse}
#sbBar .sb-pts{position:relative;font-weight:700;font-size:34px;line-height:1;min-width:1.3em;text-align:center;font-variant-numeric:tabular-nums}
#sbBar .sb-pts.pos::before{content:'';position:absolute;left:50%;top:-9px;transform:translateX(-50%);border:6px solid transparent;border-top-color:#fff}
#sbBar .sb-to{display:flex;flex-direction:column;gap:3px}
#sbBar .sb-to i{display:block;width:12px;height:3px;border-radius:2px;background:#f4f4f4}
#sbBar .sb-to i.used{background:#38446a}
#sbBar .sb-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:108px;padding:0 10px;background:rgba(255,255,255,.04);border-left:1px solid rgba(255,255,255,.08);border-right:1px solid rgba(255,255,255,.08)}
#sbBar .sb-dd{margin-top:-1px;padding:2px 12px;border-radius:0 0 6px 6px;background:#1a5f57;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}
#sbBar .sb-dd.rz{background:#a5281d}
#sbBar .sb-clk{margin-top:3px;font-weight:700;font-size:17px;letter-spacing:.05em;font-variant-numeric:tabular-nums;text-transform:uppercase}
#sbBar .sb-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:3px 10px;font:600 11px/1.3 system-ui,sans-serif;color:#aab4cc;background:rgba(0,0,0,.25)}
#sbBar .sb-foot button{font:600 11px/1 system-ui,sans-serif;padding:3px 7px;border-radius:5px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#cfd8ec;cursor:pointer}
#sbLogoPanel{display:none;gap:10px;flex-wrap:wrap;padding:8px 10px 10px;background:#0a1328;color:#dfe6f5;font:13px/1.4 system-ui,sans-serif}
#sbLogoPanel.on{display:flex}
#sbLogoPanel .lp{flex:1 1 220px;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:8px;background:rgba(255,255,255,.05)}
#sbLogoPanel input[type=url]{font:inherit;padding:5px 7px;border-radius:6px;border:1px solid #33405f;background:#070d1d;color:#fff}
#sbLogoPanel .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#sbLogoPanel button{font:600 12px/1 system-ui,sans-serif;padding:5px 9px;border-radius:6px;border:1px solid rgba(255,255,255,.25);background:#13254d;color:#fff;cursor:pointer}
#sbLogoPanel .note{flex-basis:100%;font-size:11.5px;color:#9aa6c2}
@media (max-width:620px){#sbBar .sb-nm{display:none}#sbBar .sb-panel{width:64px}#sbBar .sb-logo,#sbBar .sb-logo img{width:32px;height:32px;font-size:12px}#sbBar .sb-pts{font-size:28px}#sbBar .sb-mid{min-width:88px}#sbBar .sb-clk{font-size:15px}#sbOv .sb-qb{font-size:11px;top:6px;right:6px}#sbOv .sb-call{font-size:11px;min-width:80px;left:6px;bottom:6px}}
body.sb-on #ffBox{border-radius:10px 10px 0 0}`;
    document.head.appendChild(st);
  }

  function logoHTML(t) {
    const url = logos()[t.name], col = hex(t.color, '#555');
    if (url) return `<span class="sb-logo img"><img src="${esc(url)}" alt="${esc(t.name)}"></span>`;
    return `<span class="sb-logo" style="background:${col};color:${lum(col) > 0.6 ? '#111' : '#fff'}">${esc(abbr(t.name))}</span>`;
  }

  function teamCell(g, side, poss, to) {
    const t = g[side], col = hex(t.color, '#555'), h = side === 'home' ? ' h' : '';
    const rk = t.rank && t.rank <= 25 ? `<span class="rk">${t.rank}</span>` : '';
    const name = `<span class="sb-nm">${rk}${esc(t.name)}<small>${esc(t.record || '')}</small></span>`;
    const panel = `<span class="sb-panel" style="background:linear-gradient(180deg,${col},${col} 60%,rgba(0,0,0,.25)),${col}">${logoHTML(t)}</span>`;
    const tos = Array.from({ length: 3 }, (_, k) => `<i class="${k < (to[side] ?? 3) ? '' : 'used'}"></i>`).join('');
    const sc = `<span class="sb-sc${h}"><span class="sb-to">${tos}</span><span class="sb-pts${poss === side ? ' pos' : ''}">${(g.score || {})[side] ?? 0}</span></span>`;
    return { t: `<div class="sb-t${h}">${name}${panel}</div>`, sc };
  }

  function mount() {
    css(); const ff = $('ffBox'); if (!ff) return null;
    let ov = $('sbOv'), bar = $('sbBar');
    if (!ov) { ov = document.createElement('div'); ov.id = 'sbOv'; ov.innerHTML = '<div class="sb-qb"></div><div class="sb-call"></div><div class="sb-flash"></div><div class="sb-over" style="display:none"><b>Game over</b><button type="button">Postgame report ▸</button></div>';
      ov.querySelector('.sb-over button').onclick = () => { const r = $('report'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'sbBar';
      bar.addEventListener('click', (e) => { const b = e.target.closest('[data-sb]'); if (!b) return; const k = b.dataset.sb;
        if (k === 'logos') $('sbLogoPanel').classList.toggle('on');
        if (k === 'off') setOn(false);
        if (k === 'url') { const i = b.parentNode.querySelector('input[type=url]'); setLogo(b.dataset.team, i.value.trim()); }
        if (k === 'clear') setLogo(b.dataset.team, '');
        if (k === 'file') b.parentNode.querySelector('input[type=file]').click(); });
      bar.addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const team = e.target.dataset.team;
        if (f.size > 400000) { alert('Please pick an image under 400 KB.'); return; }
        const r = new FileReader(); r.onload = () => setLogo(team, r.result); r.readAsDataURL(f); }); }
    if (ff.nextSibling !== ov) ff.after(ov);
    if (ov.nextSibling !== bar) ov.after(bar);
    let offB = $('sbOn');
    if (!offB) { offB = document.createElement('button'); offB.id = 'sbOn'; offB.type = 'button'; offB.className = 'btn'; offB.style.margin = '6px 0'; offB.textContent = '📺 Show the TV score bar'; offB.onclick = () => setOn(true); }
    if (bar.nextSibling !== offB) bar.after(offB);
    ov.style.display = bar.style.display = on ? '' : 'none'; offB.style.display = on ? 'none' : ''; document.body.classList.toggle('sb-on', on);
    const h = ff.offsetHeight; ov.style.height = h + 'px'; ov.style.marginTop = -h + 'px';
    return { ov, bar };
  }
  function setOn(v) { on = v; try { localStorage.setItem('nniSB', v ? '1' : '0'); } catch (e) {} render(); }

  function render() {
    if (!cur) return; const m = mount(); if (!m || !on) return;
    const { g, me } = cur, { ov, bar } = m;
    const ko = !!g.ko, poss = g.over ? null : ko ? other(g.ko.kicker || g.poss) : g.poss, off = ko ? (g.ko.kicker || other(poss)) : poss;
    const to = (g._tact && g._tact.to) || { home: 3, away: 3 };
    const A = teamCell(g, 'away', poss, to), Hm = teamCell(g, 'home', poss, to);
    const goal = !ko && !g.pat && g.togo >= 100 - g.ball;
    const dd = g.over ? '' : ko ? 'Kickoff' : g.pat ? 'Try' : `${ORD[g.down] || ''} & ${goal ? 'Goal' : g.togo}`;
    const clk = g.over ? (g.ot ? 'Final / OT' : 'Final') : `${g.qtr > 4 ? 'OT' : ORD[g.qtr]} · ${Math.floor(g.clock / 60)}:${String(g.clock % 60).padStart(2, '0')}`;
    const bowl = bowlOf(g), L = logos();
    bar.innerHTML = `<div class="sb-row">${A.t}${A.sc}<div class="sb-mid">${dd ? `<span class="sb-dd${!ko && !g.pat && g.ball >= 80 ? ' rz' : ''}">${esc(dd)}</span>` : ''}<span class="sb-clk">${esc(clk)}</span></div>${Hm.sc}${Hm.t}</div>
      <div class="sb-foot"><span>${esc(bowl || (g.neutral ? 'Neutral site' : `at ${g.home.name}`))}</span><span><button type="button" data-sb="logos">🖼️ Logos</button> <button type="button" data-sb="off" title="Hide the score bar">✕</button></span></div>
      <div id="sbLogoPanel" class="${$('sbLogoPanel') && $('sbLogoPanel').classList.contains('on') ? 'on' : ''}">${['away', 'home'].map((s) => { const n = g[s].name; return `<div class="lp"><b>${esc(n)}</b><div class="row"><input type="url" placeholder="Image link (https://…)" value="${esc(L[n] && !String(L[n]).startsWith('data:') ? L[n] : '')}"><button type="button" data-sb="url" data-team="${esc(n)}">Use link</button></div><div class="row"><input type="file" accept="image/*" data-team="${esc(n)}" hidden><button type="button" data-sb="file" data-team="${esc(n)}">Upload image</button>${L[n] ? `<button type="button" data-sb="clear" data-team="${esc(n)}">Remove</button>` : ''}</div></div>`; }).join('')}<span class="note">Your own logo images, shown only in this browser on this device. Nothing is uploaded or published.</span></div>`;
    // overlays on the field
    const qs = g.stats && off && g.stats[off], qbp = off && (g[off].roster || {}).QB, q = off && qb[off];
    const qEl = ov.querySelector('.sb-qb');
    if (qs && qbp && !g.over && !ko) { const nm = String(qbp.n).split(/\s+/); qEl.innerHTML = `<b>${esc(nm[0][0] + '. ' + nm[nm.length - 1])}</b>${qs.comp}/${qs.att} · ${qs.passYds} yds · ${q.td} TD · ${q.int} INT`; qEl.hidden = false; } else qEl.hidden = true;
    const cEl = ov.querySelector('.sb-call');
    if (lastCall && !g.over) { cEl.innerHTML = `<i>Call</i>${esc(lastCall)}`; cEl.hidden = false; } else cEl.hidden = true;
    ov.querySelector('.sb-over').style.display = g.over ? 'flex' : 'none';
  }

  function showFlash(t, col) {
    const ov = $('sbOv'); if (!ov || !on) return; const f = ov.querySelector('.sb-flash'); f.textContent = t; f.style.color = col; f.classList.add('on');
    clearTimeout(flashT); flashT = setTimeout(() => f.classList.remove('on'), 1900);
  }

  function onEvent(ev, start) {
    const d = ev.detail || {}; if (!d.g) return; const g = d.g;
    if (start) { qb = { home: { td: 0, int: 0 }, away: { td: 0, int: 0 } }; lastCall = null; prev = null; }
    const e = d.entry;
    if (e && e.side && (e.type === 'play' || e.type === 'penalty')) {
      const txt = String(e.text || '');
      if (e.offKey && PASS.has(e.offKey)) { if (/intercept/i.test(txt)) qb[e.side].int++; else if (/touchdown/i.test(txt) && !/fumble|return/i.test(txt) && e.type === 'play') qb[e.side].td++; }
      const mine = e.side === d.me ? e.offKey : e.defKey; if (mine) lastCall = CALLN[mine] || String(mine).replace(/_/g, ' ');
    }
    flash = null;
    if (prev) for (const s of ['home', 'away']) { const dl = g.score[s] - prev[s]; if (dl >= 6) flash = ['Touchdown!', '#ffd54a']; else if (dl === 3) flash = ['Field goal', '#9ff0a8']; else if (dl === 2 && !flash) flash = ['Safety', '#ff9a8a']; }
    if (!flash && e && /intercept|recovered by/i.test(String(e.text || ''))) flash = ['Turnover!', '#ff8a7a'];
    prev = { home: g.score.home, away: g.score.away };
    cur = { g, me: d.me };
    requestAnimationFrame(() => setTimeout(() => { render(); if (flash) showFlash(...flash); }, 40));
  }
  window.addEventListener('nni:start', (ev) => onEvent(ev, true));
  window.addEventListener('nni:after', (ev) => onEvent(ev, false));
  window.addEventListener('resize', () => render());
  return { render, setOn };
})();
