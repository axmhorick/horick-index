/*DOCK*/
// Always-reachable play call: the "Break the huddle" bar is pinned to the bottom of the screen once a play is picked,
// a "Your call" button jumps back to the call sheet when it's scrolled away, Enter snaps the ball on a keyboard,
// and on phones the call sheet is split into tabs (Runs, Quick game, ...) instead of one very long list.
(function () {
  const mob = () => matchMedia('(max-width:979px)').matches;
  const cc = () => document.getElementById('callCard');
  let G = null, tab = null, raf = 0;
  const jump = document.createElement('button');
  jump.id = 'callJump'; jump.type = 'button'; jump.textContent = '📋 Your call ↓';
  jump.addEventListener('click', (e) => { e.stopPropagation(); const c = cc(); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  document.body.appendChild(jump);

  function tabs() {
    const c = cc(); if (!c) return;
    c.querySelectorAll('.ps-grid').forEach((grid) => {
      const cols = [...grid.children].filter((x) => x.classList.contains('ps-col'));
      const old = grid.previousElementSibling && grid.previousElementSibling.classList.contains('ps-tabs') ? grid.previousElementSibling : null;
      if (!mob() || cols.length < 2) { grid.classList.remove('ps-tabbed'); if (old) old.remove(); return; }
      const names = cols.map((col) => (col.querySelector('.ps-ch') || {}).textContent || '');
      let pick = names.indexOf(tab);
      if (pick < 0) { pick = cols.findIndex((col) => col.querySelector('.ps-row.sel')); }
      if (pick < 0) { pick = cols.findIndex((col) => col.querySelector('.ps-row.star')); }
      if (pick < 0) pick = 0;
      const sel = cols.findIndex((col) => col.querySelector('.ps-row.sel'));
      if (sel >= 0 && names.indexOf(tab) < 0) pick = sel;
      grid.classList.add('ps-tabbed');
      cols.forEach((col, i) => col.classList.toggle('on', i === pick));
      let bar = old;
      if (!bar) { bar = document.createElement('div'); bar.className = 'ps-tabs'; grid.parentNode.insertBefore(bar, grid); }
      bar.innerHTML = cols.map((col, i) => `<span class="ps-tab${i === pick ? ' on' : ''}" tabindex="0" data-pt="${i}" style="--c:${col.style.getPropertyValue('--c') || ''}">${names[i]}<span class="n">${col.querySelectorAll('.ps-row').length}</span></span>`).join('');
      bar.onclick = (e) => {
        const t = e.target.closest('[data-pt]'); if (!t) return; e.stopPropagation();
        const i = +t.dataset.pt; tab = names[i];
        cols.forEach((col, j) => col.classList.toggle('on', j === i));
        bar.querySelectorAll('.ps-tab').forEach((x, j) => x.classList.toggle('on', j === i));
        const top = bar.getBoundingClientRect().top; if (top < 0 || top > innerHeight * 0.5) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
  }

  function place() {
    raf = 0;
    const c = cc(); if (!c) return;
    const go = c.querySelector('.ps-go');
    if (go) {
      if (!mob()) { const r = c.getBoundingClientRect(); go.style.left = (r.left + 14) + 'px'; go.style.width = Math.max(240, r.width - 28) + 'px'; }
      else { go.style.left = ''; go.style.width = ''; }
      if (!mob() && !go.querySelector('.dock-k') && go.querySelector('[data-ago]')) { const k = document.createElement('span'); k.className = 'dock-k'; k.textContent = 'or press Enter'; go.appendChild(k); }
    }
    document.body.classList.toggle('dock-go', !!go);
    const r = c.getBoundingClientRect();
    const seen = r.top < innerHeight - 140 && r.bottom > 160;
    const live = !!(G && !G.over) && c.offsetParent !== null && !!c.querySelector('#calls button, .ps-row, .adv-pick button, [data-abuild]');
    jump.classList.toggle('on', live && !seen && !go);
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(place); };
  function refresh() { tabs(); later(); }

  let mo = null;
  function watch() {
    const c = cc(); if (!c || mo) return;
    mo = new MutationObserver(() => { mo.disconnect(); refresh(); mo.observe(c, { childList: true, subtree: true }); });
    mo.observe(c, { childList: true, subtree: true });
  }
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', refresh);
  window.addEventListener('nni:start', (e) => {
    G = e.detail && e.detail.g; tab = null; watch();
    setTimeout(() => { const gm = document.getElementById('game'); if (gm && gm.getBoundingClientRect().top > 40) gm.scrollIntoView({ behavior: 'smooth', block: 'start' }); refresh(); }, 60);
  });
  window.addEventListener('nni:after', refresh);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.matches('input, textarea, select, button, a, [contenteditable]') || t.closest('[role=button]'))) return;
    let go = document.querySelector('#callCard .ps-go [data-ago], #callCard .ps-go .btn.primary');
    if (!go) go = [...document.querySelectorAll('#calls button.btn.primary')].find((b) => b.offsetParent !== null && /snap it/i.test(b.textContent)) || null;
    if (go && go.offsetParent !== null) { e.preventDefault(); go.click(); }
  });
  setTimeout(() => { watch(); refresh(); }, 300);
})();
/*/DOCK*/
