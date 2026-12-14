/*HUB*/
// 🧭 The No Name Index: Game hub layout. The play stays up top (scoreboard, field, replay, your call); everything
// else lives in one tabbed hub: Live (win %, highlights, plays, drives), Stats (box score, team stats, flags,
// 4th downs), Teams (matchups, squads, game plan) and More (playbook, drumline, how it works). A slim scoreboard
// follows you down the page; on a wide screen the hub sits in its own column next to the action.
const NNIHUB = (() => {
  const $ = (id) => document.getElementById(id);
  const G = {
    live: ['📡 Live', [['wp', '📈 Win %', 'fm:wp'], ['hl', '🎬 Highlights', 'fm:hl'], ['pbp', '📝 Plays', 'log'], ['drv', '🗺️ Drives', 'drv']]],
    stats: ['📊 Stats', [['box', '🧾 Box score', 'box'], ['ts', '📊 Team stats', 'ts'], ['pen', '🚩 Flags', 'fm:pen'], ['fd', '🧮 4th downs', 'fm:fd']]],
    teams: ['🧑‍🤝‍🧑 Teams', [['mu', '⚔️ Matchups', 'fm:mu'], ['sq', '📋 Squads', 'fm:sq'], ['plan', '🗒️ Game plan', 'plan']]],
    more: ['⋯ More', [['pb', '📖 Playbook', 'pb'], ['snd', '🥁 Drumline', 'snd'], ['how', 'ℹ️ How it works', 'how']]],
  };
  let st = { g: 'live', c: 'wp' };
  try { const s = JSON.parse(localStorage.getItem('nniHub') || 'null'); if (s && G[s.g]) st = s; } catch (e) {}
  const save = () => { try { localStorage.setItem('nniHub', JSON.stringify(st)); } catch (e) {} };
  let built = false;
  function pane(k) { return document.querySelector(`#hubCard [data-pane="${k}"]`); }
  function move(el, k) { const p = pane(k); if (el && p && el.parentNode !== p) p.appendChild(el); }
  function build() {
    if ($('hubCard')) return;
    const call = $('callCard'); if (!call) return;
    const c = document.createElement('div'); c.className = 'card'; c.id = 'hubCard';
    c.innerHTML = `<div class="hub-seg" role="tablist">${Object.entries(G).map(([k, [l]]) => `<button role="tab" data-hg="${k}">${l}</button>`).join('')}</div><div class="hub-chips" id="hubChips"></div>
      <div class="hub-panes">${['fm', 'log', 'drv', 'box', 'ts', 'plan', 'pb', 'snd', 'how'].map((k) => `<div data-pane="${k}" hidden></div>`).join('')}</div>`;
    const rep = $('report'); (rep || call).after(c);
    c.addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-hg]'); if (a) { st.g = a.dataset.hg; st.c = G[st.g][1].find((x) => avail(x))[0]; save(); show(); return; }
      const b = ev.target.closest('[data-hc]'); if (b) { st.c = b.dataset.hc; save(); show(); }
    });
    built = true;
  }
  function avail(x) {
    if (x[2] === 'plan') { const pc = $('planCard'); return pc && !pc.classList.contains('hidden'); }
    if (x[2] === 'snd') { const d = $('drumCard'); return d && !d.classList.contains('hidden'); }
    if (x[2] === 'drv') return !!$('bcDriveBody');
    if (x[2].startsWith('fm:')) return !!$('fmBody');
    return true;
  }
  function adopt() { // move each piece of the old layout into its pane (safe to run again: new pieces show up later)
    build(); if (!built) return;
    move($('fmBody'), 'fm'); const fc = $('fmCard'); if (fc) fc.classList.add('hub-gone');
    move($('log'), 'log'); move($('box'), 'box'); move($('stats'), 'ts');
    const dv = $('bcDriveBody'); if (dv) { move(dv, 'drv'); const dc = $('bcDrive'); if (dc) dc.classList.add('hub-gone'); }
    const pg = $('planGame'); if (pg) { move(pg, 'plan'); const pc = $('planCard'); if (pc) pc.classList.add('hub-gone'); }
    const pb = $('pbCard'); if (pb && !pb.classList.contains('hub-gone')) { [...pb.children].forEach((x) => pane('pb').appendChild(x)); pb.classList.add('hub-gone'); }
    const dr = $('drumCard'); if (dr && !dr.dataset.hub) { const d = dr.querySelector('details'); if (d) [...d.children].filter((x) => x.tagName !== 'SUMMARY').forEach((x) => pane('snd').appendChild(x)); dr.dataset.hub = '1'; dr.classList.add('hub-shell'); }
    const how = pane('how'); if (how && !how.dataset.done) { const gm = $('game'); let n = gm && gm.nextElementSibling; const L = []; while (n && n.matches && n.matches('p.hint')) { L.push(n); n = n.nextElementSibling; } L.forEach((x) => how.appendChild(x)); how.dataset.done = '1'; }
    // empty shells of the old cards: hide them
    document.querySelectorAll('#game > .card').forEach((cd) => { if (cd.id === 'hubCard' || cd.id === 'callCard' || cd.id === 'report' || cd.querySelector('#field')) return; const body = cd.querySelector('details'); const left = body ? [...body.children].filter((x) => x.tagName !== 'SUMMARY') : [...cd.children]; if (!left.length || cd.id === 'fmCard' || cd.id === 'bcDrive' || cd.id === 'planCard' || cd.id === 'pbCard') cd.classList.add('hub-gone'); });
    filmFold();
    show();
  }
  function filmFold() { // the film room folds away under the replay
    const f = $('film'); if (!f || f.closest('.hub-film')) return;
    const d = document.createElement('details'); d.className = 'hub-film'; let open = false; try { open = localStorage.getItem('nniFilm') === '1'; } catch (e) {}
    d.open = open; d.innerHTML = '<summary>🎬 Film room: why it worked (or didn’t)</summary>'; f.before(d); d.appendChild(f);
    d.addEventListener('toggle', () => { try { localStorage.setItem('nniFilm', d.open ? '1' : '0'); } catch (e) {} });
  }
  function show() {
    const c = $('hubCard'); if (!c) return;
    const chips = G[st.g][1].filter(avail); if (!chips.some((x) => x[0] === st.c)) st.c = (chips[0] || G[st.g][1][0])[0];
    c.querySelectorAll('[data-hg]').forEach((b) => b.setAttribute('aria-selected', b.dataset.hg === st.g ? 'true' : 'false'));
    $('hubChips').innerHTML = chips.map(([k, l]) => `<button data-hc="${k}" class="${k === st.c ? 'on' : ''}">${l}</button>`).join('');
    const it = G[st.g][1].find((x) => x[0] === st.c), target = it ? it[2] : 'log', pk = target.startsWith('fm:') ? 'fm' : target;
    c.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== pk; });
    if (target.startsWith('fm:')) { const t = document.querySelector(`#fmCard [data-fmt="${target.slice(3)}"]`); if (t && !t.classList.contains('on')) t.click(); }
  }

  // ---------- slim scoreboard that follows you down the page ----------
  let io = null;
  function bar() {
    let b = $('hubBar'); if (!b) { b = document.createElement('button'); b.id = 'hubBar'; b.type = 'button'; b.setAttribute('aria-label', 'Back to the field'); document.body.appendChild(b); b.onclick = () => { const f = $('field'); if (f) f.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
    const t = (id) => (($(id) || {}).textContent || '').trim();
    let wp = '';
    try { const g = window.NNIFM && NNIFM.game; if (g && typeof SimEngine !== 'undefined') { const p = SimEngine.wp(g); wp = `<span class="hb-wp"><i style="width:${Math.round(p * 100)}%;background:${g.home.color}"></i></span>`; } } catch (e) {}
    b.innerHTML = `<span class="hb-s"><b>${t('awayName')}</b> ${t('awayPts')}<span class="hb-d">–</span>${t('homePts')} <b>${t('homeName')}</b></span><span class="hb-c">${t('clock')}</span><span class="hb-sit">${t('sit')}</span>${wp}`;
    if (!io) { const sc = document.querySelector('#game .score'); if (sc && 'IntersectionObserver' in window) { io = new IntersectionObserver(([e]) => { const gm = $('game'); $('hubBar').classList.toggle('on', !e.isIntersecting && gm && !gm.classList.contains('hidden')); }); io.observe(sc); } }
  }
  const tick = () => requestAnimationFrame(() => { try { adopt(); bar(); } catch (e) { console.error(e); } });
  window.addEventListener('nni:start', () => { document.body.classList.add('hub-on'); tick(); setTimeout(tick, 300); });
  window.addEventListener('nni:after', () => { tick(); setTimeout(() => { try { adopt(); bar(); } catch (e) {} }, 250); });
  document.addEventListener('click', (ev) => { if (ev.target.closest('#again')) { document.body.classList.remove('hub-on'); const b = $('hubBar'); if (b) b.classList.remove('on'); } if (ev.target.closest('#hubCard, #calls, #auto, #simDrive, #simAll, [data-fmflip]')) setTimeout(bar, 60); });
  return { adopt, show };
})();
