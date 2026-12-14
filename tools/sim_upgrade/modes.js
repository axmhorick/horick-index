/*MODES*/
// First-run mode choice (Casual / Coordinator / Football Manager) and a guided first drive (Dec 14).
// Casual hides the deep tools (scripts, game-day panel, match centre) and the game hub; Coordinator turns on the
// play-by-play call sheet (personnel, formation, concept) and the headset; Football Manager turns everything on.
(function () {
  const $ = (id) => document.getElementById(id);
  const MODES = {
    casual: { t: '🏈 Casual', d: 'Pick a play from a short list and watch it happen. Tips explain what you are seeing.',
      li: ['Simple play buttons', 'Coaching tips on', 'Extras hidden: scripts, game plan, match centre'],
      set: { coachMode: 1, advMode: 0, replayOn: 1, bcOn: 1, gdHeadOn: 0, rxOn: 1, soundOn: 1, followPlan: 0 }, hub: 0 },
    coord: { t: '🧠 Coordinator', d: 'Call it like a coordinator: personnel, formation and concept off a real call sheet, with your coordinator in your ear.',
      li: ['Full call sheet + diagrams', 'Headset suggestions', 'Game hub with stats and win %'],
      set: { coachMode: 1, advMode: 1, replayOn: 1, bcOn: 1, gdHeadOn: 1, rxOn: 1, soundOn: 1, followPlan: 1 }, hub: 1 },
    fm: { t: '📊 Football Manager', d: 'Everything on: scripts, tempo, 2-point chart, clock assistant, officiating crews, match centre and analytics.',
      li: ['All coordinator tools', 'Match centre, matchups, EPA', 'Game plans, scripts and situational charts'],
      set: { coachMode: 1, advMode: 1, replayOn: 1, bcOn: 1, gdHeadOn: 1, rxOn: 1, soundOn: 1, followPlan: 1 }, hub: 1 },
  };
  const get = () => { try { return localStorage.getItem('nniMode') || ''; } catch (e) { return ''; } };
  function apply(m, first) {
    const M = MODES[m]; if (!M) return;
    document.body.classList.remove('m-casual', 'm-coord', 'm-fm'); document.body.classList.add('m-' + m);
    for (const [id, v] of Object.entries(M.set)) { const e = $(id); if (e && e.type === 'checkbox' && e.checked !== !!v) { e.checked = !!v; e.dispatchEvent(new Event('change', { bubbles: true })); } }
    if (first) { try { localStorage.setItem('nniHubHidden', M.hub ? '0' : '1'); } catch (e) {} document.body.classList.toggle('hub-hidden', !M.hub); }
    pill();
  }
  function pill() {
    const setup = $('setup'); if (!setup) return;
    let p = $('mdPill'); const m = get();
    if (!p) { p = document.createElement('div'); p.id = 'mdPill'; p.className = 'md-pill'; const h = setup.querySelector('.h2'); if (h) h.after(p); else setup.prepend(p); }
    p.innerHTML = `<span>🎚️ Mode: <b>${m ? MODES[m].t.replace(/^\S+\s/, '') : 'not set'}</b></span><button type="button" id="mdChange">Change</button><button type="button" id="mdTour">🧭 Replay the tour</button>`;
    $('mdChange').onclick = () => modal();
    $('mdTour').onclick = () => { try { localStorage.removeItem('nniTour'); } catch (e) {} $('mdTour').textContent = '✓ Tour plays in your next game'; };
  }
  function modal() {
    if ($('mdModal')) return;
    const cur = get(), w = document.createElement('div'); w.id = 'mdModal'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = `<div class="md-box"><h2>How do you want to coach?</h2><p class="md-sub">Pick a starting point. You can switch any time from the setup screen, and every option below it still works.</p><div class="md-grid">${Object.entries(MODES).map(([k, M]) => `<button type="button" class="md-card${k === cur ? ' on' : ''}" data-md="${k}"><div class="t">${M.t}</div><div class="d">${M.d}</div><ul>${M.li.map((x) => `<li>${x}</li>`).join('')}</ul></button>`).join('')}</div><p class="md-foot">Your first game starts with a quick guided drive.</p></div>`;
    document.body.appendChild(w);
    w.addEventListener('click', (e) => { const b = e.target.closest('[data-md]'); if (!b) { if (e.target === w && get()) w.remove(); return; } try { localStorage.setItem('nniMode', b.dataset.md); } catch (x) {} apply(b.dataset.md, true); w.remove(); });
    const f = w.querySelector('.md-card.on') || w.querySelector('.md-card'); if (f) f.focus();
  }

  // ---- guided first drive ----
  const STEPS = [
    { sel: '#game > .card:not(#callCard):not(.hub-shell)', t: '📺 Your game', b: 'Score, clock and possession. You coach one team; the other is run by the computer, using real ratings and stats.' },
    { sel: '#ffBox, #field, #game canvas', t: '🟩 The field', b: 'Blue line = where the ball is snapped. Yellow line = the first down. Get past yellow and you get a fresh set of downs.' },
    { sel: '#callCard', t: '📋 Your call', b: 'Pick a play here. ⭐ marks the calls that fit the situation best. In Coordinator and Football Manager mode, pick a play and then tap Break the huddle.' },
    { sel: '#callCard .cs-scout, #read', t: '👀 The read', b: 'What the defense is showing and why a call works. Tap any underlined word for a plain-English explanation.' },
    { sel: '#hubToggle:not([style*="none"]), #hubCard', t: '📊 Game hub', b: 'Stats, win probability, highlights and the drive chart live here. Hide it any time.' },
  ];
  let step = -1, hl = null;
  function tourDone() { try { localStorage.setItem('nniTour', '1'); } catch (e) {} end(); }
  function end() { const t = $('tourTip'); if (t) t.remove(); if (hl) hl.classList.remove('tour-hl'); hl = null; step = -1; }
  function show(i) {
    step = i; if (hl) hl.classList.remove('tour-hl');
    const S = STEPS[i]; if (!S) return tourDone();
    const el = [...document.querySelectorAll(S.sel)].find((x) => x.offsetParent !== null);
    if (!el) return show(i + 1);
    hl = el; el.classList.add('tour-hl');
    el.scrollIntoView({ behavior: 'smooth', block: el.offsetHeight > innerHeight * 0.7 ? 'start' : 'center' });
    let t = $('tourTip'); if (!t) { t = document.createElement('div'); t.id = 'tourTip'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `<b>${S.t}</b>${S.b}<div class="tt-row"><span>${i + 1} of ${STEPS.length}</span><button class="sk" type="button" data-tt="skip">Skip tour</button><button type="button" data-tt="next">${i === STEPS.length - 1 ? 'Let\'s play' : 'Next'}</button></div>`;
    t.onclick = (e) => { const b = e.target.closest('[data-tt]'); if (!b) return; e.stopPropagation(); b.dataset.tt === 'skip' ? tourDone() : show(step + 1); };
    setTimeout(() => place(t, el), 380);
  }
  function place(t, el) {
    if (!t.isConnected || matchMedia('(max-width:600px)').matches) { t.style.left = ''; t.style.top = ''; return; }
    const r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    let left = Math.min(innerWidth - w - 12, Math.max(12, r.left + 16)), top = r.top + 16;
    if (r.height > innerHeight * 0.6) top = Math.max(12, Math.min(innerHeight - h - 12, 90));
    else if (r.bottom + h + 12 < innerHeight) top = r.bottom + 10; else if (r.top - h - 10 > 0) top = r.top - h - 10;
    t.style.left = left + 'px'; t.style.top = top + 'px';
  }
  addEventListener('resize', () => { const t = $('tourTip'); if (t && hl) place(t, hl); });
  window.addEventListener('nni:start', (e) => {
    const me = e.detail && e.detail.me; let done = '1'; try { done = localStorage.getItem('nniTour'); } catch (x) {}
    if (get() === 'casual') setTimeout(() => { let hid = '0'; try { hid = localStorage.getItem('nniHubHidden'); } catch (x) {} const b = document.querySelector('#hubCard .hub-hide'); if (hid === '1' && b && !document.body.classList.contains('hub-hidden')) b.click(); }, 200);
    if (done || !me || me === 'watch' || location.hash.includes('dynasty')) return;
    setTimeout(() => show(0), 900);
  });

  function init() {
    if (!$('setup')) return;
    const m = get();
    if (m) apply(m, false); else { pill(); if (!location.hash.includes('dynasty')) setTimeout(modal, 400); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
/*/MODES*/
