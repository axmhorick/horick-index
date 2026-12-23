# 🎥 Full field, always (Dec 22): both sidelines stay in the picture everywhere the play is; the zoom is only ever the viewer's own pinch or double-tap
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
i = s.index("function frameOf(st) {"); j = s.index("function updateCam(st, t, fr) {"); s = s[:i] + s[j:]
i = s.index("  const df = CAM === 'def', fx ="); j = s.index("* ZM;\n", i) + len("* ZM;\n")
s = s[:i] + """  const df = CAM === 'def', z = clamp((ZM - 1) / 1.6, 0, 1), ly = lerp(26.67, follow[1], z), fx = df ? clamp(Math.max(st.los, follow[0]), 10, 112) : clamp(Math.max(st.los, follow[0] - 6), 4, 112), dn = df ? clamp(Math.max(...st.pl.filter((q) => q.side === 'D').map((q) => q.p0[0])) - st.los + 2, 9, 24) : Math.min(...st.pl.map((q) => q.p0[0])) - st.los - 3;   // dn: the nearest grass that matters (the deep safety, or the backfield)
  if (df) setCam([fx + 58, 40, lerp(26.67, ly, 0.7)], [lerp(fx - 4, follow[0] + 2, z), 0, ly]); else setCam([fx - 48, 40, lerp(26.67, ly, 0.7)], [lerp(fx + 14, follow[0] + 3, z), 0, ly]);
  { const c = [fx + dn - cam.pos[0], -cam.pos[1], 0], depth = c[0] * cam.f[0] + c[1] * cam.f[1]; cam.focal = Math.min(W * 0.485 / 26.67 * depth, H * 2.4) * ZM; }   // both sidelines fit at that distance
""" + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('full field ok')
s = open(p, encoding='utf-8').read(); a = s.index("function drawPlayer(it, st, t) {"); b = s.index("\nfunction drawBall(", a); F = s[a:b]
for x, y in (("top = proj(x, 2.0, y);", "top = proj(x, 2.0 * PS, y);"), ("0.4 * cam.focal / base[2])", "0.4 * PS * cam.focal / base[2])"), ("const P = (h) => proj(x, h, y);", "const P = (h) => proj(x, h * PS, y);")): assert F.count(x) == 1, x; F = F.replace(x, y)
s = s[:a] + "const PS = PHONE ? 1.65 : 1.4;   // players drawn a little bigger than life, so they read from the high camera\n" + F + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('sizes ok')
