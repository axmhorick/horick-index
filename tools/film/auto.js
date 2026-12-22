// ======================================================================== 🤖 auto-sync from the TV clock
// AS.samples: [{ t: video second, c: clock seconds or null }]. Game time g = quarter * 900 + (900 - clock) only moves forward, so the
// quarter of each reading and any misread fall out of the order. A snap is the moment the clock leaves the time the charting has for it.
const AS = { on: false, can: !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !PHONE, step: '', box: null, msg: '', pct: 0, stop: false, vid: null, found: 0, last: null };
VID.quick = !AS.can;
const G0 = (q, c) => (q - 1) * 900 + 900 - c, wait = (ms) => new Promise((r) => setTimeout(r, ms));
function fitQuarters(S) { // choose a quarter for each reading (or drop it) so game time never runs backward or faster than the video
  const X = S.filter((x) => x.c != null).sort((a, b) => a.t - b.t), N = []; X.forEach((x, i) => { for (let q = 1; q <= 4; q++) N.push({ i, t: x.t, g: G0(q, x.c), q, s: 1, p: -1 }); });
  let best = null; for (let k = 0; k < N.length; k++) { const n = N[k]; n.s = n.q === 1 ? 1 : 0.2; for (let j = k - 1, seen = 0; j >= 0 && seen < 240; j--) { const m = N[j]; if (m.i === n.i) continue; seen++; const dg = n.g - m.g, dt = n.t - m.t; if (dg < 0 || dg > dt + 2.5) continue; const v = m.s + 1 - (n.q - m.q > 1 ? 3 : 0); if (v > n.s) { n.s = v; n.p = j; } } if (!best || n.s > best.s) best = n; }
  const out = []; for (let n = best; n; n = n.p < 0 ? null : N[n.p]) out.push({ t: n.t, g: n.g }); return out.reverse();
}
function bracket(F, g) { // the video time when the clock ticks past g: between lo and hi
  let a = null, b = null; for (const x of F) { if (x.g <= g) a = x; else { b = x; break; } } if (!a || !b) return null; return { lo: a.t + Math.max(0, g + 1 - a.g - 1), hi: b.t - Math.max(0, b.g - (g + 1)), a, b };
}
// the solver, separate from the player so it can be tested: read(t) → clock seconds or null; dur = video length
async function solveClock(P, dur, read, tick = () => {}, stopped = () => false) {
  const S = [], add = async (t) => { t = clamp(t, 0, dur - 1); let c = await read(t); S.push({ t: read.at != null ? read.at : t, c }); return c; }; let n = 0;
  const step = clamp(dur / 420, 6, 26); for (let t = 3; t < dur - 2 && !stopped(); t += step) { const c = await add(t); n += c != null; tick(0.55 * t / dur, S.length, n, 'Reading the clock through the game'); }
  if (n < 12) return { a: {}, n, few: true }; let F = fitQuarters(S); const a = {}, I = P.map((p, i) => ({ i, g: p.q <= 4 ? G0(p.q, clk(p.c)) : null })).filter((x) => x.g != null);
  for (let k = 0; k < I.length && !stopped(); k++) { const { i, g } = I[k]; tick(0.55 + 0.45 * k / I.length, k, Object.keys(a).length, 'Finding each snap');
    const same = I.some((x) => x.i !== i && x.g === g && Math.abs(x.i - i) <= 2), endQ = clk(P[i].c) === 0; if (endQ) continue;
    let B = bracket(F, g), miss = 0; for (let r = 0; B && B.hi - B.lo > 1.1 && r < 11 && miss < 5 && !stopped(); r++) { const w = B.hi - B.lo, t = B.lo + w * (miss ? [0.5, 0.3, 0.7, 0.15, 0.85][miss] : 0.5), c = await add(t), at = S[S.length - 1].t; if (c == null) { miss++; continue; }
      let gg = null; for (let q = 1; q <= 4; q++) { const v = G0(q, c); if (v >= B.a.g && v <= B.b.g) { gg = v; break; } } if (gg == null || at <= B.a.t || at >= B.b.t) { miss++; continue; } F.splice(F.indexOf(B.b), 0, { t: at, g: gg }); miss = 0; B = bracket(F, g); }
    if (!B) continue; const w = B.hi - B.lo; // two snaps on the same clock (a spike, a penalty): only the later one is where the clock moves
    if (same && I.some((x) => x.i > i && x.g === g)) continue; if (w <= 4) a[i] = Math.round(Math.max(0, (B.lo + B.hi) / 2 - 0.75) * 10) / 10; }
  // snaps have to stay in order and at least a few seconds apart
  const K = Object.keys(a).map(Number).sort((x, y) => x - y); for (let k = 1; k < K.length; k++) if (a[K[k]] - a[K[k - 1]] < 4) delete a[K[k - 1]]; return { a, n, reads: S.length };
}
// the same solver for readings that were already taken (a screen recording): S = [{ t, c }], any spacing, from any number of recordings
function solveSamples(P, S) {
  const F = fitQuarters(S), a = {}, open = []; if (F.length < 12) return { a, open, few: true, n: F.length };
  const I = P.map((p, i) => ({ i, g: p.q <= 4 ? G0(p.q, clk(p.c)) : null })).filter((x) => x.g != null);
  for (const { i, g } of I) { if (clk(P[i].c) === 0) continue; if (I.some((x) => x.i > i && x.i - i <= 2 && x.g === g)) continue; // two snaps on one clock: only the later one moves it
    const B = bracket(F, g); if (!B) continue; const w = B.hi - B.lo; if (w <= 4 && w > -3) a[i] = Math.round(Math.max(0, (B.lo + B.hi) / 2 - 0.75) * 10) / 10; else if (w > 4 && w < 420) open.push({ i, lo: B.lo, hi: B.hi }); }
  const K = Object.keys(a).map(Number).sort((x, y) => x - y); for (let k = 1; k < K.length; k++) if (a[K[k]] - a[K[k - 1]] < 4) delete a[K[k - 1]]; return { a, open, n: F.length };
}
// where a second, shorter recording should look: evenly through each stretch that is still open
function probeSpots(open, gap = 4) { const o = []; for (const { lo, hi } of open) { const n = Math.min(14, Math.max(1, Math.ceil((hi - lo) / gap) - 1)); for (let k = 1; k <= n; k++) o.push(lo + (hi - lo) * k / (n + 1)); } o.sort((x, y) => x - y); return o.filter((t, k) => !k || t - o[k - 1] > 1.5); }
// ---------- the shared tab ----------
const pageRect = () => $('vfr').getBoundingClientRect();
function asGrab(box) { // box: fractions of the player; null = the whole player
  if (REC.rect) { const R = REC.rect, b = box || { x: 0, y: 0, w: 1, h: 1 }, c = document.createElement('canvas'); c.width = Math.max(4, Math.round(R.w * b.w)); c.height = Math.max(4, Math.round(R.h * b.h)); c.getContext('2d', { willReadFrequently: true }).drawImage(REC.v, R.x + R.w * b.x, Math.max(0, R.y + R.h * b.y), R.w * b.w, R.h * b.h, 0, 0, c.width, c.height); return c; }
  const v = AS.vid, r = pageRect(), sx = v.videoWidth / innerWidth, sy = v.videoHeight / innerHeight, b = box || { x: 0, y: 0, w: 1, h: 1 }, w = Math.max(4, Math.round(r.width * b.w * sx)), h = Math.max(4, Math.round(r.height * b.h * sy)), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }).drawImage(v, (r.left + r.width * b.x) * sx, (r.top + r.height * b.y) * sy, w, h, 0, 0, w, h); return c;
}
function asGray(box) { const c = asGrab(box), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, g = new Uint8Array(c.width * c.height); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; return { w: c.width, h: c.height, d: g }; }
function clockVote(grab, B) { // a few slightly different crops of the same clock, and the reading most of them agree on
  const m = 0.3, x0 = Math.max(0, B.x - B.w * m), y0 = Math.max(0, B.y - B.h * m), x1 = Math.min(1, B.x + B.w * (1 + m)), y1 = Math.min(1, B.y + B.h * (1 + m)), im = grab({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }), kx = im.w / (x1 - x0), ky = im.h / (y1 - y0), S = {}; let tot = 0, best = null;
  for (const [s, t, b] of [[0, 0, 0], [0, 0.12, 0.12], [0.1, 0.12, 0.12], [0, 0.2, 0], [0.12, -0.2, -0.2], [0.06, 0.15, 0.05], [0.08, 0.25, -0.05]]) {
    const x = Math.max(0, Math.round((B.x - s * B.w - x0) * kx)), y = Math.max(0, Math.round((B.y + t * B.h - y0) * ky)), w = Math.min(im.w - x, Math.round(B.w * (1 + 2 * s) * kx)), h = Math.min(im.h - y, Math.round(B.h * (1 - t - b) * ky)), d = new Uint8Array(w * h); if (w < 8 || h < 6) continue; for (let j = 0; j < h; j++) d.set(im.d.subarray((y + j) * im.w + x, (y + j) * im.w + x + w), j * w);
    const r = CLOCKR.read({ w, h, d }); if (r && r.c > 0.6 && r.sec <= 900) { S[r.sec] = (S[r.sec] || 0) + r.c; tot += r.c; } }
  for (const k in S) if (best == null || S[k] > S[best]) best = k; return best != null && S[best] >= tot * 0.45 && S[best] > 1.4 ? +best : null;
}
function asRead(box) { return clockVote((b) => asGray(b), box || AS.box); }
async function asSeek(t) { // jump, wait until the picture is moving again (an ad just makes this wait)
  VID.P.seekTo(t, true); if (VID.P.getPlayerState() !== 1) VID.P.playVideo(); const t0 = performance.now(); let ad = false;
  while (!AS.stop) { await wait(50); const n = vnow(); if (VID.P.getPlayerState() === 1 && n > t + 0.12 && n < t + 6) break; const el = performance.now() - t0; if (el > 9000 && !ad) { ad = true; AS.msg = 'Waiting for the video (an ad may be playing)…'; asUi(); } if (el > 9000 && Math.floor(el / 5000) !== Math.floor((el - 50) / 5000)) { VID.P.seekTo(t, true); VID.P.playVideo(); } if (el > 150000) throw new Error('The video stopped responding.'); }
  if (ad) AS.msg = ''; await wait(AS.lag);
}
AS.lag = 180;
async function asClock(t) { await asSeek(t); for (let k = 0; k < 3 && !AS.stop; k++) { const at = vnow() - AS.lag / 1000 * 0.6, c = asRead(); asClock.at = at; if (c != null) { AS.last = c; return c; } await wait(170); } return null; }
async function asStart(go) { // go: started by a paste or click, so the browser's share prompt can open right away
  if (AS.on) return; if (VID.ready && VID.P.getPlaybackRate && VID.P.getPlaybackRate() !== 1) VID.P.setPlaybackRate(1); Object.assign(AS, { on: true, step: 'share', stop: false, msg: '', pct: 0, box: null, found: 0 }); VID.sync = false; VID.clip = null; PLAYING = false; document.body.classList.add('autosync'); asUi(); if (go) return asShare();
}
// paste → share → everything else on its own: wait for the player, find the clock, sync
async function asFind() {
  AS.step = 'find'; AS.msg = ''; asUi(); for (let k = 0; k < 160 && !AS.stop && !(VID.ready && VID.P && VID.P.getDuration && VID.P.getDuration() > 0) && !VID.err; k++) { await wait(125); if (VID.ready && VID.P && VID.P.getPlayerState() !== 1 && k % 24 === 8) { if (VID.P.mute) VID.P.mute(); VID.P.playVideo(); } }
  if (!AS.on) return; if (VID.err || !VID.ready || !(VID.P.getDuration() > 0)) { const m = VID.err; asEnd(m ? '' : 'The video didn’t load.'); if (m) { VID.err = m; vui(); } return; }
  if (VID.P.mute) VID.P.mute(); const D = VID.P.getDuration(), seen = [], pause = () => wait(0);
  try { for (const f of [0.1, 0.17, 0.27, 0.36, 0.43, 0.6, 0.68, 0.76, 0.84, 0.22, 0.32, 0.72, 0.13, 0.9]) {
    AS.tries = (AS.tries || 0) + 1; asUi(); await asSeek(D * f); if (AS.stop) return; const t0 = vnow(), fr = asGray(null), L = await CLOCKR.locate(fr, pause); if (AS.stop) return; const B = L.map((o) => ({ sec: o.sec, box: { x: o.x / fr.w, y: o.y / fr.h, w: o.w / fr.w, h: o.h / fr.h } }));
    if (vnow() - t0 < 2.4) await wait(2400); for (const o of B) { const v = asRead(o.box), dt = vnow() - t0; if (v == null) continue; const drop = o.sec - v;
      if (drop >= 1 && drop <= dt + 1.5) { AS.box = o.box; return asRun(); } // it ticked down with the video: that's the game clock
      if (drop === 0) { const p = seen.find((q) => q.f !== f && q.v !== v && Math.abs(q.box.x + q.box.w - o.box.x - o.box.w) < 0.012 && Math.abs(q.box.y - o.box.y) < 0.012); if (p) { AS.box = o.box; return asRun(); } seen.push({ f, v, box: o.box }); } } }
  } catch (e) { asEnd(e.message); return; }
  AS.step = 'box'; AS.msg = 'I couldn’t find the clock on my own, so show me once.'; asUi(true);
}
async function asShare() {
  try { AS.stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }); } catch (e) { AS.msg = e && e.name === 'NotAllowedError' ? 'The tab wasn’t shared. Tap Share this tab and allow it.' : ''; asUi(); return; }
  AS.vid = document.createElement('video'); AS.vid.muted = true; AS.vid.srcObject = AS.stream; await AS.vid.play(); AS.stream.getVideoTracks()[0].addEventListener('ended', () => { if (AS.on && AS.step !== 'done') asEnd('Sharing stopped, so auto-sync stopped too.'); });
  AS.tries = 0; await wait(400); const ar = AS.vid.videoWidth / AS.vid.videoHeight / (innerWidth / innerHeight); if (ar < 0.94 || ar > 1.06) { AS.stream.getTracks().forEach((t) => t.stop()); AS.msg = 'That looks like a different tab or a window. Pick this tab in the list.'; asUi(); return; }
  return asFind();
}
function asEnd(msg) { AS.stop = true; AS.on = false; AS.shot = null; if (AS.stream) AS.stream.getTracks().forEach((t) => t.stop()); AS.stream = null; document.body.classList.remove('autosync'); if (VID.P) { VID.P.pauseVideo(); if (VID.P.unMute) VID.P.unMute(); } VID.err = ''; resize(); NEED = 40; vui(); if (msg) $('vbx').insertAdjacentHTML('afterbegin', `<div class="st">${esc(msg)}</div>`); }
async function asRun() {
  AS.step = 'run'; AS.stop = false; const id = GAME.id, plays = GAME.plays, D = VID.P.getDuration(), t0 = performance.now(); asUi(); let R; const rd = async (t) => { const c = await asClock(t); rd.at = asClock.at; return c; };
  try { R = await solveClock(plays, D, rd, (p, n, k, what) => { AS.pct = p; AS.what = what; AS.n = n; AS.found = k; const el = (performance.now() - t0) / 1000; AS.left = p > 0.04 ? el / p * (1 - p) : 0; asUi(); }, () => AS.stop); } catch (e) { asEnd(e.message || 'Auto-sync stopped.'); return; }
  if (!AS.on) return; if (R.few) { AS.step = 'box'; AS.msg = 'I couldn’t read the clock often enough. Draw the box again, tight around just the clock.'; asUi(true); return; }
  const A = VSget(), rec = A[id]; if (!rec) { asEnd(); return; } const man = new Set(rec.m || []); for (const k in R.a) if (!man.has(+k)) rec.a[k] = R.a[k]; VSset(A); const n = Object.keys(R.a).length; AS.step = 'done'; asEnd(`${AS.stop && AS.pct < 0.98 ? 'Stopped early. ' : ''}Found ${n} of ${plays.length} snaps. The rest are estimated from the plays around them. Watch a few: if they all start early or late, use All −½s or +½s.`);
}
function asUi(redraw) {
  if (REC.step) { recUi(); return; }
  const z = $('vbx'); if (AS.step === 'run' && z.querySelector('.apb')) { z.querySelector('.apb i').style.width = Math.round(AS.pct * 100) + '%'; z.querySelector('.asl').textContent = `${AS.what || ''} · ${Math.round(AS.pct * 100)}%${AS.left ? ' · about ' + Math.max(1, Math.round(AS.left / 60)) + ' min left' : ''}${AS.last != null ? ' · last read ' + mmss(AS.last) : ''}`; z.querySelector('.asm').textContent = AS.msg; return; } if (AS.step === 'box' && z.querySelector('.abox') && !redraw) return;
  const stop = '<button class="btn" data-as="stop">Cancel</button>', m = AS.msg ? `<div class="err">${esc(AS.msg)}</div>` : '';
  if (AS.step === 'share') z.innerHTML = `<div><b>🤖 Auto-sync.</b> The page reads the game clock off the video to find every snap. Your browser will ask to share this tab. Nothing is recorded or sent anywhere; only the snap times are saved.</div>${m}<div class="vr"><button class="snap" style="flex:0 1 260px" data-as="share">Share this tab</button>${stop}</div>`;
  else if (AS.step === 'find') z.innerHTML = `<div><b>🤖 Auto-sync.</b> Looking for the game clock on the scoreboard${AS.tries > 1 ? ` (spot ${AS.tries})` : ''}… Keep this tab in front.</div>${m}<div class="vr">${stop}</div>`;
  else if (AS.step === 'box') { z.innerHTML = `<div><b>Drag a tight box around the game clock</b> (just the numbers, like 12:41; not the quarter or play clock). If the scoreboard isn’t showing, skip ahead.</div>${m}<div class="asr st"></div><div class="vr"><button class="snap" style="flex:0 1 220px;display:none" data-as="go">Start auto-sync</button><button class="btn" data-as="more">Skip ahead 40s</button>${stop}</div><div class="abox"></div>`; if (redraw && (AS.vid || REC.rect)) { asBox(z.querySelector('.abox')); z.querySelector('.abox').scrollIntoView({ block: 'end' }); } }
  else if (AS.step === 'run') z.innerHTML = `<div><b>Auto-syncing.</b> Keep this tab in front and don’t scroll. The video will jump around.</div><div class="apb"><i style="width:0"></i></div><div class="asl st"></div><div class="asm err"></div><div class="vr"><button class="btn" data-as="fin">Stop and keep what’s found</button></div>`;
}
function asBox(host) { // a still of the player to draw on (drawing over YouTube's player itself wouldn't work)
  const c = asGrab(null); host.append(c); const i = document.createElement('i'); host.append(i); i.style.display = 'none'; let d = null; const pos = (e) => { const r = c.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  host.onpointerdown = (e) => { d = pos(e); host.setPointerCapture(e.pointerId); e.preventDefault(); }; host.onpointermove = (e) => { if (!d) return; const p = pos(e); AS.box = { x: Math.min(d[0], p[0]), y: Math.min(d[1], p[1]), w: Math.abs(p[0] - d[0]), h: Math.abs(p[1] - d[1]) }; const b = AS.box; i.style.cssText = `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`; };
  host.onpointerup = async () => { if (!d) return; d = null; const b = AS.box, o = $('vbx').querySelector('.asr'), go = $('vbx').querySelector('[data-as=go]'); if (!b || b.w < 0.008 || b.h < 0.008) return; o.textContent = 'Checking…'; $('vid').scrollTop = 0; $('vfr').scrollIntoView({ block: 'nearest' }); await wait(350); const got = []; for (let k = 0; k < 6; k++) { const v = asRead(); if (v != null) got.push(v); await wait(350); } const ok = got.length >= 3; o.textContent = ok ? `I read ${mmss(got[got.length - 1])}. If that matches the video, start.` : 'I can’t read a clock there. Draw it again, snug around the numbers.'; go.style.display = ok ? '' : 'none'; };
}
$('vbx').addEventListener('click', (e) => { const b = e.target.closest('[data-as]'); if (!b) return; const k = b.dataset.as; if (REC.rect && k !== 'share') { if (k === 'stop') recEnd(); else if (k === 'more') { AS.box = null; REC.at = (REC.at + 9) % REC.shots.length; rseek(REC.shots[REC.at]).then(() => asUi(true)); } else if (k === 'go') recRun(); return; }
  if (k === 'share') asShare(); else if (k === 'stop') asEnd(); else if (k === 'more') { AS.box = null; asSeek(vnow() + 40).then(() => asUi(true), () => {}); } else if (k === 'go') { window.scrollTo(0, 0); $('vid').scrollTop = 0; asRun(); } else if (k === 'fin') AS.stop = true; });
