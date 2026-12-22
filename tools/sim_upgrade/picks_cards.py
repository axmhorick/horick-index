# 🎯 Picks as matchup cards (Dec 22). usage: picks_cards.py page.html ... (template, public or private page; safe to re-run)
import sys
CSS = r"""<style>/*PICKCARDS*/
#ats-table{display:none}
.pk-ctl{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.pk-ctl button{font:600 13px/1 var(--font-anthropic-serif);text-transform:uppercase;letter-spacing:.05em;padding:9px 13px;border-radius:999px;border:1px solid rgba(130,160,230,.28);background:rgba(8,12,22,.7);color:#aebbdc;cursor:pointer}
.pk-ctl button.on{background:linear-gradient(180deg,#ff9a3d,#e24c00);border-color:#ffb26b;color:#fff}
.pk-day{grid-column:1/-1;font:600 14px/1 var(--font-anthropic-serif);letter-spacing:.1em;text-transform:uppercase;color:#9fe9ff;margin:8px 2px -2px;display:flex;align-items:center;gap:10px}.pk-day::after{content:'';flex:1;height:1px;background:rgba(130,160,230,.22)}
.pk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));gap:14px}
.pk{position:relative;border-radius:16px;overflow:hidden;background:#0d1424;border:1px solid rgba(130,160,230,.22);box-shadow:0 10px 26px rgba(0,0,0,.42);cursor:pointer;display:flex;flex-direction:column;transition:transform .12s,border-color .15s}
.pk:hover{transform:translateY(-2px);border-color:rgba(62,224,255,.5)}
.pk-top{display:flex;justify-content:space-between;gap:10px;padding:9px 13px;font-size:12px;color:#b9c5e2;background:#0a101d}.pk-top b{color:#fff;font-weight:600}.pk-top span:last-child{text-align:right;flex:none;color:#8e9ab8}
.pk-hero{position:relative;display:grid;grid-template-columns:1fr 1fr;color:#fff;min-height:128px;background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,0) 48%,rgba(0,0,0,.36)),linear-gradient(101deg,var(--a) 0 49.7%,rgba(255,255,255,.85) 49.8% 50.2%,var(--h) 50.3%)}
.pk-hero::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.05) 0 12px,transparent 12px 30px);pointer-events:none}
.pk-t{position:relative;z-index:1;padding:13px 14px 12px;min-width:0;text-shadow:0 2px 6px rgba(0,0,0,.6)}.pk-t.h{text-align:right}.pk-t.h button{margin-left:auto;text-align:right}
.pk-t button{all:unset;cursor:pointer;display:block;width:fit-content;max-width:100%;font:700 21px/1.05 var(--font-anthropic-serif);text-transform:uppercase;letter-spacing:.02em}.pk-t button:focus-visible{outline:2px solid #fff}
.pk-t small{display:block;font-size:12px;opacity:.9;margin-top:3px}
.pk-n{font:700 56px/.95 var(--font-anthropic-serif);margin-top:9px;letter-spacing:-.01em}.pk-n.lo{opacity:.62}
.pk-mid{position:absolute;z-index:2;left:50%;bottom:10px;transform:translateX(-50%);font:600 10.5px/1 var(--font-anthropic-sans);letter-spacing:.09em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:rgba(5,9,18,.88);color:#dfe8ff;white-space:nowrap}.pk-mid.live{background:#c1272d;color:#fff}
.pk-b{padding:12px 14px 4px;display:grid;gap:13px}
.pk-r .l{display:flex;align-items:baseline;gap:8px}.pk-r .k{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#8e9ab8;width:46px;flex:none}.pk-r .p{font:700 20px/1.1 var(--font-anthropic-serif);letter-spacing:.02em;color:#fff;flex:1;min-width:0}
.pk-r .e{font-size:12px;font-weight:600;padding:4px 8px;border-radius:999px;background:rgba(130,160,230,.14);color:#c5d1ee;white-space:nowrap}.pk-r.t1 .e{background:rgba(255,207,74,.18);color:#ffd86b}.pk-r.t2 .e{background:#ffcf4a;color:#14181f}
.pk-r .e.win{background:#1f9d57;color:#fff}.pk-r .e.loss{background:#c43a47;color:#fff}.pk-r .e.push{background:#53607e;color:#fff}
.pk-m{position:relative;height:18px;margin:5px 4px 0}.pk-m .tr{position:absolute;left:0;right:0;top:7px;height:4px;border-radius:4px;background:rgba(130,160,230,.2)}.pk-m .gp{position:absolute;top:7px;height:4px;background:#ffcf4a}.pk-r.t0 .gp{background:#7f90b8}
.pk-m i{position:absolute;top:2px;width:4px;height:14px;margin-left:-2px;border-radius:2px;background:#fff}.pk-m i.md{width:14px;margin-left:-7px;border-radius:50%;background:#ffcf4a;border:3px solid #0d1424;box-sizing:border-box;height:14px;box-shadow:0 0 0 1px #ffcf4a}.pk-r.t0 i.md{background:#9fb0d6;box-shadow:0 0 0 1px #9fb0d6}
.pk-l{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;color:#a9b6d6}.pk-l .md{color:#ffd86b}.pk-r.t0 .pk-l .md{color:#dfe7fb}
.pk-x{padding:9px 14px 0;font-size:12.5px;line-height:1.5;color:#a9b6d6}.pk-x div+div{margin-top:2px}
.pk-tt{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 5px}.pk-tt span{font-size:12px;padding:4px 8px;border-radius:7px;background:rgba(130,160,230,.1);color:#cfd9f2}.pk-tt .pr-up{color:#4be08f}.pk-tt .pr-down{color:#ff7d8b}
.pk-f{display:flex;flex-wrap:wrap;gap:7px;padding:10px 14px 13px;margin-top:auto}.pk-f .pr-mx-btn{margin:0;padding:8px 11px}
@media(max-width:420px){.pk-t button{font-size:19px}.pk-n{font-size:52px}}
</style>
"""
HTML_OLD = """    <div class="pr-wrap">
      <table class="pr-table" id="ats-table">"""
HTML_NEW = """    <div class="pk-ctl" id="pk-ctl" role="group" aria-label="Sort the picks"><button type="button" data-k="time" class="on">Kickoff</button><button type="button" data-k="edge">Biggest spread edge</button><button type="button" data-k="tedge">Biggest total edge</button><button type="button" data-k="result">Graded</button></div>
    <div class="pk-grid" id="pk-grid"></div>
    <div class="pr-wrap">
      <table class="pr-table" id="ats-table">"""
JS_OLD = "  for (const r of list) {\n    const tr = document.createElement('tr');\n    tr.style.cursor = 'default';\n"
JS_NEW = "  { const grid = document.getElementById('pk-grid'); if (grid) { pickCards(grid, list, S); return; } }\n" + JS_OLD
FN_AT = "dash.draw('atsTable', (tb) => {"
FN = r"""// ---- 🎯 matchup cards (Dec 22): both teams' colors, the projection, each pick on a Vegas-vs-model scale ----
function pkTone(hex) { // team color, kept dark enough for white text and light enough to see on the card
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#3a4663'; let c = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)); const L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  if (L > 0.5) c = c.map((v) => v * 0.5 / L); else if (L < 0.12) c = c.map((v) => v + (70 - v) * 0.22 + (0.12 - L) * 110); return `rgb(${c.map((v) => Math.round(Math.min(255, v))).join(',')})`;
}
function pkRow(label, pick, edge, vegas, model, vt, mt, result) {
  const a = Math.abs(edge), e = igEl('div', 'pk-r t' + (a >= 6 ? 2 : a >= 3 ? 1 : 0)), l = igEl('div', 'l');
  l.append(igEl('span', 'k', label), igEl('span', 'p', pick), igEl('span', 'e' + (result ? ' ' + result : ''), result ? (result === 'win' ? '✓ Win' : result === 'loss' ? '✗ Loss' : 'Push') : a.toFixed(1) + ' edge')); e.append(l);
  const m = igEl('div', 'pk-m'), mid = (vegas + model) / 2, half = Math.max(9, a * 0.9), X = (v) => 50 + (v - mid) / half * 50, xv = X(vegas), xm = X(model);
  const g = igEl('div', 'gp'); g.style.left = Math.min(xv, xm) + '%'; g.style.width = Math.abs(xm - xv) + '%'; const iv = igEl('i'), im = igEl('i', 'md'); iv.style.left = xv + '%'; im.style.left = xm + '%';
  const tv = igEl('span', '', '▏Vegas ' + vt), tm = igEl('span', 'md', '● Ours ' + mt), lb = igEl('div', 'pk-l'); lb.append(...(vegas <= model ? [tv, tm] : [tm, tv]));
  m.append(igEl('div', 'tr'), g, iv, im); m.title = `Vegas ${vt}, our number ${mt}`; e.append(m, lb); return e;
}
function pickCards(grid, list, S) {
  const ctl = document.getElementById('pk-ctl'); if (ctl) { if (!ctl.dataset.wired) { ctl.dataset.wired = '1'; ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; window.atsSort = { key: k, dir: k === 'time' || k === 'result' ? 1 : -1 }; dash.draw('atsTable'); }); } for (const b of ctl.children) b.classList.toggle('on', b.dataset.k === S.key); }
  // coming games first; finished ones after, newest first
  const L = S.key === 'time' ? list.filter((r) => !r.result).concat(list.filter((r) => r.result).reverse()) : S.key === 'result' ? list.filter((r) => r.result) : list.filter((r) => !r.result).concat(list.filter((r) => r.result));
  const tv = ok('tv') || [], RK = ok('rankings') || [], rec = (t) => { const x = RK.find((q) => q.team === t); return x ? x.record : ''; };
  const ln = (t, v) => `${t} ${v > 0 ? '+' : v < 0 ? '−' : ''}${v ? Math.abs(v) : 'PK'}`, frag = document.createDocumentFragment(); let day = null;
  if (!L.length) frag.append(igEl('p', 'pr-muted', 'No graded games in this week yet.'));
  for (const r of L) {
    const done = r.away_pts !== '' && r.away_pts != null && r.result, dl = done ? 'Final' : r.date ? new Date(r.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : '';
    if (S.key === 'time' && dl !== day) { day = dl; frag.append(igEl('div', 'pk-day', dl)); }
    const c = igEl('article', 'pk'); c.style.setProperty('--a', pkTone(igColor(r.away))); c.style.setProperty('--h', pkTone(igColor(r.home))); c.addEventListener('click', () => openMatchup(r));
    const T = tv.find((x) => x.away === r.away && x.home === r.home && String(x.week) === String(r.week)) || tv.find((x) => x.away === r.home && x.home === r.away && String(x.week) === String(r.week));
    const top = igEl('div', 'pk-top'), nm = igEl('span'); nm.append(igEl('b', '', bowlFor(r) || (+r.neutral ? 'Neutral site' : 'At ' + r.home))); top.append(nm, igEl('span', '', kickText(r) + ' ET' + (T && T.network ? ' · ' + T.network : ''))); c.append(top);
    const live = !done && LIVE.games[lgKey(r)], lv = live && live.state !== 'pre' ? live : null, hero = igEl('div', 'pk-hero');
    const pa = done ? +r.away_pts : lv ? lv.away : +r.model_away_pts, ph = done ? +r.home_pts : lv ? lv.home : +r.model_home_pts;
    for (const [sd, t, p, q] of [['a', r.away, pa, ph], ['h', r.home, ph, pa]]) { const d = igEl('div', 'pk-t ' + sd), b = igEl('button', '', t); b.type = 'button'; b.title = 'Open ' + t + ' profile'; b.addEventListener('click', (e) => { e.stopPropagation(); pickTeam(t); document.getElementById('team-trend').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); const cr = cfpRank(t); d.append(b, igEl('small', '', [cr ? 'CFP #' + cr : '', rec(t)].filter(Boolean).join(' · ') || ' '), igEl('div', 'pk-n' + (p < q ? ' lo' : ''), p)); hero.append(d); }
    hero.append(igEl('div', 'pk-mid' + (lv && lv.state === 'in' ? ' live' : ''), done ? 'Final' : lv ? (lv.state === 'in' ? '● ' + lv.detail.replace(/ - /, ' ') : 'Final') : 'Our projection')); c.append(hero);
    const bd = igEl('div', 'pk-b'), hs = +r.home_spread, ml = +r.model_line, f1 = (v) => Math.round(v * 10) / 10;
    // the scale runs away team → home team, so each number sits on the side of the team it favors
    const fav = (hm) => hm === 0 ? 'pick ’em' : hm > 0 ? ln(r.home, -f1(hm)) : ln(r.away, -f1(-hm));
    bd.append(pkRow('Spread', r.pick, +r.edge, -hs, ml, fav(-hs), fav(ml), r.result));
    if (r.total_pick && r.total_edge !== '' && r.total_edge != null) bd.append(pkRow('Total', r.total_pick, +r.total_edge, +r.total, +r.model_total, String(+r.total), f1(+r.model_total).toFixed(1), r.total_result)); c.append(bd);
    const ex = igEl('div', 'pk-x'), tt = igEl('div', 'pk-tt'); for (const x of ttRows(r)) tt.append(igEl('span', x.res === 'win' ? 'pr-up' : x.res === 'loss' ? 'pr-down' : '', x.pick + (x.res === 'win' ? ' ✓' : x.res === 'loss' ? ' ✗' : ''))); if (tt.children.length) ex.append(tt);
    if (done) ex.append(igEl('div', '', `We projected ${r.away} ${r.model_away_pts}, ${r.home} ${r.model_home_pts}`)); else if (lv) ex.append(igEl('div', '', `Our projection: ${r.away} ${r.model_away_pts}, ${r.home} ${r.model_home_pts}`));
    const wx = wxLine(r); if (wx && !done) { const w = igEl('div', '', wx); w.title = r.wx_note || ''; ex.append(w); } const bl = !done && bowlLine(r); if (bl) { const w = igEl('div', '', bl); w.title = r.bowl_note; ex.append(w); } const tp = trophyFor(r); if (tp) ex.append(igEl('div', 'pr-trophy', `${tp.emoji} ${tp.name}`)); if (ex.childNodes.length) c.append(ex);
    const ft = igEl('div', 'pk-f'), mb = igEl('button', 'pr-mx-btn', '📖 Program'); mb.type = 'button'; mb.onclick = (e) => { e.stopPropagation(); openMatchup(r); }; ft.append(mb);
    const bx = boxFor(r); if (bx) { const bb = igEl('button', 'pr-mx-btn', '▦ Box score'); bb.type = 'button'; bb.onclick = (e) => { e.stopPropagation(); openBox(r, bx); }; ft.append(bb); } else { const lb = liveBtn(r); if (lb) ft.append(lb); }
    c.append(ft); frag.append(c);
  }
  grid.replaceChildren(frag);
}
"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if '/*PICKCARDS*/' in s: print('already', p); continue
    def rep(a, b):
        global s; assert s.count(a) == 1, (p, s.count(a), a[:70]); s = s.replace(a, b)
    rep(HTML_OLD, HTML_NEW); rep(JS_OLD, JS_NEW); rep(FN_AT, FN + FN_AT)
    i = s.index('/*/THEME*/</style>') + len('/*/THEME*/</style>'); s = s[:i] + '\n' + CSS + s[i:]
    open(p, 'w', encoding='utf-8').write(s); print('ok', p)
