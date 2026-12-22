/*CZ*/ // Collapsible Dynasty sections (Dec 21): every card header collapses (remembered per tab), every <details> remembers
// how you left it, and each tab gets Collapse all / Expand all. Works on top of whatever the tab renders.
(() => {
  const KEY = 'nniCz', box = () => document.getElementById('dyn');
  let M = {}; try { M = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { M = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { } };
  const tabOf = () => { try { return (window.NNIDynasty && NNIDynasty.curTab && NNIDynasty.curTab()) || 'x'; } catch (e) { return 'x'; } };
  const norm = (t) => (t || '').replace(/[\d$%,.·↗↘→]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const headOf = (el) => {
    if (el.classList.contains('bc-card')) return el.querySelector(':scope > .bc-cht') || null;
    if (el.classList.contains('bc-act')) return el.querySelector(':scope > .bc-at2') || null;
    if (el.classList.contains('gm')) { const f = el.firstElementChild; return f && f.tagName === 'B' ? f : null; }
    return null;
  };
  let busy = false;
  function enhance() {
    const B = box(); if (!B || busy) return; busy = true;
    try {
      const T = tabOf(), cards = [...B.querySelectorAll('div.bc-card, div.gm, div.bc-act')];
      let n = 0;
      for (const el of cards) {
        const h = headOf(el); if (!h) continue; n++;
        if (!el.dataset.cz) {
          el.dataset.cz = T + '|' + norm(h.textContent); h.classList.add('cz-h'); h.title = 'Tap to collapse or expand';
        }
        el.classList.toggle('cz-shut', M[el.dataset.cz] === 0);
      }
      for (const d of B.querySelectorAll('details')) {
        if (d.classList.contains('mail') || d.dataset.czd) continue;
        const s = d.querySelector(':scope > summary'); if (!s) continue; n++;
        d.dataset.czd = T + '|d|' + norm(s.textContent);
        const v = M[d.dataset.czd]; if (v === 0 && d.open) d.open = false; else if (v === 1 && !d.open) d.open = true;
      }
      let bar = B.querySelector('.cz-bar');
      if (n >= 2 && !bar) {
        const first = B.querySelector('[data-cz], details[data-czd]');
        bar = document.createElement('div'); bar.className = 'cz-bar';
        bar.innerHTML = '<button type="button" data-czall="0">⊟ Collapse all</button><button type="button" data-czall="1">⊞ Expand all</button>';
        let at = first; while (at && at.parentElement && at.parentElement !== B && at.parentElement.children.length === 1) at = at.parentElement;
        if (at && at.parentElement && at.parentElement.classList.contains('bc-grid')) at = at.parentElement;
        if (at && at.parentElement) at.parentElement.insertBefore(bar, at); else B.prepend(bar);
      }
    } finally { busy = false; }
  }
  document.addEventListener('click', (ev) => {
    const B = box(); if (!B || !B.contains(ev.target)) return;
    const all = ev.target.closest('[data-czall]');
    if (all) {
      const v = +all.dataset.czall;
      B.querySelectorAll('[data-cz]').forEach((el) => { M[el.dataset.cz] = v; el.classList.toggle('cz-shut', !v); });
      B.querySelectorAll('details[data-czd]').forEach((d) => { M[d.dataset.czd] = v; d.open = !!v; });
      save(); return;
    }
    const h = ev.target.closest('.cz-h');
    if (h && !ev.target.closest('button, a, select, input, [data-tab], [data-oft]')) {
      const el = h.parentElement; const shut = !el.classList.contains('cz-shut');
      el.classList.toggle('cz-shut', shut); M[el.dataset.cz] = shut ? 0 : 1; save(); return;
    }
    const s = ev.target.closest('summary');
    if (s && s.parentElement.dataset.czd) { const d = s.parentElement; setTimeout(() => { M[d.dataset.czd] = d.open ? 1 : 0; save(); }, 0); }
  }, true);
  let q = 0;
  const kick = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; enhance(); }); };
  const start = () => { const B = box(); if (!B) return setTimeout(start, 400); new MutationObserver(kick).observe(B, { childList: true, subtree: true }); kick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.NNICZ = { enhance, reset: () => { M = {}; save(); enhance(); } };
})();
