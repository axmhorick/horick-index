/*REALSNAP*/
// 🎥 Real-snap mode (Dec 24, private sim only). The 3D broadcast replay draws a REAL charted 2026 snap instead of a
// generated one: the closest match to the sim's call and result (same offense vs this defense first, then the same
// offense, then this defense, then any team loaded). The sim's result (yards, score) is unchanged; only the picture
// is real. Snaps come from the Film Room's encrypted game files (private/film/<id>.bin, same key as every private
// page) and are rebuilt with the Film Room's own play builder (copied in at build time from tools/film/film_tpl.html).
// PFF data is licensed: this file is only ever shipped inside the encrypted private sim. Placeholders are filled by
// sim_patch_realsnap.py.
(() => {
  if (window.__NNI_REALSNAP) return; window.__NNI_REALSNAP = 1;
  const RS_INDEX = __RS_INDEX__;     // [[gameId, teamA, teamB, date], ...]
  const ROUTES = __RS_ROUTES__;
  const COLORS = {};
  const SALT = '__RS_SALT__', ITER = 600000, KEYNAME = 'nni-key-' + SALT.slice(0, 10);
  const PHONE = Math.min(screen.width, innerWidth) <= 820;
  const u8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  // ---------------- Film Room core (helpers + buildPlay) ----------------
/*CORE*/
  // ---------------- key, loading ----------------
  let KEY = null, LOCKED = false;
  async function getKey() {
    if (KEY) return KEY;
    try { const j = localStorage.getItem(KEYNAME); if (j) { KEY = await crypto.subtle.importKey('jwk', JSON.parse(j), { name: 'AES-GCM' }, false, ['decrypt']); return KEY; } } catch (e) {}
    LOCKED = true; return null;
  }
  async function unlock(pw, remember) {
    const b = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u8(SALT), iterations: ITER, hash: 'SHA-256' }, b, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    const buf = new Uint8Array(await (await fetch('film/' + RS_INDEX[RS_INDEX.length - 1][0] + '.bin')).arrayBuffer());
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12));   // throws on a wrong password
    if (remember) try { localStorage.setItem(KEYNAME, JSON.stringify(await crypto.subtle.exportKey('jwk', k))); } catch (_) {}
    KEY = k; LOCKED = false; return k;
  }
  const GAMES = {};
  async function loadGame(id) {
    if (GAMES[id]) return GAMES[id];
    const k = await getKey(); if (!k) throw new Error('locked');
    const buf = new Uint8Array(await (await fetch('film/' + id + '.bin')).arrayBuffer());
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12));
    const txt = await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return (GAMES[id] = JSON.parse(txt));
  }
  // ---------------- classify every snap: family + result, from the offense's point of view ----------------
  const INSIDE = /^(ML|MR|LG|RG|A|AL|AR|C)$/;
  function classify(G, P) {
    const off = G.teams[G.codes.indexOf(P.o)], def = G.teams[G.codes.indexOf(P.o) ^ 1];
    if (P.pen && !P.g && P.xe === P.x0) return null;
    const pr = String(P.pr || '').toUpperCase(), y = (P.xe != null && P.x0 != null) ? P.xe - P.x0 : (P.g || 0);
    let res, fam;
    if (P.rp === 'R') { res = 'run'; fam = (P.bc && P.bc === P.qb && (P.ds || 10) <= 2) ? 'qb_sneak' : INSIDE.test(P.poa || '') ? 'inside_run' : 'outside_run'; }
    else if (pr === 'RUN') return null;   // scrambles: the sim has no scramble call
    else {
      res = P.sk || pr === 'SACK' ? 'sack' : /INTER/.test(pr) ? 'int' : pr === 'COMPLETE' ? 'comp' : 'inc';
      fam = P.scr ? 'screen' : P.pa ? 'play_action' : P.pd == null ? 'pass' : P.pd < 8 ? 'short_pass' : P.pd < 18 ? 'medium_pass' : 'deep_pass';
    }
    if (P.to && res !== 'int' && res !== 'inc') res = 'fumble:' + res;
    return { G, P, off, def, fam, res, y, td: !!P.td, dn: P.dn, ds: P.ds };
  }
  const POOL = {}, LOADING = {};
  async function loadTeam(t) {
    if (POOL[t] || LOADING[t]) return LOADING[t];
    const ids = RS_INDEX.filter((g) => g[1] === t || g[2] === t).map((g) => g[0]);
    LOADING[t] = (async () => { const out = []; for (const id of ids) { try { const G = await loadGame(id); for (const P of G.plays) { const c = classify(G, P); if (c) out.push(c); } } catch (e) { if (String(e.message) === 'locked') throw e; } } POOL[t] = out; status(); return out; })();
    return LOADING[t];
  }
  // ---------------- match a sim play to a real snap ----------------
  const pref = () => { try { return localStorage.getItem('nniRealSnap') !== '0'; } catch (e) { return true; } };
  const SIMFAM = { inside_run: 'inside_run', outside_run: 'outside_run', qb_sneak: 'qb_sneak', screen: 'screen', short_pass: 'short_pass', medium_pass: 'medium_pass', deep_pass: 'deep_pass', play_action: 'play_action', two_run: 'inside_run', two_pass: 'short_pass' };
  const famOk = (want, have, res) => {
    if (want === have) return true;
    if (res === 'sack' || res === 'inc' || res === 'int') return have !== 'screen' && /pass|play_action/.test(have) && /pass|play_action/.test(want) && want !== 'screen';
    if (want === 'play_action') return have === 'medium_pass' || have === 'deep_pass';
    if (want === 'qb_sneak') return have === 'inside_run';
    return false;
  };
  function wantOf(e, B0) {
    const txt = e.text || '';
    let res = e.res === 'fumble' ? 'fumble:' + (/SACKED/.test(txt) ? 'sack' : /Complete/.test(txt) ? 'comp' : 'run') : e.res;
    let fam = SIMFAM[e.offKey];
    if (!fam || e.adv) {
      if (B0 && B0.isRun) { const fx = B0.finalSpot ? Math.abs(B0.finalSpot[1]) : 0; fam = fx > 5 ? 'outside_run' : 'inside_run'; }
      else { const ty = B0 && B0.target && B0.target.kf ? B0.target.kf[B0.target.kf.length - 1][2] : (e.yards || 0); fam = ty < 8 ? 'short_pass' : ty < 18 ? 'medium_pass' : 'deep_pass'; }
    }
    return { res, fam, y: e.yards || 0, td: (e.ball0 || 0) + (e.yards || 0) >= 100 };
  }
  function pick(e, B0, offName, defName) {
    const W = wantOf(e, B0); if (!/^(run|comp|inc|sack|int|fumble:)/.test(W.res || '')) return null;
    const tol = Math.max(1.5, Math.abs(W.y) * 0.22), yOk = (c) => (W.res === 'inc' || W.res === 'int') ? true : Math.abs(c.y - W.y) <= tol || (W.td && c.td && c.y >= W.y - 3);
    const all = [...new Set([...(POOL[offName] || []), ...(POOL[defName] || [])])];
    const ok = (c) => c.res === W.res && famOk(W.fam, c.fam, W.res.replace('fumble:', '')) && yOk(c);
    const tiers = [(c) => c.off === offName && c.def === defName, (c) => c.off === offName, (c) => c.def === defName, () => true];
    let seed = ((e.q || 1) * 997 + String(e.clock || '').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) >>> 0;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let ti = 0; ti < tiers.length; ti++) {
      const C = all.filter((c) => tiers[ti](c) && ok(c)); if (!C.length) continue;
      C.sort((a, b) => (Math.abs(a.y - W.y) + 0.3 * Math.abs((a.dn || 1) - (e.down || 1))) - (Math.abs(b.y - W.y) + 0.3 * Math.abs((b.dn || 1) - (e.down || 1))));
      const top = C.slice(0, Math.min(4, C.length)); return Object.assign({ tier: ti }, top[Math.floor(rnd() * top.length)]);
    }
    return null;
  }
  // ---------------- convert the Film Room's rebuild into the sim replay's tracks ----------------
  function convert(c, B0, offName, defName) {
    const st = buildPlay(c.G, c.P), T0 = 0.14, TE = 0.86, sn = st.snap, te = Math.max(st.tEnd, sn + 1.6);
    const tm = (t) => t <= sn ? T0 * t / sn : Math.min(0.98, T0 + (t - sn) / (te - sn) * (TE - T0));
    const sx = (fy) => fy - 26.67, sy = (fx) => fx - st.los;   // sim: x = yards across (+ = offense right), y = yards past the LOS
    const nF = st.frames.length, stepF = 2, tAt = (f) => f * DT, fEnd = Math.min(nF - 1, Math.ceil((te + 0.3) / DT));
    const O = [], X = [], byNum = {};
    st.pl.forEach((q, i) => {
      const kf = []; for (let f = 0; f <= fEnd; f += stepF) { const fr = st.frames[f]; kf.push([tm(tAt(f)), sx(fr[i * 2 + 1]), sy(fr[i * 2])]); }
      const realTeam = q.side === 'O' ? c.off === offName : c.def === defName, n = String(q.num).replace(/^D/, '').replace(/^0+(?=\d)/, '');
      const p = { id: (q.side === 'O' ? 'o' : 'x') + q.num, lab: /QB/.test(q.lab) ? 'Q' : /HB|RB|FB/.test(q.lab) ? 'R' : /TE/.test(q.lab) ? 'T' : /WR/.test(q.lab) ? 'W' : '', kf, num: realTeam ? n : null };
      (q.side === 'O' ? O : X).push(p); byNum[q.side + q.num] = p;
    });
    const ball = []; for (let f = 0; f <= fEnd; f += stepF) { const b = st.ballAt(tAt(f), st.frames[f]); ball.push([tm(tAt(f)), sx(b[1]), sy(b[0])]); }
    const carrier = byNum['O' + (c.P.bc || '')] || byNum['O' + (c.P.tg || '')] || byNum['O' + (c.P.qb || '')] || O[0];
    const target = byNum['O' + (c.P.tg || '')] || carrier, tk = byNum['D' + (c.P.tk || '')] || byNum['D' + (c.P.fc || '')] || null;
    const L = carrier.kf[carrier.kf.length - 1];
    return { O, X, ball, tk, carrier, target, finalSpot: [TE, L[1], L[2]], isRun: !st.isPass, oc: B0 && B0.oc, dc: B0 && B0.dc, rushers: B0 && B0.rushers, real: c };
  }
  // ---------------- hook the replay ----------------
  let CUR = null; const DONE = new WeakMap();
  function install() {
    if (typeof SimReplay === 'undefined' || !SimReplay.build || SimReplay.__rs) return !!(typeof SimReplay !== 'undefined' && SimReplay.__rs);
    const orig = SimReplay.build.bind(SimReplay);
    SimReplay.build = function (e) {
      const B0 = orig(e);
      try {
        if (!pref() || !CUR || !e || e.special || !e.side || /^ko_|^pat_|punt|field_goal/.test(e.offKey || '')) return B0;
        if (DONE.has(e)) return DONE.get(e) || B0;
        const g = CUR, offName = g[e.side] && g[e.side].name, defName = g[e.side === 'home' ? 'away' : 'home'].name;
        const c = pick(e, B0, offName, defName); let B = null;
        if (c) { B = convert(c, B0, offName, defName); e._rs = c; }
        DONE.set(e, B); return B || B0;
      } catch (err) { console.error('realsnap', err); return B0; }
    };
    SimReplay.__rs = 1; return true;
  }
  // ---------------- UI: status chip + caption on the replay ----------------
  const css = document.createElement('style');
  css.textContent = '.rs-chip{display:inline-flex;gap:6px;align-items:center;font:12px system-ui;color:#cfd6e6;background:#141a28;border:1px solid #2b3550;border-radius:14px;padding:3px 10px;margin:6px 0;cursor:pointer}.rs-chip b{color:#ffd166}.rs-cap{font:12px system-ui;color:#e8ecf6;background:rgba(10,14,24,.82);border-left:3px solid #ffd166;padding:5px 9px;margin:6px 0;border-radius:4px}.rs-cap small{color:#9aa6c2}.rs-lock{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:99999}.rs-lock form{background:#141a28;color:#e8ecf6;padding:18px;border-radius:10px;font:14px system-ui;max-width:320px}.rs-lock input[type=password]{width:100%;margin:8px 0;padding:6px}';
  document.head.appendChild(css);
  function teamsLoaded() { return CUR && POOL[CUR.home.name] && POOL[CUR.away.name]; }
  function chipText() {
    if (!pref()) return '🎥 Real snaps: <b>off</b> (tap to turn on)';
    if (LOCKED) return '🎥 Real snaps: <b>tap to unlock film</b>';
    if (!CUR) return '🎥 Real snaps: <b>on</b>';
    if (!teamsLoaded()) return '🎥 Real snaps: loading film…';
    return `🎥 Real snaps: <b>on</b> · ${(POOL[CUR.home.name] || []).length + (POOL[CUR.away.name] || []).length} snaps loaded`;
  }
  function status() { const el = document.getElementById('rsChip'); if (el) el.innerHTML = chipText(); }
  function lockForm() {
    if (document.querySelector('.rs-lock')) return;
    const d = document.createElement('div'); d.className = 'rs-lock';
    d.innerHTML = '<form><b>🎥 Unlock real film</b><div style="color:#9aa6c2;margin-top:4px">Same password as the private site.</div><input type="password" autocomplete="current-password"><label><input type="checkbox" checked> Remember on this device</label><div style="margin-top:10px;display:flex;gap:8px"><button>Unlock</button><button type="button">Cancel</button></div><div class="m" style="color:#ff8a8a;margin-top:6px"></div></form>';
    document.body.appendChild(d);
    const f = d.querySelector('form'); f.querySelectorAll('button')[1].onclick = () => d.remove();
    f.onsubmit = async (ev) => { ev.preventDefault(); f.querySelector('.m').textContent = 'Unlocking…'; try { await unlock(f.querySelector('input[type=password]').value, f.querySelector('input[type=checkbox]').checked); d.remove(); if (CUR) start(CUR); status(); } catch (e) { f.querySelector('.m').textContent = 'Wrong password.'; } };
  }
  function chip() {
    const box = document.getElementById('replay'); if (!box) return;
    let el = document.getElementById('rsChip');
    if (!el) { el = document.createElement('div'); el.id = 'rsChip'; el.className = 'rs-chip'; el.onclick = () => { if (LOCKED) return lockForm(); try { localStorage.setItem('nniRealSnap', pref() ? '0' : '1'); } catch (e) {} if (pref() && CUR) start(CUR); status(); }; box.parentNode.insertBefore(el, box); }
    el.innerHTML = chipText();
  }
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function caption(e) {
    const c = e && e._rs; const box = document.getElementById('replay'); if (!box) return;
    const old = box.querySelector('.rs-cap'); if (old) old.remove(); if (!c) return;
    const d = new Date((c.G.date || '2026-01-01') + 'T12:00:00'), when = MON[d.getMonth()] + ' ' + d.getDate();
    const res = c.res.replace('fumble:', 'fumble on ' ), how = c.res === 'inc' ? 'incomplete' : c.res === 'int' ? 'interception' : c.res === 'sack' ? `sack, ${c.y} yds` : `${c.y >= 0 ? '+' : ''}${c.y} yds${c.td ? ', TD' : ''}`;
    const who = ['this matchup', `${c.off}'s offense`, `${c.def}'s defense`, 'closest match in the film'][c.tier];
    const div = document.createElement('div'); div.className = 'rs-cap';
    div.innerHTML = `🎥 <b>Real snap</b>: ${c.off} vs ${c.def}, ${when} · Q${c.P.q} ${['', '1st', '2nd', '3rd', '4th'][c.P.dn] || ''} & ${c.P.ds} · ${[c.P.f, c.P.cv].filter(Boolean).join(' vs ')}${c.P.f || c.P.cv ? ' · ' : ''}${how} <small>(from ${who}; the sim's result stands)</small>`;
    box.insertBefore(div, box.firstChild);
  }
  function start(g) {
    CUR = g; chip();
    if (!pref()) return;
    getKey().then((k) => { status(); if (!k) return; for (const t of [g.home.name, g.away.name]) loadTeam(t).then(status).catch(() => { LOCKED = true; status(); }); });
  }
  window.addEventListener('nni:start', (ev) => { const g = ev.detail && ev.detail.g; install(); if (g) start(g); });
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}; install(); if (d.g && d.g !== CUR) start(d.g); requestAnimationFrame(() => { chip(); caption(d.entry); }); });
  install();
})();
/*/REALSNAP*/
