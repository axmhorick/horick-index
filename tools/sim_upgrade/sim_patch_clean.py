# Clean layout for the Game Sim (Dec 30, 2026): short setup, one screen per snap, four tabs, one field, "Best" call list. Safe to run again.
import sys,re
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
s=re.sub(r'<style>/\*CLEANCSS\*/.*?/\*/CLEANCSS\*/</style>\n?','',s,flags=re.S); s=re.sub(r'<script>/\*CLEAN\*/.*?/\*/CLEAN\*/</script>\n?','',s,flags=re.S)
def R(a,b,mark):
    global s
    if mark in s: return
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# modes can be set from the inline picker; no pop-up on the first visit
R("  function pill() {\n    const setup","  window.NNIMODE = { get, set(m) { try { localStorage.setItem('nniMode', m); } catch (e) {} apply(m, true); }, list: MODES };\n  function pill() {\n    const setup",'window.NNIMODE')
R("else { pill(); if (!location.hash.includes('dynasty')) setTimeout(modal, 400); }","else window.NNIMODE.set('casual');","else window.NNIMODE.set('casual')")
if "sel: '#clNav button'" not in s:
    a=s.index("    { sel: '#callCard .cs-scout, #read'"); b=s.index("  ];",a)
    s=s[:a]+"    { sel: '#clNav button', t: 'Four tabs', b: 'Play is where you call the game. Stats has the numbers, win chance and drives. Coach explains the reads and scouts the other team. More has sound, visuals and the playbook.' },\n"+s[b:]
# phone field: shorter crop, a little wider
R("fieldSVG(cur.g, cur.me, narrow && !full ? 54 : 120)","fieldSVG(cur.g, cur.me, narrow && !full ? 74 : 120, narrow && !full)",'narrow && !full)')
R("function fieldSVG(g, me, span) {","function fieldSVG(g, me, span, crop) {",'span, crop)')
R('<svg viewBox="${vx} 0 ${vw} ${H}" class="ff-svg"','<svg viewBox="${vx} ${crop ? 20 : 0} ${vw} ${crop ? H - 40 : H}" class="ff-svg"','crop ? 20 : 0')
# call sheet on phones: a "Best" tab first, long groups folded
a=s.index("  function tabs() {\n    const c = cc(); if (!c) return;"); b=s.index("  function place() {\n    raf = 0;",a)
s=s[:a]+r'''  function tabs() {
    const c = cc(); if (!c) return;
    c.querySelectorAll('.ps-grid').forEach((grid) => {
      const cols = [...grid.children].filter((x) => x.classList.contains('ps-col'));
      const old = grid.previousElementSibling && grid.previousElementSibling.classList.contains('ps-tabs') ? grid.previousElementSibling : null;
      if (cols.length < 2) { grid.classList.remove('ps-tabbed', 'ps-best'); if (old) old.remove(); return; }
      const names = cols.map((col) => (col.querySelector('.ps-ch') || {}).textContent || ''), stars = grid.querySelectorAll('.ps-row.star').length;
      // the best few: one or two starred calls from each group, so there is always a mix
const SR = cols.map((col) => [...col.querySelectorAll('.ps-row.star')]), top = new Set(); for (let k = 0; k < 6; k++) SR.forEach((L) => { if (L[k] && top.size < 5) top.add(L[k]); }); SR.flat().forEach((r) => r.classList.toggle('cl-top', top.has(r)));
      let pick = names.indexOf(tab); if (pick < 0 && !stars) pick = 0;
      let bar = old; if (!bar) { bar = document.createElement('div'); bar.className = 'ps-tabs'; bar.setAttribute('role', 'tablist'); grid.parentNode.insertBefore(bar, grid); }
      const paint = () => {
        grid.classList.add('ps-tabbed'); grid.classList.toggle('ps-best', pick < 0);
        cols.forEach((col, i) => { col.classList.toggle('on', i === pick); const n = col.querySelectorAll('.ps-row').length; let m = col.querySelector('.cl-more'); const all = col.dataset.all === names[i];
          col.classList.toggle('cl-all', all || n <= 7); if (n > 7 && !m) { m = document.createElement('button'); m.type = 'button'; m.className = 'cl-more'; m.onclick = (e) => { e.stopPropagation(); col.dataset.all = names[i]; openAll[names[i]] = 1; col.classList.add('cl-all'); }; col.appendChild(m); } if (openAll[names[i]]) col.classList.add('cl-all'); if (m) m.textContent = `Show all ${n}`; });
        bar.innerHTML = (stars ? `<button type="button" role="tab" class="ps-tab${pick < 0 ? ' on' : ''}" aria-selected="${pick < 0}" data-pt="-1" style="--c:#ffd24a">Best</button>` : '') + cols.map((col, i) => `<button type="button" role="tab" class="ps-tab${i === pick ? ' on' : ''}" aria-selected="${i === pick}" data-pt="${i}" style="--c:${col.style.getPropertyValue('--c') || ''}">${names[i].replace(/^[^\p{L}]+/u, '')}</button>`).join('');
      };
      paint();
      bar.onclick = (e) => { const t = e.target.closest('[data-pt]'); if (!t) return; e.stopPropagation(); const x = bar.scrollLeft; pick = +t.dataset.pt; tab = pick < 0 ? null : names[pick]; paint(); bar.scrollLeft = x; const n = bar.querySelector('.on'); if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
    });
  }
'''+s[b:] if 'cl-top' not in s else s
R("let G = null, tab = null, raf = 0;","let G = null, tab = null, raf = 0; const openAll = {};",'const openAll')
CSS=r'''<style>/*CLEANCSS*/
/* ---------- setup ---------- */
html body .wrap>div>h1{font-size:22px;line-height:1.15;margin:0}
.wrap>div>.sub,body:not(.hub-on):not(.cl-how) .wrap>p.hint{display:none}
html body #dynBtn{font-size:14px;padding:11px 14px;min-height:0;letter-spacing:.04em}
#setup .cl-lab{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin:12px 0 5px}
#setup #mdPill{display:none}
#clMode small{display:block;font-size:12px;font-weight:500;opacity:.85;margin-top:2px;text-transform:none;letter-spacing:0}
#clModeD{font-size:13.5px;line-height:1.4;color:var(--muted);margin:7px 0 0}
#setup #start{font-size:18px;padding:15px;margin:12px 0 4px!important}
#setup details.cl-d{border-top:1px solid var(--line);margin-top:10px;padding-top:4px}
#setup details.cl-d>summary{cursor:pointer;font-weight:700;font-size:15px;padding:10px 2px;list-style:none;display:flex;justify-content:space-between;gap:10px;align-items:center}
#setup details.cl-d>summary::-webkit-details-marker{display:none}
#setup details.cl-d>summary::after{content:'';width:8px;height:8px;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg);margin-right:6px;flex:none}
#setup details.cl-d[open]>summary::after{transform:rotate(-135deg)}
#setup details.cl-d>summary span{font-weight:500;font-size:13px;color:var(--muted);margin-left:auto}
#setup .cl-d label.toggle{display:flex!important;align-items:center;gap:12px;padding:9px 2px;margin:0;border-bottom:1px solid var(--line)}
#setup .cl-d label.toggle.hidden{display:none!important}
#setup .cl-d label.toggle input{width:20px;height:20px;flex:none;margin:0}
#setup .cl-d label.toggle b{display:block;font-size:14.5px;color:var(--fg)}#setup .cl-d label.toggle i{display:block;font-style:normal;font-size:12.5px;line-height:1.35;color:var(--muted)}
#setup .cl-d .cl-lnk{width:100%;margin-top:8px}
/* ---------- in the game ---------- */
body.cl-game .wrap>div:first-child:not(.card),body.cl-game #dynBtn{display:none}
body.cl-game .wrap{padding-top:8px}
body.cl-game #drumCard,body.cl-game #hubToggle,body.cl-game #hubCard .hub-hide,body.cl-game #csHead,body.cl-game #callJump,body.cl-game #backBtn,body.cl-game #lrnBar .hint,body.cl-game .adv-sit,body.cl-game .ps-hd,body.cl-game .ps-pick{display:none!important}
body.cl-game #hubCard .hub-seg{margin-right:0}
body.cl-game #hubBar{display:none!important}
#clNav{display:none}
body.cl-game #clNav{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;position:fixed;left:0;right:0;bottom:0;z-index:55;padding:6px max(8px,env(safe-area-inset-left)) calc(6px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-right));background:#0b1120;border-top:1px solid rgba(130,160,230,.25)}
#clNav button{border:0;background:transparent;color:#a9b6d6;font:700 14px/1.2 inherit;font-family:inherit;min-height:46px;border-radius:10px;cursor:pointer}
#clNav button[aria-selected=true]{background:rgba(255,210,74,.16);color:#ffd24a}
#clNav button:focus-visible,.cl-seg button:focus-visible,#clRes:focus-visible,#clAdj:focus-visible{outline:2px solid #ffd24a;outline-offset:1px}
body.cl-game{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}
body.cl-game.dock-go #clNav{display:none}
/* what each tab shows */
body.cl-game[data-ct=play] #hubCard,body.cl-game:not([data-ct=play]) #callCard,body.cl-game:not([data-ct=coach]) #clCoach,body.cl-game:not([data-ct=more]) #clMore,body.cl-game:not([data-ct=play]) #replay,body.cl-game:not([data-ct=play]) #ffBox,body.cl-game:not([data-ct=play]) #clRes,body.cl-game:not([data-ct=play]) #clStage,body.cl-game:not([data-ct=play]) #last,body.cl-game:not([data-ct=stats]) #gvStrip,body.cl-game:not([data-ct=play]) #finalLine{display:none!important}
body.cl-game:not([data-ct=play]):not([data-ct=stats]) #report{display:none!important}
body.cl-game #gvOpts,body.cl-game #fxCond{margin:0}
body.cl-game[data-ct=stats] #hubCard [data-hg=teams],body.cl-game[data-ct=stats] #hubCard [data-hg=more],body.cl-game[data-ct=coach] #hubCard .hub-seg,body.cl-game[data-ct=more] #hubCard .hub-seg{display:none}
body.cl-game #again{display:none}
body.cl-game #clMore #again{display:block}
#clMore .btn{width:100%;margin-top:8px}#clMore label{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:14.5px}#clMore label input{width:20px;height:20px;margin:0}
#clCoach details{border-bottom:1px solid var(--line);padding:4px 0}#clCoach details>summary{font-size:15px;font-weight:700;padding:9px 0;cursor:pointer}
body.cl-game #tourTip{bottom:calc(84px + env(safe-area-inset-bottom,0px))!important;top:auto!important}
body.cl-game #soundBox{bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}
/* private copy: its TV score bar with logos is the one scoreboard */
body.cl-game.sb-on .cl-play>.score,body.cl-game #sbOv{display:none!important}
body.cl-game #sbBar{margin:0;border-radius:10px;overflow:hidden}
body.cl-game:not([data-ct=more]) #sbBar>:not(.sb-row),body.cl-game:not([data-ct=more]) #sbOn,body.cl-game:not([data-ct=coach]) #rsChip{display:none!important}
body.cl-game.sb-on #ffBox{border-radius:10px}
/* score */
body.cl-game #game .score{min-height:0;padding:8px 10px;margin:0}
body.cl-game #game .score .pts{font-size:34px;line-height:1}
body.cl-game #game .score .tsub{font-size:12.5px;white-space:nowrap}
body.cl-game #game .score .poss{font-size:0}body.cl-game #game .score .poss::before{content:'●';font-size:12px}
body.cl-game #game .score .mid #mute{display:none}
body.cl-game #game .score #clock{margin-top:2px}
body.cl-game #sit{font-size:16px;padding:7px 10px;margin:6px 0;line-height:1.25}
body.cl-game .cl-play{padding:10px}
/* one stage: the replay or the next look, never both */
#clStage{position:relative}
.cl-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:rgba(5,8,16,.55);border:1px solid var(--line);border-radius:10px;padding:3px;margin:6px 0}
.cl-seg button{border:0;background:transparent;color:#a9b6d6;font:700 13.5px/1.2 inherit;font-family:inherit;min-height:36px;border-radius:7px;cursor:pointer}
.cl-seg button[aria-pressed=true]{background:rgba(130,160,230,.24);color:#fff}
body.cl-game[data-cs=next] #replay,body.cl-game[data-cs=last] #ffBox{display:none!important}
body.cl-game #ffBox{margin:0}
body.cl-game #replay{margin:0}
body.cl-game #replay .bc-ctl{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:6px;scrollbar-width:none;margin-top:6px}
body.cl-game #replay .bc-ctl .btn{flex:0 0 auto!important;width:auto!important;min-width:0;max-width:none!important;font-size:13px;padding:8px 11px;margin:0;min-height:38px;overflow:visible}
#clRes{display:block;width:100%;text-align:left;border:0;border-left:4px solid var(--rc,#7f8db0);background:rgba(8,12,22,.6);color:var(--fg);border-radius:8px;padding:9px 12px;margin:8px 0 0;font:500 14px/1.4 inherit;font-family:inherit;cursor:pointer}
#clRes[hidden]{display:none!important}
#clRes b{display:block;font-size:17px;line-height:1.2}
#clRes span{color:#c3cde6}#clRes em{font-style:normal;color:#8fb7ff;font-weight:700;white-space:nowrap}
body.cl-game:not(.cl-open) #last{display:none}
body.cl-game #last{margin:6px 0 0;font-size:14px}
/* final */
body.cl-game #sit:empty{display:none}
body.cl-game.cl-over #dynReturn{margin:10px 0!important}
body.cl-game.cl-over #clRes,body.cl-game.cl-over #clStage,body.cl-game.cl-over #replay,body.cl-game.cl-over #ffBox,body.cl-game.cl-over #last{display:none!important}
body.cl-game.cl-over[data-ct=play] #again{display:block;width:100%;margin:10px 0}
/* calls */
body.cl-game #callCard{padding:12px}
body.cl-game #callTitle{list-style:none;pointer-events:none;font-size:17px!important}body.cl-game #callTitle::-webkit-details-marker{display:none}
body.cl-game #callCard:not(.cl-adj) #tactBar,body.cl-game #callCard:not(.cl-adj) #lrnBar,body.cl-game #callCard:not(.cl-adj) .adv-tools,body.cl-game #callCard:not(.cl-adj) .pro-tempo,body.cl-game #callCard:not(.cl-adj) .pro-tn,body.cl-game #callCard:not(.cl-adj) .milk-tog,body.cl-game #callCard:not(.cl-adj) #calls>details.sec{display:none!important}
#clAdj{display:none}
body.cl-game #clAdj{display:block;width:100%;border:1px solid var(--line);background:transparent;color:#c3cde6;font:700 14px/1.2 inherit;font-family:inherit;min-height:42px;border-radius:10px;margin:10px 0 0;cursor:pointer}
body.cl-game #callCard .gd-head{font-size:14px;padding:8px 11px;margin:8px 0;line-height:1.35}
body.cl-game #callCard .ps{border:0;background:none;margin:0;overflow:visible}
body.cl-game .ps-tabs{top:0;padding:8px 0;margin:0}
body.cl-game .ps-tab{font-family:inherit;min-height:38px;font-size:14px;padding:8px 13px}
.ps-grid.ps-tabbed.ps-best>.ps-col{display:block;border:0}
.ps-grid.ps-tabbed.ps-best .ps-row:not(.cl-top):not(.sel),.ps-grid.ps-tabbed.ps-best .cl-more,.ps-col.cl-all .cl-more{display:none}
.ps-grid.ps-tabbed:not(.ps-best) .ps-col:not(.cl-all) .ps-row:not(.sel):nth-of-type(n+8){display:none}
.cl-more{width:100%;border:0;background:transparent;color:#8fb7ff;font:700 14px/1.2 inherit;font-family:inherit;min-height:44px;cursor:pointer}
body.cl-game .ps-row{padding:10px 10px;border-bottom:1px solid rgba(130,160,230,.14)}
body.cl-game .ps-nm{font-size:15.5px}
body.cl-game .ps-w{font-size:13px;line-height:1.35}
body.cl-game .ps-row:not(.sel) .ps-fs{display:none}
body.cl-game .ps-row.star{background:none;border-left-color:transparent}
body.cl-game .ps-row.sel{border-left-color:#35d07f}
body.cl-game .ps-dg{width:34px;height:32px;line-height:30px}
body.cl-game .ps-fc{padding:7px 10px;font-size:13px}
body.cl-game #callCard .row:has(>#auto){display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px!important}
body.cl-game #callCard .row>.btn{font-size:13px;padding:9px 6px;min-height:42px;margin:0;box-shadow:none}
body.cl-game #calls.cs-box{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}
body.cl-game #calls.cs-box .cs-grp,body.cl-game #calls.cs-box .cs-gb{display:contents}
body.cl-game #calls.cs-box .cs-gh,body.cl-game #calls.cs-box .cs-pb{display:none}
body.cl-game #calls.cs-box>:not(.cs-grp){grid-column:1/-1}
body.cl-game #calls .cs-gb>button{min-height:56px;padding:9px 11px;position:relative;font-size:15px}
body.cl-game #calls .cs-gb>button svg{display:none}
body.cl-game #calls .cs-gb>button small{font-size:12.5px;line-height:1.3;margin-top:2px}
body.cl-game #calls .cs-st{margin-top:3px;font-size:12px}
body.cl-game.m-casual #clAdj{display:none}
.ps-best>.ps-col:not(:has(.cl-top)):not(:has(.sel)){display:none!important}
@media (min-width:980px){
  body.cl-game #clNav{left:50%;right:auto;transform:translateX(-50%);width:520px;border:1px solid rgba(130,160,230,.25);border-radius:14px 14px 0 0}
  html body.hub-on.cl-game[data-ct=play] #game>.card:has(#field){grid-column:1}
  html body.hub-on.cl-game:not([data-ct=play]) #game>.card:has(#field),html body.hub-on.cl-game #game>#hubCard,html body.hub-on.cl-game #game>#clCoach,html body.hub-on.cl-game #game>#clMore{grid-column:1 / -1;grid-row:auto}
  html body.hub-on.cl-game #game>#callCard{max-height:calc(100vh - 90px)}
  body.cl-game #game .score .pts{font-size:44px}
  html body.hub-on.cl-game:not([data-ct=play]) #game:not(.hidden),html body.hub-on.cl-game.cl-over #game:not(.hidden){max-width:820px;margin:0 auto}
  html body.hub-on.cl-game.cl-over[data-ct=play] #game>.card:has(#field){grid-column:1 / -1}
  body.cl-game #callCard .ps-go .dock-k{display:none}
}
/*/CLEANCSS*/</style>
'''
JS=r'''<script>/*CLEAN*/
// Clean layout (Dec 30): a short setup screen, then one screen per snap with four tabs: Play, Stats, Coach, More.
// Nothing is removed. Pieces are only shown, hidden or moved, so the engine, Dynasty and the hub keep working.
(function () {
  const $ = (id) => document.getElementById(id), B = document.body, el = (t, a, h) => { const e = document.createElement(t); Object.assign(e, a || {}); if (h != null) e.innerHTML = h; return e; };
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---------- setup ----------
  const LAB = { coachMode: ['Coaching tips', 'Reads, plain-English terms and a postgame report'], advMode: ['Full call sheet', 'Pick personnel, formation and concept'], replayOn: ['Animated replays', 'Watch each snap'], bcOn: ['TV camera', 'Replays on a real field, plus halftime and final screens'], gdHeadOn: ['Headset and sideline', 'Suggested calls, fatigue, injuries, challenges'], rxOn: ['Reaction clips', 'Short crowd and coach videos on big plays'], soundOn: ['Sound', 'Crowd, whistle, bands and fight songs'], followPlan: ['Show my game plan’s calls', 'Marks them on the play buttons'] };
  const MD = { casual: ['Casual', 'Pick from a few simple plays.'], coord: ['Coordinator', 'Call real concepts off a call sheet, with a suggestion every snap.'], fm: ['Manager', 'Everything on: scripts, tempo, charts and analytics.'] };
  function mode() { const w = $('clMode'); if (!w || !window.NNIMODE) return; const m = NNIMODE.get() || 'casual'; w.innerHTML = Object.entries(MD).map(([k, v]) => `<button type="button" data-cm="${k}" class="${k === m ? 'on' : ''}" aria-pressed="${k === m}">${v[0]}</button>`).join(''); $('clModeD').textContent = MD[m][1]; }
  function setup() {
    const S = $('setup'), go = $('start'); if (!S || $('clMode')) return;
    const h = S.querySelector('.h2'); if (h) h.textContent = 'Pick a game';
    for (const [id, [t, d]] of Object.entries(LAB)) { const i = $(id), l = i && i.closest('label'); if (l) { [...l.childNodes].forEach((n) => { if (n !== i) n.remove(); }); l.appendChild(el('span', {}, `<b>${t}</b><i>${d}</i>`)); } }
    const seg = el('div', { className: 'seg', id: 'clMode' }); seg.onclick = (e) => { const b = e.target.closest('[data-cm]'); if (b) { NNIMODE.set(b.dataset.cm); mode(); } };
    const proj = $('proj'), side = $('side'); side.after(el('div', { className: 'cl-lab' }, 'How much do you want to control?'), seg, el('p', { id: 'clModeD' }), proj, go);
    const sec = (t, sub) => { const d = el('details', { className: 'cl-d' }, `<summary>${t}<span>${sub}</span></summary>`); return d; };
    const prep = sec('Prepare', 'Plan, scouting, quiz'), opt = sec('Options', 'Weather, replays, sound');
    const fx = S.querySelector('.fx-sel'), fl = fx && fx.previousElementSibling; [fl, fx, ...Object.keys(LAB).map((i) => $(i) && $(i).closest('label'))].forEach((x) => { if (x) opt.appendChild(x); });
    const tour = el('button', { type: 'button', className: 'btn cl-lnk', textContent: 'Show me around in my next game' }); tour.onclick = () => { try { localStorage.removeItem('nniTour'); } catch (e) {} tour.textContent = 'Done. The tour starts at kickoff'; };
    const how = el('button', { type: 'button', className: 'btn cl-lnk', textContent: 'How the sim works' }); how.onclick = () => { const o = B.classList.toggle('cl-how'); if (o) { const p = $('game').nextElementSibling; if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
    opt.append(tour, how); go.after(prep, opt);
    const sweep = () => { // everything else on the setup card goes under Prepare (some of it arrives late)
      const keep = new Set([h, $('mode'), $('slateBox'), $('anyBox'), side, seg, $('clModeD'), proj, go, prep, opt, $('mdPill')]);
      [...S.children].forEach((c) => { if (keep.has(c) || c.classList.contains('cl-lab') || (c.tagName === 'LABEL' && c.nextElementSibling === side)) return; prep.appendChild(c); });
    };
    sweep(); let n = 0; const mo = new MutationObserver(() => { if (n++ < 60) sweep(); mode0(); }); mo.observe(S, { childList: true });
    mode();
  }
  const mode0 = () => {};

  // ---------- the game ----------
  const TABS = [['play', 'Play'], ['stats', 'Stats'], ['coach', 'Coach'], ['more', 'More']]; let G = null, ME = null, timer = 0, touched = false;
  const hub = (g) => { const b = document.querySelector(`#hubCard [data-hg="${g}"]`); if (b) b.click(); };
  function tab(t, quiet) { B.dataset.ct = t; document.querySelectorAll('#clNav button').forEach((b) => b.setAttribute('aria-selected', b.dataset.ct === t)); if (t === 'stats') { const on = document.querySelector('#hubCard [aria-selected=true]'); if (!on || !/live|stats/.test(on.dataset.hg)) hub('live'); } if (t === 'coach') hub('teams'); if (t === 'more') hub('more'); if (!quiet) window.scrollTo(0, 0); }
  function stage(k) { B.dataset.cs = k; const s = $('clStage'); if (s) s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cs === k)); if (k === 'next') window.dispatchEvent(new Event('resize')); }
  function build() {
    const gm = $('game'), f = $('field'); if (!gm || !f) return; const card = f.closest('.card'), call = $('callCard'); card.classList.add('cl-play');
    if (!$('clNav')) { const n = el('nav', { id: 'clNav' }, TABS.map(([k, l]) => `<button type="button" role="tab" data-ct="${k}">${l}</button>`).join('')); n.setAttribute('role', 'tablist'); n.onclick = (e) => { const b = e.target.closest('[data-ct]'); if (b) tab(b.dataset.ct); }; B.appendChild(n); }
    if (!$('clStage')) { const s = el('div', { id: 'clStage', className: 'cl-seg' }, '<button type="button" data-cs="last">Last play</button><button type="button" data-cs="next">Next snap</button>'); s.onclick = (e) => { const b = e.target.closest('[data-cs]'); if (b) { touched = true; clearTimeout(timer); stage(b.dataset.cs); } }; $('sit').after(s); }
    if (!$('clRes')) { const r = el('button', { id: 'clRes', type: 'button' }); r.onclick = () => { const o = B.classList.toggle('cl-open'); r.setAttribute('aria-expanded', o); const m = r.querySelector('em'); if (m) m.textContent = o ? 'Less' : 'Details'; }; $('last').before(r); }
    if (!$('clAdj')) { const a = el('button', { id: 'clAdj', type: 'button', textContent: 'Tempo, timeouts and custom calls' }); a.onclick = () => { const o = call.classList.toggle('cl-adj'); a.textContent = o ? 'Hide extra controls' : 'Tempo, timeouts and custom calls'; a.setAttribute('aria-expanded', o); }; const row = $('auto').closest('.row'); row.before(a); $('auto').textContent = 'Call it for me'; $('simDrive').textContent = 'Sim drive'; $('simAll').textContent = 'Sim to end'; }
    if (!$('clCoach')) { const c = el('div', { id: 'clCoach', className: 'card' }, '<div class="h2">Coach’s notes</div>'); call.after(c); }
    if (!$('clMore')) { const c = el('div', { id: 'clMore', className: 'card' }, '<div class="h2">Game settings</div>'); call.after(c); const m = el('button', { type: 'button', className: 'btn', id: 'clSnd' }); const lab = () => { m.textContent = /🔇|off/i.test($('mute').textContent) ? 'Turn sound on' : 'Turn sound off'; }; m.onclick = () => { $('mute').click(); lab(); }; lab(); c.append(m, $('again')); $('again').textContent = 'Quit and start a new game'; }
    adopt(); order();
  }
  // pieces that other scripts create on their own schedule
  function adopt() {
    const co = $('clCoach'), mo = $('clMore'); if (!co) return;
    const a = document.querySelector('.cs-scout'), b = document.querySelector('.hub-film'), v = $('gvOpts'), w = $('fxCond');
    if (a && a.parentNode !== co) co.appendChild(a); if (b && b.parentNode !== co) { co.appendChild(b); b.open = true; }
    if (v && v.parentNode !== mo) { mo.insertBefore(v, mo.children[1]); } if (w && w.parentNode !== co) co.insertBefore(w, co.children[1]);
  }
  function order() { // score, situation, stage, result, then the calls
    const s = $('clStage'), ff = $('ffBox'), rp = $('replay'), r = $('clRes'), l = $('last'); if (!s || !rp) return;
    const sb = $('sbBar'), sc = document.querySelector('.cl-play>.score'); if (sb && sc && sc.previousElementSibling !== sb) sc.before(sb);
    let p = s; for (const x of [ff, rp, r, l]) { if (!x) continue; if (p.nextElementSibling !== x) p.after(x); p = x; }
  }
  const signed = (y) => (y > 0 ? '+' + y : y < 0 ? '−' + -y : 'No gain');
  function result(e, g) {
    const r = $('clRes'); if (!r) return; if (!e) { r.hidden = true; return; } r.hidden = false; const t = String(e.text || '').replace(/<[^>]+>/g, ''), mine = e.side === ME, y = e.yards || 0; let h, c = '';
    const good = (x) => { c = x === (mine || ME === 'watch') ? '#35d07f' : '#ff7a88'; };
    if (/NO GOOD|no good|misses|missed/i.test(t) && /kick|field goal|extra/i.test(t)) { h = 'No good'; good(false); } else if (/TOUCHDOWN/.test(t)) { h = 'Touchdown'; good(e.res !== 'int' && !e.retSide); } else if (/SAFETY/.test(t)) { h = 'Safety'; good(false); } else if (e.res === 'int' || /INTERCEPTED/.test(t)) { h = 'Intercepted'; good(false); } else if (/FUMBLE/.test(t) && e.res === 'fumble') { h = 'Fumble'; good(false); }
    else if (/field goal is GOOD|is good/i.test(t)) { h = 'It’s good'; good(true); } else if (/punt/i.test(e.offKey || '')) h = 'Punt'; else if (/^ko_/.test(e.offKey || '')) h = 'Kickoff'; else if (e.type === 'info' || !e.offKey) h = ''; else if (e.res === 'sack') { h = `Sacked, ${signed(y)}`; good(false); } else if (e.res === 'inc') { h = 'Incomplete'; good(false); }
    else { const fd = e.togo && y >= e.togo; h = (y ? signed(y) + (Math.abs(y) === 1 ? ' yard' : ' yards') : 'No gain') + (fd ? ', first down' : ''); good(fd || y >= 4); } if (/🚩|flag|penalty/i.test(t) && h && !/Touchdown/.test(h)) h = 'Flag. ' + h;
    const full = ($('last').textContent || t).replace(/\s+/g, ' ').trim(), at = full.search(/they (showed|ran|called|came out)[^.]*\.\s/i), short = at >= 0 ? full.slice(at).replace(/^[^.]*\.\s*/, '') : full; r.style.setProperty('--rc', c || '#7f8db0'); const cut = short.length > 110 ? short.slice(0, 107).replace(/\s\S*$/, '') + '…' : short; B.classList.remove('cl-open'); r.innerHTML = `${h ? `<b>${h}</b>` : ''}<span>${esc(cut)}</span> <em>Details</em>`;
  }
  function over() { const o = !!(G && G.over), a = $('again'), m = $('clMore'); B.classList.toggle('cl-over', o); if (!a || !m) return; const rep = $('report'); const dr = $('dynReturn'); if (dr && a.previousElementSibling !== dr) a.before(dr); if (o && rep && a.parentNode === m) { if (dr) rep.before(dr); rep.before(a); a.textContent = 'New game'; } else if (!o && a.parentNode !== m) { if (dr) m.appendChild(dr); m.appendChild(a); a.textContent = 'Quit and start a new game'; } }
  function after(ev) {
    const d = ev.detail || {}; G = d.g || G; if (d.me) ME = d.me; over(); adopt(); order(); result(d.entry, G);
    const has = !!document.querySelector('#replay canvas, #replay svg'), s = $('clStage'); clearTimeout(timer); touched = false; if (s) s.style.display = has && !(G && G.over) ? '' : 'none';
    if (has) { stage('last'); if (!(G && G.over)) timer = setTimeout(() => { if (!touched) stage('next'); }, 5200); } else stage('next');
    if (G && G.over) { $('clAdj') && $('callCard').classList.remove('cl-adj'); }
    if (B.dataset.ct === 'play' && scrollY > 60) window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  window.addEventListener('nni:start', (ev) => { G = ev.detail && ev.detail.g; ME = ev.detail && ev.detail.me; B.classList.add('cl-game'); B.classList.remove('hub-hidden', 'cl-how', 'cl-open'); build(); over(); tab('play'); stage('next'); $('clStage').style.display = 'none'; result(null); let n = 0; const t = setInterval(() => { B.classList.remove('hub-hidden'); adopt(); order(); over(); if (++n > 8) clearInterval(t); }, 150); });
  window.addEventListener('nni:after', (ev) => { after(ev); setTimeout(() => { adopt(); order(); }, 280); });
  const off = () => { const g = $('game'); if (g && g.classList.contains('hidden')) { B.classList.remove('cl-game', 'cl-open', 'cl-over'); clearTimeout(timer); } };
  function init() { setup(); const g = $('game'); if (g) new MutationObserver(off).observe(g, { attributes: true, attributeFilter: ['class'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0)); else setTimeout(init, 0);
})();
/*/CLEAN*/</script>
'''
i=s.index('</head>') if '</head>' in s else s.index('<body'); s=s[:i]+CSS+s[i:]
i=s.rindex('</body>') if '</body>' in s else len(s); s=s[:i]+JS+s[i:]
open(f,'w',encoding='utf-8').write(s); print('clean layout ok',f)
