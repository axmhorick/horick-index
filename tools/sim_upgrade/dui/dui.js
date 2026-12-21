  /*DUI*/
  // 🎨 Dynasty visuals (Dec 21, 2026): a news ticker under the header, the depth chart drawn as formations on a field
  // (tap a player to swap in anyone at his position), a recruiting heat map of the country, a player card on every
  // profile (overall ring, potential, trend since last season, class pips, top skills), and a program history graph.
  // One color language everywhere: green = good for you, amber = watch it, red = risk, gold = needs a decision.
  let duSel = null, duSt = null;
  const DU_C = { ok: '#2ecc71', watch: '#f1c40f', risk: '#e74c3c', act: '#ffd400', idle: '#5b6472', lead: '#1abc9c' };
  function duTrendSnap() { // remember every player's overall at the start of each season, for the trend arrows
    if (!S) return; const T = (S.duTr = S.duTr || { y: S.year, cur: {}, prev: {} });
    if (T.y !== S.year) { T.prev = T.cur; T.cur = {}; T.y = S.year; }
    for (const p of S.roster || []) if (T.cur[p.id] == null) T.cur[p.id] = p.ovr;
  }
  function duTrend(p) { const T = S.duTr; if (!T) return null; const b = T.prev && T.prev[p.id] != null ? T.prev[p.id] : null; return b == null ? null : p.ovr - b; }

  // ---- 📰 ticker ----
  function duTicker() {
    const N = (S.news || []).slice(0, 14).map((x) => String(x).replace(/<[^>]*>/g, '')); if (!N.length) return '';
    const items = N.map((x) => `<span>${esc(x)}</span>`).join('<i>◆</i>');
    return `<div class="du-tick" role="marquee" aria-label="Latest headlines"><b>LATEST</b><div class="du-tw"><div class="du-tt" style="animation-duration:${Math.max(30, N.join(' ').length / 9)}s">${items}<i>◆</i>${items}</div></div></div>`;
  }

  // ---- 🏟️ formation depth chart ----
  const DU_OFF = { WR1: [7, 68], SLOT: [24, 73], LT: [46, 68], LG: [58, 68], C: [70, 68], RG: [82, 68], RT: [94, 68], TE: [107, 69], WR2: [133, 72], QB: [70, 87], RB: [70, 101] };
  const DU_DEF = { CB1: [7, 46], NB: [26, 42], EDGE: [42, 50], DT: [60, 50], DT2: [80, 50], EDGE2: [98, 50], LB: [56, 31], LB2: [84, 31], CB2: [133, 46], S: [46, 13], S2: [94, 13] };
  function duForm() {
    let d; try { d = depth(); } catch (e) { return ''; }
    const col = bcCol(S.team), dot = (slot, [x, y], side) => {
      const st = d[slot] && d[slot].st; if (!st) return `<g><circle cx="${x}" cy="${y}" r="4.6" fill="none" stroke="${DU_C.risk}" stroke-dasharray="1.5 1"/><text x="${x}" y="${y + 1.3}" class="du-n">?</text></g>`;
      const on = duSel === slot, c = bcOvrC(st.ovr), parts = st.n.split(' ').filter((w) => !/^(Jr\.?|Sr\.?|II|III|IV|V)$/.test(w)), nm = parts.slice(-1)[0] || st.n, low = ['LG', 'RG', 'DT', 'EDGE2', 'LT', 'RT'].includes(slot) ? 0 : 0, ly = ['LG', 'RG'].includes(slot) ? 12.6 : 9.2;
      return `<g class="du-p${on ? ' on' : ''}" data-dusl="${slot}" tabindex="0" role="button" aria-label="${esc(slot + ' ' + st.n + ', overall ' + st.ovr)}">
        <circle cx="${x}" cy="${y}" r="5.4" fill="${side === 'o' ? col : '#141a26'}" stroke="${on ? DU_C.act : c}" stroke-width="${on ? 1.6 : 1.1}"/>
        <text x="${x}" y="${y + 1.25}" class="du-n" fill="${side === 'o' ? (lumOf(col) > 0.62 ? '#111' : '#fff') : '#fff'}">${esc(String(st.num || ''))}</text>
        <text x="${x}" y="${side === 'd' ? y - 7.2 : y + ly}" class="du-l">${esc(nm.length > 10 ? nm.slice(0, 9) + '.' : nm)}</text><text x="${slot === 'QB' || slot === 'RB' ? x + 9.5 : x}" y="${side === 'd' ? y + 9 : slot === 'QB' || slot === 'RB' ? y + 1.2 : y - 7}" class="du-o" fill="${c}">${st.ovr}</text></g>`; };
    let yl = ''; for (let i = 0; i <= 10; i++) yl += `<line x1="0" x2="140" y1="${-1 + i * 12}" y2="${-1 + i * 12}" class="du-yl"/>`;
    const svg = `<svg class="du-field" viewBox="0 -4 140 120" role="img" aria-label="Starting lineup on the field">
      <rect x="0" y="-4" width="140" height="120" rx="3" class="du-turf"/>${yl}<line x1="0" x2="140" y1="59" y2="59" class="du-los"/>
      <text x="2" y="1" class="du-side">▲ DEFENSE</text><text x="2" y="114" class="du-side">▼ OFFENSE</text>
      ${Object.entries(DU_DEF).map(([s, xy]) => dot(s, xy, 'd')).join('')}${Object.entries(DU_OFF).map(([s, xy]) => dot(s, xy, 'o')).join('')}</svg>`;
    let sheet = '';
    if (duSel && GROUP[duSel]) {
      const g = GROUP[duSel], cur = d[duSel] && d[duSel].st, L = (S.order[g] || []).map(byId).filter(Boolean);
      sheet = `<div class="du-sheet"><div class="du-sh"><b>${esc(duSel === 'SLOT' ? 'Slot WR' : duSel)}</b><span>Tap a player to put him in this spot</span><button data-dux="1" aria-label="Close">✕</button></div>${L.map((p) => {
        const out = p.inj || p.susp || p.inel || p.oo, tr = duTrend(p);
        return `<button class="du-row${cur && p.id === cur.id ? ' cur' : ''}" data-duput="${p.id}" ${out ? 'disabled' : ''}><span class="du-ov" style="background:${bcOvrC(p.ovr)}">${p.ovr}</span><b>${esc(p.n)}</b><em>#${esc(String(p.num || ''))} · ${esc(clsTxt(p))}${out ? ' · ' + (p.inj ? '🩹 hurt' : p.susp ? '🚫 suspended' : p.oo ? '🚪 leaving' : '📚 ineligible') : ''}</em>${tr != null && tr !== 0 ? `<i class="${tr > 0 ? 'up' : 'dn'}">${tr > 0 ? '▲' : '▼'}${Math.abs(tr)}</i>` : ''}${cur && p.id === cur.id ? '<small>starting</small>' : ''}</button>`; }).join('')}</div>`;
    }
    return `<div class="bc-card du-fc"><div class="bc-cht"><b>ON THE FIELD</b><span>Tap a player to swap</span></div>${svg}${sheet}${duLegend()}</div>`;
  }
  const lumOf = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return 0.5; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  function clsTxt(p) { try { return clsText(p); } catch (e) { return ['', 'Fr', 'So', 'Jr', 'Sr', 'Gr'][p.cls] || ''; } }
  function duLegend() { return `<div class="du-leg"><span><i style="background:${DU_C.ok}"></i>good for you</span><span><i style="background:${DU_C.watch}"></i>watch it</span><span><i style="background:${DU_C.risk}"></i>risk</span><span><i style="background:${DU_C.act}"></i>your call</span></div>`; }
  function duPut(id) {
    if (!duSel) return; const g = GROUP[duSel]; const d = depth(), cur = d[duSel] && d[duSel].st, O = S.order[g]; if (!O) return;
    const a = O.indexOf(+id); if (a < 0) return;
    if (!cur) { O.splice(a, 1); O.unshift(+id); }
    else { const b = O.indexOf(cur.id); if (b < 0 || a === b) return; O[a] = cur.id; O[b] = +id; }
    const p = byId(+id); if (p) S.news.unshift(`📋 Depth chart: ${p.pos} ${p.n} moves into the starting ${duSel === 'SLOT' ? 'slot' : duSel.replace(/\d$/, '')} spot.`);
    duSel = null; try { S.base = rosterAvgs(); } catch (e) {} save(); render();
  }

  // ---- 🗺️ recruiting heat map ----
  const DU_GRID = { AK: [0, 0], ME: [0, 10], VT: [1, 9], NH: [1, 10], WA: [2, 0], ID: [2, 1], MT: [2, 2], ND: [2, 3], MN: [2, 4], IL: [2, 5], WI: [2, 6], MI: [2, 7], NY: [2, 8], RI: [2, 9], MA: [2, 10],
    OR: [3, 0], NV: [3, 1], WY: [3, 2], SD: [3, 3], IA: [3, 4], IN: [3, 5], OH: [3, 6], PA: [3, 7], NJ: [3, 8], CT: [3, 9], CA: [4, 0], UT: [4, 1], CO: [4, 2], NE: [4, 3], MO: [4, 4], KY: [4, 5], WV: [4, 6], VA: [4, 7], MD: [4, 8], DE: [4, 9],
    AZ: [5, 1], NM: [5, 2], KS: [5, 3], AR: [5, 4], TN: [5, 5], NC: [5, 6], SC: [5, 7], DC: [5, 8], OK: [6, 3], LA: [6, 4], MS: [6, 5], AL: [6, 6], GA: [6, 7], HI: [7, 0], TX: [7, 3], FL: [7, 8] };
  function duStand(p) { return p.st === 'me' ? 'me' : p.st === 'other' ? 'gone' : (p.mi || 0) <= 0 ? 'none' : (p.mi || 0) >= (p.ci || 0) ? 'lead' : 'trail'; }
  function duMap() {
    if (!S.rec || !S.rec.board || !S.rec.board.length) return '';
    const B = S.rec.board.filter((p) => p.hs), by = {};
    for (const p of B) { const o = by[p.hs] = by[p.hs] || { n: 0, s5: 0, me: 0, lead: 0, trail: 0, gone: 0, none: 0, top: 0 }; o.n++; o[duStand(p)]++; o.top = Math.max(o.top, p.stars || 0); }
    const home = (() => { try { return stOf(S.team); } catch (e) { return null; } })(), max = Math.max(1, ...Object.values(by).map((o) => o.n));
    const cell = 9.2, tiles = Object.entries(DU_GRID).map(([st, [r, c]]) => {
      const o = by[st], x = c * cell, y = r * cell, on = duSt === st;
      let fill = 'rgba(127,140,170,.14)', op = 1;
      if (o) { fill = o.me ? DU_C.ok : o.lead ? DU_C.lead : o.trail ? DU_C.watch : o.gone === o.n ? DU_C.risk : '#8e9ab8'; op = 0.45 + 0.55 * o.n / max; }
      return `<g ${o ? `data-dust="${st}" class="du-ts" role="button" tabindex="0" aria-label="${st}: ${o.n} prospects"` : ''}><rect x="${x + 0.4}" y="${y + 0.4}" width="${cell - 0.8}" height="${cell - 0.8}" rx="1.4" fill="${fill}" fill-opacity="${op}" stroke="${on ? DU_C.act : st === home ? '#fff' : 'none'}" stroke-width="${on ? 0.9 : 0.6}"/>
        <text x="${x + cell / 2}" y="${y + cell / 2 - (o ? 0.6 : -1)}" class="du-ta">${st}</text>${o ? `<text x="${x + cell / 2}" y="${y + cell / 2 + 3}" class="du-tn">${o.n}${o.top >= 5 ? '★' : ''}</text>` : ''}</g>`; }).join('');
    let list = '';
    const L = (duSt ? B.filter((p) => p.hs === duSt) : B.filter((p) => p.st !== 'other')).sort((a, b) => (b.stars || 0) - (a.stars || 0) || (a.rank || 999) - (b.rank || 999)).slice(0, duSt ? 30 : 0);
    if (duSt) list = `<div class="du-sh"><b>${esc(duSt)}</b><span>${L.length} prospect${L.length === 1 ? '' : 's'}</span><button data-dust="" aria-label="Show all">✕</button></div>` + L.map((p) => {
      const sd = duStand(p), mi = Math.max(0, Math.min(100, p.mi || 0)), ci = Math.max(0, Math.min(100, p.ci || 0));
      const tag = { me: ['Committed to you', DU_C.ok], lead: ['You lead', DU_C.lead], trail: [`${p.ct || 'Another school'} leads`, DU_C.watch], gone: [`Committed to ${p.rc || p.ct || 'another school'}`, DU_C.risk], none: ['Not on your radar yet', DU_C.idle] }[sd];
      return `<div class="du-rr"><div class="du-rh"><b>${'★'.repeat(p.stars || 0)} ${esc(p.pos)} <a data-pf="${p.id}">${esc(p.n)}</a></b><span style="color:${tag[1]}">${esc(tag[0])}</span></div>
        <div class="du-bars"><span style="width:${mi}%;background:${bcCol(S.team)}"></span></div><div class="du-bars them"><span style="width:${ci}%;background:${p.ct ? bcCol(p.ct) : '#8e9ab8'}"></span></div>
        <div class="du-rs">${esc(p.town || '')}${p.town ? ', ' : ''}${esc(p.hs)} · you ${mi} · ${esc(p.ct || 'field')} ${ci}</div></div>`; }).join('');
    const tot = { me: B.filter((p) => p.st === 'me').length, lead: B.filter((p) => duStand(p) === 'lead').length, trail: B.filter((p) => duStand(p) === 'trail').length };
    return `<details class="bc-card du-mc" ${duSt || (S.duMapOpen !== false) ? 'open' : ''} data-dumapd="1"><summary class="bc-cht"><b>RECRUITING MAP</b><span>${tot.me} committed · ${tot.lead} leading · ${tot.trail} trailing</span></summary>
      <svg class="du-map" viewBox="0 0 ${11 * cell} ${8 * cell}" role="img" aria-label="Where your recruiting board is">${tiles}</svg>
      <div class="du-leg"><span><i style="background:${DU_C.ok}"></i>committed</span><span><i style="background:${DU_C.lead}"></i>you lead</span><span><i style="background:${DU_C.watch}"></i>trailing</span><span><i style="background:${DU_C.risk}"></i>lost</span><span><i style="border:1px solid #fff"></i>home state</span></div>
      ${list ? `<div class="du-sheet">${list}</div>` : '<p class="hint" style="margin:6px 0 0">Tap a state to see who\'s there and where you stand.</p>'}</details>`;
  }

  // ---- 🃏 player card ----
  function duCard(p) {
    if (!p || p.ovr == null) return '';
    const c = bcOvrC(p.ovr), R0 = 26, C0 = 2 * Math.PI * R0, f = Math.max(0, Math.min(1, (p.ovr - 40) / 59));
    let pa = 0; try { pa = paStars(p) || 0; } catch (e) {}
    const tr = (() => { try { return isMine(p) ? duTrend(p) : null; } catch (e) { return null; } })(), cls = p.cls || 1;
    const pips = [1, 2, 3, 4].map((i) => `<i class="${i < cls ? 'done' : i === cls ? 'now' : ''}"></i>`).join('') + (p.rs ? '<em>RS</em>' : '');
    const at = Object.entries(p.at || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const tm = p.real || p.st ? (p.st === 'me' ? S.team : p.ct || '') : S.team, tc = bcCol(tm || S.team);
    return `<div class="du-card" style="--tc:${tc}"><div class="du-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R0}" class="du-rbg"/><circle cx="32" cy="32" r="${R0}" stroke="${c}" stroke-dasharray="${(C0 * f).toFixed(1)} ${C0.toFixed(1)}" transform="rotate(-90 32 32)" class="du-rfg"/></svg><b style="color:${c}">${p.ovr}</b><span>OVR</span></div>
      <div class="du-cm"><div class="du-ct"><b>${esc(p.pos)}</b>${p.num ? `<span>#${esc(String(p.num))}</span>` : ''}${tr != null ? `<span class="${tr > 0 ? 'up' : tr < 0 ? 'dn' : ''}">${tr > 0 ? '▲ +' + tr : tr < 0 ? '▼ ' + tr : '→ 0'} since last year</span>` : ''}</div>
        <div class="du-pot">Potential <span>${'★'.repeat(pa)}<em>${'★'.repeat(Math.max(0, 5 - pa))}</em></span></div>
        <div class="du-pips" title="Class year">${pips}<small>${esc(clsTxt(p))}</small></div>
        ${at.length ? `<div class="du-at">${at.map(([k, v]) => `<div><span>${esc(k)}</span><i><b style="width:${Math.round(v / 20 * 100)}%;background:${v >= 16 ? DU_C.ok : v >= 12 ? '#9bd35a' : v >= 9 ? DU_C.watch : DU_C.risk}"></b></i><em>${v}</em></div>`).join('')}</div>` : ''}</div></div>`;
  }

  // ---- 📈 program history graph ----
  function duHist() {
    const H = (S.hist || []).slice().reverse(), T = TM(S.team) || { w: 0, l: 0 };
    const rows = H.map((x) => ({ y: x.year, t: x.team, w: x.w || 0, l: x.l || 0, rk: x.rank || 99, ch: x.champion === x.team || x.champion === true, now: false }));
    if (['regular', 'ccg', 'playoff'].includes(S.phase) && (T.w + T.l)) rows.push({ y: S.year, t: S.team, w: T.w, l: T.l, rk: rankOf(S.team), now: true });
    if (rows.length < 1) return '';
    const n = rows.length, W = Math.max(360, n * 34), Hh = 140, ax = Hh - 14, bw = Math.min(22, Math.min(34, (W - 30) / n) - 8), maxG = 16, x = (i) => 24 + i * Math.min(34, (W - 30) / Math.max(1, n));
    const ry = (rk) => 8 + (Math.min(rk, 25) - 1) / 24 * 50;
    let bars = '', pts = [], lbl = '';
    rows.forEach((r, i) => {
      const cx = x(i) + bw / 2, hw = r.w / maxG * 58, hl = r.l / maxG * 58;
      bars += `<rect x="${x(i)}" y="${ax - hw}" width="${bw}" height="${hw}" fill="${DU_C.ok}" opacity="${r.now ? 0.55 : 0.9}"/><rect x="${x(i)}" y="${ax - hw - hl}" width="${bw}" height="${hl}" fill="${DU_C.risk}" opacity="${r.now ? 0.45 : 0.75}"/>`;
      lbl += `<text x="${cx}" y="${Hh - 3}" class="du-hx">${r.now ? 'now' : "'" + String(r.y).slice(2)}</text><text x="${cx}" y="${ax - hw - hl - 3}" class="du-hw">${r.w}-${r.l}${r.ch ? ' 🏆' : ''}</text>`;
      if (r.rk <= 25) pts.push(`${cx.toFixed(1)},${ry(r.rk).toFixed(1)}`);
    });
    const line = pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="${DU_C.act}" stroke-width="1.6"/>` : '';
    const dots = rows.map((r, i) => r.rk <= 25 ? `<circle cx="${(x(i) + bw / 2).toFixed(1)}" cy="${ry(r.rk).toFixed(1)}" r="2.6" fill="${DU_C.act}"/><text x="${(x(i) + bw / 2).toFixed(1)}" y="${(ry(r.rk) - 4).toFixed(1)}" class="du-hr">#${r.rk}</text>` : '').join('');
    const best = rows.filter((r) => !r.now).sort((a, b) => (b.ch - a.ch) || b.w - a.w || a.rk - b.rk)[0];
    return `<div class="bc-card du-hc"><div class="bc-cht"><b>PROGRAM ARC</b><span>wins &amp; losses · gold line = final ranking</span></div><div class="du-hs"><svg viewBox="0 0 ${W} ${Hh}" style="min-width:${Math.min(W, 640)}px" role="img" aria-label="Season by season record and ranking"><line x1="0" x2="${W}" y1="${ax}" y2="${ax}" stroke="currentColor" stroke-opacity=".25"/>${[1, 10, 25].map((k) => `<line x1="0" x2="${W}" y1="${ry(k)}" y2="${ry(k)}" stroke="currentColor" stroke-opacity=".08"/><text x="9" y="${ry(k) + 3}" class="du-hr">#${k}</text>`).join('')}${bars}${line}${dots}${lbl}</svg></div>${best ? `<p class="hint" style="margin:4px 0 0">Best season so far: ${best.y} ${esc(best.t)}, ${best.w}-${best.l}${best.rk <= 25 ? `, finished No. ${best.rk}` : ''}${best.ch ? ', national champions' : ''}.</p>` : ''}</div>`;
  }

  // one delegated listener for everything above
  if (!window.__duWired) { window.__duWired = 1; document.addEventListener('click', (ev) => {
    if (!S || !ev.target.closest('#dyn, .bc-shell, .du-fc, .du-mc')) return;
    const sl = ev.target.closest('[data-dusl]'); if (sl) { duSel = duSel === sl.dataset.dusl ? null : sl.dataset.dusl; render(); return; }
    const x = ev.target.closest('[data-dux]'); if (x) { duSel = null; render(); return; }
    const pu = ev.target.closest('[data-duput]'); if (pu) { duPut(pu.dataset.duput); return; }
    const st = ev.target.closest('[data-dust]'); if (st) { duSt = st.dataset.dust || null; render(); return; }
  }); document.addEventListener('toggle', (ev) => { const d = ev.target; if (d && d.dataset && d.dataset.dumapd && S) S.duMapOpen = d.open; }, true); }
  /*/DUI*/
