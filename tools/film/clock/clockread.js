// 🕒 Reads a TV game clock ("14:53", "0:42", ":42", "42.3") from a small grayscale crop. No libraries, nothing leaves the page.
// Upscale → Otsu threshold (light-on-dark and dark-on-light) → connected blobs → digits by size and baseline → a small neural
// net trained on ~100 typefaces (see tools/film/clock) → parsed around the colon.
const CLOCKR = (() => {
  const GW = 14, GH = 20, HH = 64; let N = null;
  function load(b64) { // int8 weights: [w1 280xh][b1 h][w2 hx11][b2 11] with four float scales in front
    const s = typeof atob === 'function' ? Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(b64, 'base64')); const f = new Float32Array(s.buffer.slice(0, 16)), q = new Int8Array(s.buffer, 16), I = GW * GH, h = Math.round((q.length - 11) / (I + 1 + 11)); let o = 0; const take = (n, k) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = q[o++] * f[k]; return a; }; N = { h, w1: take(I * h, 0), b1: take(h, 1), w2: take(h * 11, 2), b2: take(11, 3) };
  }
  function cls(g) { const { h, w1, b1, w2, b2 } = N, z = new Float32Array(h), o = new Float32Array(11); for (let j = 0; j < h; j++) z[j] = b1[j]; for (let i = 0; i < g.length; i++) { const v = g[i]; if (v) for (let j = 0; j < h; j++) z[j] += v * w1[i * h + j]; } for (let k = 0; k < 11; k++) o[k] = b2[k]; for (let j = 0; j < h; j++) if (z[j] > 0) for (let k = 0; k < 11; k++) o[k] += z[j] * w2[j * 11 + k]; let m = Math.max(...o), t = 0; for (let k = 0; k < 11; k++) t += (o[k] = Math.exp(o[k] - m)); let b = 0; for (let k = 1; k < 11; k++) if (o[k] > o[b]) b = k; return [b, o[b] / t]; }
  function scale(im) { const s = HH / im.h, W = Math.max(8, Math.round(im.w * s)), out = new Float32Array(W * HH); for (let y = 0; y < HH; y++) { const fy = Math.min(im.h - 1, Math.max(0, (y + 0.5) / s - 0.5)), y0 = fy | 0, y1 = Math.min(im.h - 1, y0 + 1), b = fy - y0; for (let x = 0; x < W; x++) { const fx = Math.min(im.w - 1, Math.max(0, (x + 0.5) / s - 0.5)), x0 = fx | 0, x1 = Math.min(im.w - 1, x0 + 1), a = fx - x0; out[y * W + x] = (im.d[y0 * im.w + x0] * (1 - a) + im.d[y0 * im.w + x1] * a) * (1 - b) + (im.d[y1 * im.w + x0] * (1 - a) + im.d[y1 * im.w + x1] * a) * b; } } return { w: W, h: HH, d: out }; }
  function otsu(d) { const H = new Float64Array(256); for (const v of d) H[Math.max(0, Math.min(255, v | 0))]++; let S = 0; for (let i = 0; i < 256; i++) S += i * H[i]; let wb = 0, sb = 0, best = -1, t = 127; const n = d.length; for (let i = 0; i < 255; i++) { wb += H[i]; if (!wb) continue; const wf = n - wb; if (!wf) break; sb += i * H[i]; const mb = sb / wb, mf = (S - sb) / wf, v = wb * wf * (mb - mf) * (mb - mf); if (v > best) { best = v; t = i; } } let lo = 0, hi = 0, nl = 0, nh = 0; for (const v of d) if (v > t) { hi += v; nh++; } else { lo += v; nl++; } return [t, lo / (nl || 1), hi / (nh || 1)]; }
  function blobs(im, t, bright) { const { w, h, d } = im, L = new Int32Array(w * h), out = [], st = []; for (let i = 0; i < w * h; i++) { if (L[i] || (d[i] > t) !== bright) continue; const id = out.length + 1; let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; st.push(i); L[i] = id; while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < w - 1], [p - w, y > 0], [p + w, y < h - 1]]) if (ok && !L[q] && (d[q] > t) === bright) { L[q] = id; st.push(q); } } out.push({ id, x0, x1, y0, y1, n, w: x1 - x0 + 1, h: y1 - y0 + 1 }); } return { B: out, L }; }
  // one glyph → 14x20, height-filled, its own pixels only
  function glyph(im, L, ids, x0, x1, y0, y1, lo, hi, bright) { const g = new Float32Array(GW * GH), bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.min(GH / bh, GW / bw * 1.0001), sx = Math.min(GW / bw, GH / bh), ox = (GW - bw * sx) / 2; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const fx = x0 + (x + 0.5 - ox) / sx - 0.5, fy = y0 + (y + 0.5) * bh / GH - 0.5; if (fx < x0 - 0.6 || fx > x1 + 0.6) continue; let v = 0, c = 0; for (const [dx, dy] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const X = Math.round(fx + dx / sx), Y = Math.round(fy + dy * bh / GH); c++; if (X < x0 || X > x1 || Y < y0 || Y > y1) continue; const p = Y * im.w + X; let q = (im.d[p] - lo) / (hi - lo || 1); if (!bright) q = 1 - q; const id = L[p]; if (id && !ids.has(id)) q = 0; v += Math.max(0, Math.min(1, q)); } g[y * GW + x] = v / c; } return g; }
  function segment(im0, bright, cut) {
    const im = scale(im0), [t0, lo, hi] = otsu(im.d); if (hi - lo < 26) return null; const t = cut ? (bright ? lo + cut * (hi - lo) : hi - cut * (hi - lo)) : t0; const { B, L } = blobs(im, t, bright);
    const C = B.filter((b) => b.h >= HH * 0.3 && b.w >= 3 && b.w < b.h * 2.6 && b.n > 20); if (C.length < 2) return null;
    // the digits: the largest group of blobs that share a height and a baseline
    let best = null; for (const a of C) { const G = C.filter((b) => Math.abs(b.h - a.h) <= a.h * 0.16 && Math.abs(b.y1 - a.y1) <= a.h * 0.14); const sc = G.length * 1000 + a.h; if (!best || sc > best.sc) best = { sc, G, h: a.h, y0: a.y0, y1: a.y1 }; }
    const G = best.G.sort((a, b) => a.x0 - b.x0), dh = best.h; if (G.length > 9) return null;
    const dots = B.filter((b) => b.h <= dh * 0.4 && b.w <= dh * 0.4 && b.n >= 4 && b.h >= dh * 0.06 && b.y0 >= best.y0 - 2 && b.y1 <= best.y1 + 3);
    return { im, L, G, dh, dots, y0: best.y0, y1: best.y1, lo, hi, bright };
  }
  function digits(S) { // blobs → digits; a wide blob is tried whole and split in two
    const { im, L, G, dh } = S, out = []; for (const b of G) { const ids = new Set([b.id]), one = glyph(im, L, ids, b.x0, b.x1, b.y0, b.y1, S.lo, S.hi, S.bright); const c = N ? cls(one) : [0, 1]; if (b.w > dh * 0.62 && N) { let bx = -1, bv = 1e9; for (let x = b.x0 + Math.round(b.w * 0.33); x <= b.x0 + Math.round(b.w * 0.67); x++) { let n = 0; for (let y = b.y0; y <= b.y1; y++) if (L[y * im.w + x] === b.id) n++; if (n < bv) { bv = n; bx = x; } } const p = glyph(im, L, ids, b.x0, bx, b.y0, b.y1, S.lo, S.hi, S.bright), q = glyph(im, L, ids, bx + 1, b.x1, b.y0, b.y1, S.lo, S.hi, S.bright), cp = cls(p), cq = cls(q); if (cp[0] < 10 && cq[0] < 10 && Math.min(cp[1], cq[1]) > c[1] + (b.w < dh * 0.9 ? 0.25 : 0)) { out.push({ x0: b.x0, x1: bx, d: cp[0], c: cp[1] }, { x0: bx + 1, x1: b.x1, d: cq[0], c: cq[1] }); continue; } } out.push({ x0: b.x0, x1: b.x1, d: c[0], c: c[1], g: one }); } return out; }
  function parse(S) {
    const D = digits(S), { dots, dh, y0, y1 } = S; let best = null;
    const gaps = []; for (let i = -1; i < D.length - 1; i++) { const a = i < 0 ? D[0].x0 - dh * 0.6 : D[i].x1, b = D[i + 1].x0, H = dots.filter((q) => (q.x0 + q.x1) / 2 > a - 1 && (q.x0 + q.x1) / 2 < b + 1); const up = H.some((q) => (q.y0 + q.y1) / 2 < y0 + (y1 - y0) * 0.6), dn = H.some((q) => (q.y0 + q.y1) / 2 > y0 + (y1 - y0) * 0.62); gaps.push({ i, colon: up && dn, dot: dn && !up }); }
    const run = (a, b) => { let v = 0, c = 1; for (let k = a; k <= b; k++) { if (!D[k] || D[k].d > 9) return null; v = v * 10 + D[k].d; c = Math.min(c, D[k].c); if (k > a && D[k].x0 - D[k - 1].x1 > dh * 0.55) return null; } return [v, c]; };
    const put = (sec, c, a, b, full) => { if (c > 0.55 && (!best || c > best.c)) best = { sec, c, full: !!full, x0: D[a].x0, x1: D[b].x1, y0, y1, dh }; };
    for (const { i, colon, dot } of gaps) {
      if (colon) { const R = run(i + 1, i + 2); if (!R || R[0] > 59) continue; if (i < 0) { put(R[0], R[1] * 0.9, i + 1, i + 2); continue; } const two = i >= 1 ? run(i - 1, i) : null, one = run(i, i); if (two && D[i - 1].d === 1 && two[0] <= 15 && (two[0] < 15 || !R[0])) put(two[0] * 60 + R[0], Math.min(two[1], R[1]), i - 1, i + 2, 1); else if (one) put(one[0] * 60 + R[0], Math.min(one[1], R[1]), i, i + 2, 1); }
      else if (dot && i >= 0) { const L2 = i >= 1 ? run(i - 1, i) : run(i, i), T = run(i + 1, i + 1); if (L2 && T && L2[0] < 60) put(L2[0], Math.min(L2[1], T[1]) * 0.9, i, i + 1); }
    }
    return best;
  }
  function read(im, quick) { let b = null; for (const cut of quick ? [0] : [0, 0.66, 0.8]) { for (const br of [true, false]) { const S = segment(im, br, cut); if (!S) continue; const r = parse(S); if (r && (!b || r.c > b.c)) b = r; } if (b) return b; } return b; }
  // find clock-looking text anywhere in the scoreboard areas of a frame → [{ sec, votes, x, y, w, h }] in frame pixels, best first
  async function locate(fr, pause) {
    const H = [], W = fr.w, zone = [[0.5, 1], [0, 0.24]]; let n = 0;
    for (const f of [0.046, 0.062, 0.084]) { const h = Math.round(fr.h * f), w = Math.min(W, h * 5), sy = Math.max(2, Math.round(h * 0.2)), sx = Math.max(4, Math.round(h * 1.05)); if (h < 12) continue;
      for (const [a, b] of zone) for (let y = Math.round(fr.h * a); y + h <= fr.h * b; y += sy) for (let x = 0; x + w <= W; x += sx) {
        let lo = 255, hi = 0; for (let j = 2; j < h; j += 4) for (let i = 1; i < w; i += 3) { const v = fr.d[(y + j) * W + x + i]; if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo < 70) continue;
        if (pause && ++n % 60 === 0) await pause(); const c = new Uint8Array(w * h); for (let j = 0; j < h; j++) c.set(fr.d.subarray((y + j) * W + x, (y + j) * W + x + w), j * w);
        const r = read({ w, h, d: c }, true); if (!r || !r.full || r.c < 0.8 || r.sec > 900) continue; const k = h / HH; H.push({ sec: r.sec, x0: x + r.x0 * k, x1: x + r.x1 * k, y0: y + r.y0 * k, y1: y + r.y1 * k, dh: r.dh * k }); } }
    const out = []; for (const a of H) { const o = out.find((q) => q.sec === a.sec && Math.abs(q.x1 - a.x1) < a.dh * 0.5 && Math.abs(q.y0 - a.y0) < a.dh * 0.4); if (o) o.votes++; else out.push(Object.assign({ votes: 1 }, a)); }
    return out.sort((a, b) => b.votes - a.votes).slice(0, 8).map((o) => { const l = o.sec < 600 ? 0.95 : 0.3, x = Math.max(0, o.x0 - o.dh * l), y = Math.max(0, o.y0 - o.dh * 0.32); return { sec: o.sec, votes: o.votes, x, y, w: Math.min(W, o.x1 + o.dh * (o.sec < 600 ? 0.95 : 0.32)) - x, h: Math.min(fr.h, o.y1 + o.dh * 0.32) - y }; });
  }
  return { load, read, locate, segment, digits, glyph, get ready() { return !!N; } };
})();
if (typeof module !== 'undefined') module.exports = CLOCKR;
