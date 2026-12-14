/*LAYOUT2JS*/
// Call sheet beside the field on wide screens; the game hub (Live · Stats · Teams · More) can be hidden.
(() => {
  const $ = (id) => document.getElementById(id);
  let hidden = false; try { hidden = localStorage.getItem('nniHubHidden') === '1'; } catch (e) {}
  const set = (h) => { hidden = h; document.body.classList.toggle('hub-hidden', h); try { localStorage.setItem('nniHubHidden', h ? '1' : '0'); } catch (e) {} };
  function wire() {
    const c = $('hubCard'); if (!c) return;
    if (!c.querySelector('.hub-hide')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hub-hide'; b.textContent = '✕ Hide'; b.title = 'Hide the game hub'; b.onclick = () => set(true); c.prepend(b); }
    if (!$('hubToggle')) { const t = document.createElement('button'); t.type = 'button'; t.id = 'hubToggle'; t.innerHTML = '📊 Show the game hub <span style="opacity:.7;font-weight:600">· Live · Stats · Teams · More</span>'; t.onclick = () => { set(false); requestAnimationFrame(() => { const h = $('hubCard'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }; c.before(t); }
    // the call sheet sits right after the field in the page order, so phones keep field → calls → hub
    const fc = $('field') && $('field').closest('.card'), call = $('callCard');
    if (fc && call && fc.nextElementSibling !== call) fc.after(call);
    document.body.classList.toggle('hub-hidden', hidden);
  }
  const go = () => requestAnimationFrame(() => { try { wire(); } catch (e) { console.error(e); } });
  window.addEventListener('nni:start', () => { go(); setTimeout(go, 350); });
  window.addEventListener('nni:after', () => setTimeout(go, 300));
})();
