# 📺 Real video beside the charted play (Dec 22): paste a YouTube link for a game, tap SNAP as each play starts, and every
# charted snap becomes a real clip, in step with the 3D rebuild. The video only ever plays in YouTube's own embedded player.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*VIDEO*/' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("/*PERF*/", """/*VIDEO*/
.duo { display:flex; flex:1; min-height:0; }
.vid { display:none; flex:1; min-width:0; flex-direction:column; background:#04070d; border-right:1px solid var(--line); overflow:auto; }
body.vidon .vid { display:flex; }
.vid .fr { position:relative; aspect-ratio:16/9; width:100%; min-height:200px; background:#000; flex:none; } .vid .fr iframe, .vid .fr > div { position:absolute; inset:0; width:100%; height:100%; border:0; }
.vid .vb { padding:10px 12px; display:grid; gap:9px; font-size:13px; color:#c5cee0; line-height:1.45; }
.vid .vr { display:flex; flex-wrap:wrap; gap:7px; align-items:center; }
.vid .btn { padding:8px 11px; cursor:pointer; } .vid .btn.on { border-color:var(--gold); color:var(--gold); }
.vid .snap { flex:1 1 150px; padding:15px 12px; border:0; border-radius:11px; font:700 19px/1 Oswald, sans-serif; letter-spacing:.05em; background:linear-gradient(180deg,#ff9a3d,#e24c00); color:#fff; cursor:pointer; touch-action:manipulation; } .vid .snap:active { filter:brightness(1.2); }
.vid form { display:flex; gap:7px; } .vid input[type=text] { flex:1; min-width:0; font:400 16px Inter, sans-serif; padding:9px 11px; border-radius:9px; border:1px solid var(--line); background:#0b1222; color:#fff; }
.vid b { color:#fff; } .vid .st { color:#ffd76a; } .vid a { color:#7fdcff; } .vid .err { color:#ff9aa5; }
@media (max-width: 820px) { .duo { flex-direction:column; flex:none; } .vid { border-right:0; flex:none; } body.vidon .stage { height:36vh; min-height:250px; } }
/*PERF*/""")
rep('    <div class="stage" id="stage">', '    <div class="duo"><div class="vid" id="vid"><div class="fr" id="vfr"></div><div class="vb" id="vbx"></div></div>\n    <div class="stage" id="stage">')
rep('      <div class="rban" id="rban"></div>\n    </div>', '      <div class="rban" id="rban"></div>\n    </div></div>')
rep('      <button class="btn" id="trails"', '      <button class="btn" id="vidb" title="Watch the real play from a YouTube video next to the rebuild">📺 Real video</button>\n      <button class="btn" id="trails"')
rep("function loop(ts) {\n  if (GEN !== window.__filmGen) return;", "function loop(ts) {\n  if (GEN !== window.__filmGen) return;\n  vidDrive();")
rep("function afterSelect() {\n  if (!ST) return;", "function afterSelect() {\n  if (!ST) return; vidSelect();")
JS = r"""
// ======================================================================== 📺 real video
// VS: { gameId: { v: youtube id, a: { playIndex: snap second, or -1 when the play isn't in the video } } }, kept on this device.
const VID = { on: false, P: null, ready: false, id: null, g: null, sync: false, cut: false, clip: null, undo: [], err: '', wait: null };
const VSget = () => LS.get('filmVideo', {}), VSset = (x) => LS.set('filmVideo', x);
const vrec = () => (GAME ? VSget()[GAME.id] : null) || null, vidx = () => (CUR == null ? -1 : UNREF(CUR)[1]);
const LAG = 0.3; // a tap lands about this long after the snap
function vmodel(G) { // rough real-time spacing of a broadcast, from the game clock (a video is scaled to fit between synced plays)
  if (G._vm) return G._vm; const out = [0], P = G.plays;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; let d; if (a.q !== b.q) d = a.q === 2 ? 1380 : 170; else { d = Math.max(33, clk(a.c) - clk(b.c)); if (a.o !== b.o || a.dr !== b.dr) d += a.td ? 210 : 120; } out.push(out[i - 1] + d); }
  return (G._vm = out);
}
function vtime(i) { // -> { t, exact } | { none } | null
  const R = vrec(); if (!R || i < 0) return null; if (R.a[i] != null) return R.a[i] < 0 ? { none: true } : { t: R.a[i], exact: true };
  const K = Object.keys(R.a).map(Number).filter((k) => R.a[k] >= 0).sort((x, y) => x - y); if (!K.length) return null; const M = vmodel(GAME);
  const lo = K.filter((k) => k < i).pop(), hi = K.find((k) => k > i);
  if (lo != null && hi != null) return { t: R.a[lo] + (R.a[hi] - R.a[lo]) * (M[i] - M[lo]) / (M[hi] - M[lo]) };
  let r = 1; const f = K[0], l = K[K.length - 1], D = VID.P && VID.ready && VID.P.getDuration ? VID.P.getDuration() : 0;
  if (l > f && M[l] - M[f] > 200) r = clamp((R.a[l] - R.a[f]) / (M[l] - M[f]), 0.15, 1.6); else if (D && M[M.length - 1] > M[l]) r = clamp((D - 45 - R.a[l]) / (M[M.length - 1] - M[l]), 0.15, 1.25);
  const k = lo != null ? lo : hi; return { t: Math.max(0, R.a[k] + (M[i] - M[k]) * r) };
}
const vnow = () => (VID.P && VID.ready && VID.P.getCurrentTime ? VID.P.getCurrentTime() || 0 : 0), vplaying = () => !!(VID.P && VID.ready && VID.P.getPlayerState && VID.P.getPlayerState() === 1);
const mmss = (t) => { t = Math.max(0, Math.round(t)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(t % 60).padStart(2, '0'); };
function vparse(x) { const m = /(?:youtu\.be\/|[?&]v=|\/(?:live|embed|shorts)\/)([\w-]{11})/.exec(x) || /^([\w-]{11})$/.exec(x.trim()); return m ? m[1] : null; }
function vapi() { // YouTube's own player script, loaded only when this panel is opened
  if (window.YT && YT.Player) return Promise.resolve(); if (VID.wait) return VID.wait;
  return (VID.wait = new Promise((ok, no) => { const old = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (old) old(); ok(); }; const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => { VID.wait = null; no(new Error('blocked')); }; document.head.append(sc); setTimeout(() => { if (!(window.YT && YT.Player)) { VID.wait = null; no(new Error('slow')); } }, 12000); }));
}
const VERR = { 2: 'That link doesn’t look right.', 5: 'YouTube’s player hit an error. Try again.', 100: 'That video was removed or is private.', 101: 'The owner doesn’t allow this video to play on other sites.', 150: 'The owner doesn’t allow this video to play on other sites.', 153: 'YouTube refused to play this here (no page address was sent).' };
async function vload() { // the player for the game on screen
  const R = vrec(); VID.g = GAME && GAME.id; VID.clip = null; VID.err = '';
  if (!R) { if (VID.P && VID.ready) VID.P.pauseVideo(); $('vfr').style.display = 'none'; vui(); return; }
  $('vfr').style.display = '';
  if (VID.id === R.v && VID.P) { vui(); return; } VID.id = R.v; vui();
  try { await vapi(); } catch (e) { VID.err = 'Couldn’t reach YouTube’s player. Check the connection or an ad blocker, then reopen this panel.'; VID.id = null; vui(); return; }
  if (VID.P && VID.ready) { VID.P.cueVideoById(R.v); vui(); return; } if (VID.P) return;
  $('vfr').innerHTML = '<div id="vpl"></div>';
  VID.P = new YT.Player('vpl', { videoId: R.v, playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: {
    onReady: () => { VID.ready = true; const f = $('vfr').querySelector('iframe'); if (f) f.referrerPolicy = 'strict-origin-when-cross-origin'; if (VID.id && VID.id !== R.v) VID.P.cueVideoById(VID.id); vui(); },
    onStateChange: () => vui(), onError: (e) => { VID.err = VERR[e.data] || 'YouTube couldn’t play this video.'; vui(); } } });
}
function vui() {
  const z = $('vbx'); if (!VID.on || !GAME) return; const R = vrec(), i = vidx(), P = GAME.plays[i];
  if (!R) {
    z.innerHTML = `<div><b>Add the video of ${esc(GAME.teams[0])} vs ${esc(GAME.teams[1])}</b> (${esc(GAME.date)}). Paste a YouTube link, or a sync code from another device.</div>
      <form id="vf"><input type="text" id="vl" placeholder="YouTube link" autocomplete="off" inputmode="url"><button class="btn">Add</button></form>${VID.err ? `<div class="err">${esc(VID.err)}</div>` : ''}
      <div><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(GAME.teams.join(' vs ') + ' ' + GAME.date.slice(0, 4) + ' football')}">Search YouTube for this game</a></div>`;
    $('vf').onsubmit = (e) => { e.preventDefault(); const x = $('vl').value.trim(), A = VSget(); if (/^NNIV1:/.test(x)) { try { const o = JSON.parse(atob(x.slice(6))); A[o.g] = { v: o.v, a: o.a }; VSset(A); VID.err = o.g === GAME.id ? '' : 'Added. That code is for a different game: open that game to watch it.'; } catch (er) { VID.err = 'That sync code is incomplete.'; } } else { const v = vparse(x); if (!v) { VID.err = 'That doesn’t look like a YouTube video link. A playlist link won’t work: open the game in it and copy that video’s link.'; vui(); return; } A[GAME.id] = { v, a: {} }; VSset(A); VID.sync = true; VID.err = ''; selectPlay(REF(GAME.id, 0), false); } vload(); };
    return;
  }
  const n = Object.values(R.a).filter((x) => x >= 0).length, tot = GAME.plays.length, vt = vtime(i), sit = P ? situation(GAME, P) : '';
  const err = VID.err ? `<div class="err">${esc(VID.err)} <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${R.v}${vt && vt.t ? '&t=' + Math.floor(vt.t) : ''}">Open it on YouTube</a> or change the video.</div>` : '';
  const more = `<div class="vr"><button class="btn" data-v="copy">Copy sync code</button><button class="btn" data-v="change">Change video</button><span>${n} of ${tot} snaps synced</span></div>`;
  z.innerHTML = VID.sync ? `${err}<div><b>Syncing.</b> Let the video run and tap SNAP the moment this play starts:<br><span class="st">Play ${i + 1}: ${esc(sit)}</span></div>
      <div class="vr"><button class="snap" data-v="snap">SNAP</button><button class="btn" data-v="skip">Not in video</button><button class="btn" data-v="undo"${VID.undo.length ? '' : ' disabled'}>Undo</button></div>
      <div class="vr"><button class="btn" data-v="back">−10s</button><button class="btn" data-v="fwd">+20s</button>${vt && !vt.exact && vt.t ? `<button class="btn" data-v="jump">Jump near it (~${mmss(vt.t)})</button>` : ''}<button class="btn" data-v="done">Done syncing</button></div>${more}`
    : `${err}<div>${!vt ? 'No snaps synced yet. Sync one play and the rest get an estimated spot.' : vt.none ? 'This play isn’t in the video.' : vt.exact ? `<b>Synced</b> at ${mmss(vt.t)}. The rebuild follows the video.` : `<b>Estimated</b> near ${mmss(vt.t)}. If it’s off, find the snap and tap “Snap is here”.`}</div>
      <div class="vr">${vt && !vt.none ? '<button class="btn" data-v="watch">▶ Watch this play</button>' : ''}<button class="btn" data-v="here">📍 Snap is here</button><button class="btn${VID.cut ? ' on' : ''}" data-v="cut" title="Plays the synced snaps back to back">✂️ Snaps only</button><button class="btn" data-v="sync">⏱ Sync more</button></div>${more}`;
}
function vset(i, t) { const A = VSget(), R = A[GAME.id]; VID.undo.push([GAME.id, i, R.a[i]]); if (VID.undo.length > 60) VID.undo.shift(); R.a[i] = t < 0 ? -1 : Math.round(Math.max(0, t) * 10) / 10; VSset(A); }
function vstep(d) { const j = clamp(vidx() + d, 0, GAME.plays.length - 1); if (j !== vidx()) selectPlay(REF(GAME.id, j), false); else { VID.sync = false; vui(); } }
function vwatch() { const i = vidx(), v = vtime(i); if (!v || v.none || !VID.P || !VID.ready) return false; PLAYING = false; setPlayBtn(); const pre = v.exact ? 2.2 : 8; VID.P.seekTo(Math.max(0, v.t - pre), true); VID.P.playVideo(); VID.clip = { ref: CUR, t: v.t, exact: !!v.exact, end: v.t + (ST ? ST.T - SNAP : 6) + 1.5 }; T = 0; return true; }
$('vbx').addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]'); if (!b || !GAME) return; const k = b.dataset.v, i = vidx();
  if (k === 'snap' || k === 'here') { if (!VID.ready) return; vset(i, vnow() - LAG); if (k === 'snap') vstep(1); else vwatch(); }
  else if (k === 'skip') { vset(i, -1); vstep(1); } else if (k === 'undo') { const u = VID.undo.pop(); if (u && u[0] === GAME.id) { const A = VSget(); if (u[2] == null) delete A[u[0]].a[u[1]]; else A[u[0]].a[u[1]] = u[2]; VSset(A); selectPlay(REF(u[0], u[1]), false); if (VID.ready && VID.P) VID.P.seekTo(Math.max(0, vnow() - 8), true); } }
  else if (k === 'back' || k === 'fwd') { if (VID.ready) VID.P.seekTo(Math.max(0, vnow() + (k === 'back' ? -10 : 20)), true); } else if (k === 'jump') { const v = vtime(i); if (v && v.t && VID.ready) { VID.P.seekTo(Math.max(0, v.t - 12), true); VID.P.playVideo(); } }
  else if (k === 'done') VID.sync = false; else if (k === 'sync') { VID.sync = true; VID.clip = null; const R = vrec(); let j = i; while (j < GAME.plays.length - 1 && R.a[j] != null) j++; if (j !== i) selectPlay(REF(GAME.id, j), false); }
  else if (k === 'watch') vwatch(); else if (k === 'cut') { VID.cut = !VID.cut; if (VID.cut) vwatch(); }
  else if (k === 'copy') { const R = vrec(), c = 'NNIV1:' + btoa(JSON.stringify({ g: GAME.id, v: R.v, a: R.a })); const say = (t) => { b.textContent = t; setTimeout(vui, 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(c).then(() => say('Copied ✓'), () => prompt('Copy this code:', c)); else prompt('Copy this code:', c); return; }
  else if (k === 'change') { if (Object.keys(vrec().a).length && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to clear the sync'; return; } const A = VSget(); delete A[GAME.id]; VSset(A); VID.sync = false; VID.id = null; vload(); return; }
  vui();
});
function vquiz() { return TEST.on || QUIZ.on; }
function vidSelect() { // a play was picked: show it in the video too
  if (!VID.on) return; if (VID.g !== GAME.id) { VID.undo = []; vload(); return; }
  if (vquiz()) { if (VID.ready && VID.P) VID.P.pauseVideo(); VID.clip = null; vui(); return; }
  if (!VID.sync && PLAYING) vwatch(); vui();
}
function vidDrive() { // every frame: the 3D rebuild follows a synced clip, and the clip stops (or moves on) at the whistle
  const c = VID.clip; if (!VID.on || !c || !ST || c.ref !== CUR || !VID.ready || VID.sync || vquiz()) return; const t = vnow();
  if (Math.abs(t - c.t) > 60) { VID.clip = null; return; } // you scrubbed somewhere else
  if (!c.exact) return; PLAYING = false; T = clamp(SNAP + t - c.t, 0, ST.T);
  if (t >= c.end && vplaying()) { VID.clip = null; const k = LIST.findIndex(([, r]) => r === CUR); let n = null; if (VID.cut) for (let j = k + 1; j < LIST.length; j++) { const [g, i] = UNREF(LIST[j][1]), v = g === GAME.id ? vtime(+i) : null; if (v && v.exact) { n = LIST[j][1]; break; } } if (n) selectPlay(n, true); else VID.P.pauseVideo(); }
}
$('vidb').onclick = () => { VID.on = !VID.on; document.body.classList.toggle('vidon', VID.on); $('vidb').classList.toggle('on', VID.on); if (VID.on) vload(); else { VID.clip = null; if (VID.P && VID.ready) VID.P.pauseVideo(); } resize(); NEED = 40; };
document.addEventListener('keydown', (e) => { if (VID.on && VID.sync && (e.key === 's' || e.key === 'S') && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { const b = $('vbx').querySelector('[data-v=snap]'); if (b) b.click(); } });
"""
rep("window.FILM = {", JS + "\nwindow.FILM = { VID, vtime,")
open(p, 'w', encoding='utf-8').write(s); print('video ok')
