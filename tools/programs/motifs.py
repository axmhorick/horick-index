# Cover illustrations for the bowl-season game programs: one hand-drawn scene per game.
# Each is SVG in a 560x250 box. Colors: bg (panel), p (paper/light), k (dark ink), a (accent), c (second accent).
def star(cx, cy, r, fill):
    import math
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append(f"{cx + rr * math.cos(ang):.1f},{cy + rr * math.sin(ang):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"></polygon>'

def palm(x, base, h, col, lean=0):
    top = (x + lean, base - h)
    fr = ''.join(f'<path d="M{top[0]} {top[1]} q{dx*0.5} {-18} {dx} {dy}" stroke="{col}" stroke-width="5" fill="none" stroke-linecap="round"></path>' for dx, dy in [(-46, 14), (-36, 30), (46, 14), (36, 30), (-10, 36), (14, -10)])
    return f'<path d="M{x} {base} Q{x + lean * 0.3} {base - h * 0.5} {top[0]} {top[1]}" stroke="{col}" stroke-width="7" fill="none" stroke-linecap="round"></path>' + fr

def waves(y, col, n=8, amp=8, sw=3):
    s = ''
    for row in range(3):
        yy = y + row * 16
        d = f'M0 {yy} ' + ' '.join(f'q17.5 {-amp} 35 0 t35 0' for _ in range(n))
        s += f'<path d="{d}" stroke="{col}" stroke-width="{sw}" fill="none"></path>'
    return s

def mountains(col, base=250, peaks=((0, 150), (90, 70), (170, 130), (260, 50), (350, 120), (440, 80), (560, 140))):
    pts = f'0,{base} ' + ' '.join(f'{x},{y}' for x, y in peaks) + f' 560,{base}'
    return f'<polygon points="{pts}" fill="{col}"></polygon>'

def bulbs(x1, y1, x2, y2, n, col):
    return ''.join(f'<circle cx="{x1 + (x2 - x1) * i / (n - 1):.1f}" cy="{y1 + (y2 - y1) * i / (n - 1):.1f}" r="4" fill="{col}"></circle>' for i in range(n))

M = {}

M['armynavy'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M{x} 0 q35 46 70 0" fill="{[a, p, c][i % 3]}"></path>' for i, x in enumerate(range(0, 560, 70)))
    + star(280, 135, 58, p)
    + f'<g stroke="{p}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M86 90 v120 M60 112 h52 M50 170 q36 52 72 0"></path><circle cx="86" cy="80" r="12"></circle></g>'
    + f'<g stroke="{p}" stroke-width="6" stroke-linecap="round"><path d="M430 210 L520 90 M520 210 L430 90"></path></g><g fill="{p}"><rect x="420" y="205" width="22" height="10" transform="rotate(-53 431 210)"></rect><rect x="508" y="205" width="22" height="10" transform="rotate(53 519 210)"></rect></g>'
)
M['veterans'] = lambda bg, p, k, a, c: (
    f'<path d="M70 240 V30" stroke="{p}" stroke-width="6"></path><circle cx="70" cy="26" r="7" fill="{c}"></circle>'
    + ''.join(f'<path d="M73 {40 + i * 18} q90 {-22 + i * 2} 180 0 t180 0 v18 q-90 22 -180 0 t-180 0 z" fill="{a if i % 2 == 0 else p}"></path>' for i in range(7))
    + f'<rect x="73" y="40" width="150" height="72" fill="{k}"></rect>'
    + ''.join(star(92 + (i % 5) * 28, 54 + (i // 5) * 22, 7, p) for i in range(15))
    + ''.join(star(470 + (i % 2) * 40, 190 + (i // 2) * 0, 12, c) for i in range(2))
)
M['friscoclassic'] = lambda bg, p, k, a, c: (
    f'<rect x="0" y="200" width="560" height="50" fill="{k}" opacity="0.35"></rect>' + star(280, 110, 92, p) + star(280, 110, 52, a)
    + ''.join(f'<path d="M{x} 200 v40" stroke="{p}" stroke-width="5"></path>' for x in range(20, 560, 70))
    + f'<path d="M0 212 L560 212 M0 228 L560 228" stroke="{p}" stroke-width="2" stroke-dasharray="10 6"></path>'
)
M['bocaraton'] = lambda bg, p, k, a, c: (
    f'<circle cx="400" cy="160" r="70" fill="{c}"></circle><rect x="0" y="170" width="560" height="80" fill="{bg}"></rect>' + waves(180, p, n=8)
    + palm(90, 230, 170, p, 20) + palm(150, 235, 120, p, -12)
    + f'<path d="M430 165 l40 -70 v70 z M474 165 l30 -48 v48 z" fill="{p}"></path><path d="M420 168 h95 l-12 12 h-72 z" fill="{a}"></path>'
)
M['gasparilla'] = lambda bg, p, k, a, c: (
    waves(200, p, n=8) + f'<path d="M150 190 h260 l-30 40 h-200 z" fill="{k}"></path>'
    + ''.join(f'<path d="M{x} 190 V{t}" stroke="{k}" stroke-width="6"></path><path d="M{x - 40} {t + 14} q40 -10 80 0 v{(190 - t) * 0.55} q-40 12 -80 0 z" fill="{p}"></path>' for x, t in [(210, 60), (290, 40), (360, 80)])
    + f'<path d="M290 40 l40 10 l-40 10 z" fill="{a}"></path>'
    + f'<g fill="{k}"><circle cx="290" cy="110" r="14"></circle></g><path d="M282 106 h4 M294 106 h4 M283 116 h14" stroke="{p}" stroke-width="3"></path>'
)
M['provo'] = lambda bg, p, k, a, c: (
    mountains(k, peaks=((0, 170), (70, 90), (150, 140), (240, 40), (330, 120), (420, 60), (500, 130), (560, 110)))
    + f'<path d="M218 74 L240 40 L262 74 l-11 -8 l-11 10 l-11 -10 z M400 92 L420 60 L440 92 l-10 -7 l-10 8 l-10 -8 z M55 112 L70 90 L85 112 l-8 -5 l-7 6 l-7 -6 z" fill="{p}"></path>'
    + ''.join(f'<path d="M{x} 250 l-16 0 l16 -46 l16 46 z" fill="{c}"></path>' for x in range(30, 560, 46))
    + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{p}"></circle>' for x, y in [(60, 30), (130, 60), (330, 30), (480, 28), (520, 70), (180, 20), (380, 18)])
)
M['knoxville'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="{x * 35}" y="{y * 35}" width="35" height="35" fill="{p if (x + y) % 2 == 0 else a}"></rect>' for x in range(16) for y in range(3))
    + f'<rect x="0" y="105" width="560" height="145" fill="{bg}"></rect>' + waves(200, p, n=8, amp=5, sw=2)
    + ''.join(f'<path d="M{x} 190 h{w} l-10 14 h-{w - 20} z" fill="{p}"></path><path d="M{x + 14} 190 v-20 h{w * 0.4} v20" fill="{c}"></path>' for x, w in [(40, 90), (180, 70), (300, 100), (450, 70)])
)
M['austin'] = lambda bg, p, k, a, c: (
    f'<g fill="{k}"><rect x="250" y="70" width="60" height="140"></rect><rect x="240" y="60" width="80" height="14"></rect><rect x="262" y="34" width="36" height="28"></rect><path d="M262 34 l18 -26 l18 26 z"></path><rect x="120" y="150" width="110" height="60"></rect><rect x="330" y="150" width="110" height="60"></rect></g>'
    + ''.join(f'<rect x="{x}" y="{y}" width="6" height="10" fill="{c}"></rect>' for x in range(262, 300, 12) for y in range(84, 200, 20))
    + f'<rect x="0" y="210" width="560" height="40" fill="{k}"></rect>' + ''.join(f'<path d="M{x} 250 a30 26 0 0 1 60 0" fill="{bg}"></path>' for x in range(10, 560, 78))
    + ''.join(f'<path d="M{x} {y} q6 -6 12 0 q6 -6 12 0 q-6 3 -12 0 q-6 3 -12 0" fill="{p}"></path>' for x, y in [(60, 40), (100, 70), (150, 30), (380, 50), (430, 30), (470, 80), (500, 45), (190, 90), (340, 95)])
)
M['miami'] = lambda bg, p, k, a, c: (
    f'<circle cx="280" cy="200" r="130" fill="{c}"></circle>' + ''.join(f'<rect x="140" y="{y}" width="280" height="{6 + i * 2}" fill="{bg}"></rect>' for i, y in enumerate(range(110, 200, 18)))
    + f'<rect x="0" y="200" width="560" height="50" fill="{k}"></rect>' + waves(214, p, n=8, amp=5, sw=2)
    + palm(70, 220, 160, k, 18) + palm(490, 220, 140, k, -18)
    + f'<g stroke="{a}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M390 200 v-48 q0 -20 -14 -30 q-12 -9 -4 -24 q10 -12 22 0"></path></g><ellipse cx="380" cy="136" rx="26" ry="16" fill="{a}"></ellipse>'
)
M['myrtle'] = lambda bg, p, k, a, c: (
    f'<g stroke="{p}" stroke-width="3" fill="none"><circle cx="380" cy="110" r="90"></circle><circle cx="380" cy="110" r="10"></circle>'
    + ''.join(f'<path d="M380 110 L{380 + 90 * __import__("math").cos(i * 0.5236):.1f} {110 + 90 * __import__("math").sin(i * 0.5236):.1f}"></path>' for i in range(12)) + '</g>'
    + ''.join(f'<rect x="{380 + 90 * __import__("math").cos(i * 0.5236) - 9:.1f}" y="{110 + 90 * __import__("math").sin(i * 0.5236) - 7:.1f}" width="18" height="14" rx="4" fill="{a if i % 2 else c}"></rect>' for i in range(12))
    + f'<path d="M340 250 L380 110 L420 250" stroke="{p}" stroke-width="5" fill="none"></path><rect x="0" y="215" width="560" height="35" fill="{c}"></rect>'
    + f'<path d="M110 215 V120" stroke="{p}" stroke-width="4"></path><path d="M40 130 q70 -60 140 0 z" fill="{a}"></path><path d="M75 130 q35 -60 70 0" fill="{p}"></path>'
)
M['potato'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M0 {y} H560" stroke="{p}" stroke-width="2" opacity="0.5"></path>' for y in range(20, 250, 34))
    + mountains(k, base=250, peaks=((0, 200), (80, 150), (160, 185), (420, 185), (500, 140), (560, 190)))
    + f'<ellipse cx="280" cy="130" rx="150" ry="88" fill="{c}" transform="rotate(-8 280 130)"></ellipse>'
    + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" fill="{k}" opacity="0.55"></ellipse>' for x, y in [(200, 100), (250, 160), (320, 90), (360, 150), (290, 120), (190, 150)])
    + f'<path d="M150 40 l20 -16 M410 40 l-20 -16 M280 20 v-16" stroke="{p}" stroke-width="4" stroke-linecap="round"></path>'
)
M['garita'] = lambda bg, p, k, a, c: (
    waves(200, p, n=8, amp=6) + f'<rect x="0" y="150" width="360" height="50" fill="{c}"></rect>'
    + ''.join(f'<rect x="{x}" y="138" width="24" height="14" fill="{c}"></rect>' for x in range(0, 360, 40))
    + f'<g fill="{p}"><rect x="200" y="70" width="70" height="82"></rect><path d="M192 72 h86 q-43 -60 -86 0 z"></path><circle cx="235" cy="20" r="7"></circle><rect x="226" y="148" width="18" height="12" fill="{k}"></rect></g><rect x="222" y="92" width="26" height="40" rx="13" fill="{k}"></rect>'
    + f'<circle cx="470" cy="80" r="40" fill="{a}"></circle>'
)
M['ribbon'] = lambda bg, p, k, a, c: (
    ''.join(star(x, y, 9, p) for x, y in [(70, 50), (130, 190), (450, 60), (500, 180), (90, 120), (470, 120)])
    + f'<path d="M280 40 c-60 0 -60 70 -10 110 L200 240 h40 L280 175 L320 240 h40 L290 150 c50 -40 50 -110 -10 -110 z" fill="{a}"></path><path d="M280 62 c-30 0 -30 40 0 70 c30 -30 30 -70 0 -70 z" fill="{bg}"></path>'
    + f'<circle cx="160" cy="70" r="26" fill="{c}"></circle><circle cx="400" cy="200" r="22" fill="{c}"></circle>'
)
M['fireworks'] = lambda bg, p, k, a, c: (
    ''.join(''.join(f'<path d="M{cx} {cy} l{r * __import__("math").cos(i * 0.5236):.1f} {r * __import__("math").sin(i * 0.5236):.1f}" stroke="{col}" stroke-width="3" stroke-linecap="round"></path>' for i in range(12)) for cx, cy, r, col in [(140, 80, 55, a), (300, 60, 45, p), (440, 95, 60, c), (230, 130, 30, c)])
    + f'<path d="M0 220 Q280 150 560 220" stroke="{p}" stroke-width="6" fill="none"></path>' + ''.join(f'<path d="M{x} {220 - 70 * (1 - ((x - 280) / 280) ** 2):.0f} V230" stroke="{p}" stroke-width="3"></path>' for x in range(40, 560, 40))
    + f'<rect x="0" y="228" width="560" height="22" fill="{k}"></rect>'
)
M['nola'] = lambda bg, p, k, a, c: (
    f'<rect x="40" y="40" width="300" height="10" fill="{p}"></rect><rect x="40" y="150" width="300" height="10" fill="{p}"></rect>'
    + ''.join(f'<g stroke="{p}" stroke-width="3" fill="none"><path d="M{x} 50 V150"></path><circle cx="{x + 18}" cy="78" r="12"></circle><circle cx="{x + 18}" cy="122" r="12"></circle><path d="M{x + 6} 100 h24"></path></g>' for x in range(40, 340, 36))
    + f'<path d="M40 160 V250 M340 160 V250" stroke="{p}" stroke-width="8"></path>'
    + f'<g fill="{a}"><path d="M390 150 h90 l50 -30 v80 l-50 -30 h-90 z"></path><rect x="400" y="132" width="6" height="18"></rect><rect x="418" y="132" width="6" height="18"></rect><rect x="436" y="132" width="6" height="18"></rect></g>'
    + ''.join(f'<g fill="{c}"><ellipse cx="{x}" cy="{y}" rx="8" ry="6"></ellipse><rect x="{x + 6}" y="{y - 26}" width="3" height="26"></rect></g>' for x, y in [(420, 80), (470, 60), (515, 90)])
)
M['jets'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M0 {y + 6} L{x - 10} {y + 6}" stroke="{col}" stroke-width="10" opacity="0.85"></path><path d="M{x} {y} l-40 -6 l-26 -26 h-12 l14 30 l-40 2 l-10 -12 h-8 l6 18 l-6 18 h8 l10 -12 l40 2 l-14 30 h12 l26 -26 l40 -6 z" fill="{p}"></path>' for x, y, col in [(440, 70, a), (520, 130, p), (440, 190, c)])
)
M['poinsettia'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M280 125 q{40 * __import__("math").cos(i * 0.785 + 0.39):.1f} {40 * __import__("math").sin(i * 0.785 + 0.39):.1f} {110 * __import__("math").cos(i * 0.785):.1f} {100 * __import__("math").sin(i * 0.785):.1f} q{-20 * __import__("math").cos(i * 0.785 - 0.5):.1f} {-10:.1f} {-110 * __import__("math").cos(i * 0.785):.1f} {-100 * __import__("math").sin(i * 0.785):.1f}" fill="{a}" stroke="{k}" stroke-width="2"></path>' for i in range(8))
    + ''.join(f'<circle cx="{280 + 10 * __import__("math").cos(i)}" cy="{125 + 10 * __import__("math").sin(i)}" r="5" fill="{c}"></circle>' for i in range(6))
    + f'<path d="M40 250 q40 -70 110 -60 q-40 30 -110 60 z M520 250 q-40 -70 -110 -60 q40 30 110 60 z" fill="{p}"></path>'
)
M['boots'] = lambda bg, p, k, a, c: (
    ''.join(f'<g transform="translate({x} 30)"><path d="M0 0 h70 v120 q0 20 30 26 l60 10 q20 6 20 24 v10 h-180 z" fill="{col}"></path><path d="M10 30 q25 20 50 0 M10 60 q25 20 50 0" stroke="{k}" stroke-width="3" fill="none"></path><circle cx="-8" cy="175" r="14" fill="none" stroke="{p}" stroke-width="3"></circle></g>' for x, col in [(70, a), (300, c)])
    + star(500, 60, 26, p) + star(250, 40, 14, p)
)
M['balloons'] = lambda bg, p, k, a, c: (
    f'<path d="M0 250 V200 h120 v-30 h90 v30 h40 V250 z M320 250 V180 h70 v-24 h110 v24 h60 V250 z" fill="{k}"></path>'
    + ''.join(f'<g><path d="M{x} {y} c-{r} 0 -{r} {r * 1.2} 0 {r * 1.9} c{r} -{r * 0.7} {r} -{r * 1.9} 0 -{r * 1.9} z" fill="{col}"></path><path d="M{x} {y} v{r * 1.9}" stroke="{k}" stroke-width="2"></path><path d="M{x - r * 0.25} {y + r * 1.9} l{r * 0.1} {r * 0.45} h{r * 0.3} l{r * 0.1} -{r * 0.45}" stroke="{p}" stroke-width="2" fill="none"></path><rect x="{x - r * 0.15}" y="{y + r * 2.33}" width="{r * 0.3}" height="{r * 0.22}" fill="{p}"></rect></g>' for x, y, r, col in [(140, 30, 52, a), (300, 60, 38, c), (420, 18, 46, p), (520, 90, 26, a)])
)
M['hawaii'] = lambda bg, p, k, a, c: (
    f'<path d="M0 170 L120 120 L170 90 L230 110 L300 150 L560 170 V250 H0 z" fill="{k}"></path>'
    + f'<path d="M560 250 V160 q-120 -40 -200 30 q60 -40 110 10 q-50 -20 -80 30 z" fill="{p}"></path>' + waves(212, p, n=6, amp=6)
    + ''.join(f'<ellipse cx="{x}" cy="150" rx="13" ry="72" fill="{col}" transform="rotate({rot} {x} 150)"></ellipse>' for x, col, rot in [(70, a, -10), (110, c, 4), (150, p, 14)])
    + f'<circle cx="460" cy="60" r="34" fill="{c}"></circle>'
)
M['pinstripe'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M{x} 0 V250" stroke="{p}" stroke-width="2" opacity="0.4"></path>' for x in range(14, 560, 28))
    + f'<rect x="0" y="20" width="560" height="14" fill="{p}"></rect>'
    + ''.join(f'<path d="M{x} 34 v50 q28 -40 56 0 v-50 z" fill="{p}"></path>' for x in range(0, 560, 56))
    + f'<rect x="0" y="180" width="560" height="70" fill="{k}"></rect>'
    + f'<g fill="none" stroke="{p}" stroke-width="5"><path d="M250 230 L280 200 L310 230 L280 260 z"></path></g>' + ''.join(f'<circle cx="{x}" cy="208" r="4" fill="{c}"></circle>' for x in range(40, 560, 30))
)
M['mayo'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{250 - y}" fill="{k}"></rect>' for x, y, w in [(20, 140, 40), (64, 100, 36), (104, 160, 50), (390, 70, 46), (440, 120, 40), (484, 150, 56)])
    + f'<path d="M402 70 l10 -30 l10 30" fill="{k}"></path>'
    + f'<rect x="185" y="70" width="190" height="170" rx="26" fill="{p}"></rect><rect x="200" y="40" width="160" height="38" rx="8" fill="{a}"></rect><rect x="205" y="120" width="150" height="70" fill="{c}"></rect>'
    + f'<text x="280" y="167" text-anchor="middle" font-family="Alfa Slab One, serif" font-size="34" fill="{p}">MAYO</text>'
)
M['mardigras'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M0 {y} Q140 {y + 40} 280 {y} T560 {y}" stroke="{col}" stroke-width="7" stroke-dasharray="1 12" stroke-linecap="round" fill="none"></path>' for y, col in [(30, a), (52, c), (74, p)])
    + f'<g><path d="M120 130 q80 -40 160 0 q-10 60 -80 60 q-70 0 -80 -60 z" fill="{a}"></path><path d="M300 130 q60 -50 120 0" stroke="{c}" stroke-width="10" fill="none"></path></g>'
    + f'<ellipse cx="170" cy="140" rx="18" ry="10" fill="{bg}"></ellipse><ellipse cx="230" cy="140" rx="18" ry="10" fill="{bg}"></ellipse>'
    + f'<path d="M280 128 q60 -30 120 0 q-10 50 -60 50 q-50 0 -60 -50 z" fill="{c}"></path><ellipse cx="318" cy="136" rx="14" ry="8" fill="{bg}"></ellipse><ellipse cx="362" cy="136" rx="14" ry="8" fill="{bg}"></ellipse>'
    + f'<path d="M410 128 l40 -60 M418 132 l60 -40 M414 130 l58 -14" stroke="{p}" stroke-width="5" stroke-linecap="round"></path>'
)
M['cactus'] = lambda bg, p, k, a, c: (
    f'<circle cx="280" cy="200" r="120" fill="{c}"></circle><rect x="0" y="200" width="560" height="50" fill="{k}"></rect>'
    + ''.join(f'<g fill="{col}"><rect x="{x}" y="{y}" width="{w}" height="{230 - y}" rx="{w / 2}"></rect><path d="M{x} {y + 70} h-{w * 0.9} a{w / 2} {w / 2} 0 0 1 -{w / 2} -{w / 2} v-40 a{w / 2} {w / 2} 0 0 1 {w} 0 v20 h{w * 0.4} z"></path><path d="M{x + w} {y + 50} h{w * 0.9} v-34 a{w / 2} {w / 2} 0 0 1 {w} 0 v40 a{w / 2} {w / 2} 0 0 1 -{w / 2} {w / 2} h-{w * 1.4} z"></path></g>' for x, y, w, col in [(110, 60, 32, k), (400, 100, 24, k), (270, 140, 16, a)])
)
M['annapolis'] = lambda bg, p, k, a, c: (
    f'<g fill="{k}"><rect x="200" y="110" width="160" height="80"></rect><path d="M220 110 a60 60 0 0 1 120 0 z"></path><rect x="270" y="30" width="20" height="24"></rect><path d="M262 30 l18 -24 l18 24 z"></path></g>'
    + waves(196, p, n=8, amp=5, sw=2) + ''.join(f'<path d="M{x} {y} V{y - h} L{x + h * 0.6} {y - 6} z" fill="{col}"></path><path d="M{x - 6} {y - h * 0.8} L{x - h * 0.4} {y - 6} H{x - 6} z" fill="{p}"></path><path d="M{x - 30} {y} h70 l-10 10 h-52 z" fill="{k}"></path>' for x, y, h, col in [(90, 210, 90, p), (470, 220, 110, a), (400, 232, 60, c)])
)
M['holiday'] = lambda bg, p, k, a, c: (
    f'<path d="M0 30 Q140 80 280 30 T560 30" stroke="{k}" stroke-width="3" fill="none"></path>'
    + ''.join(f'<ellipse cx="{x}" cy="{30 + 26 * (1 - abs(((x % 280) - 140) / 140)) ** 0.8:.0f}" rx="6" ry="9" fill="{[a, c, p][i % 3]}"></ellipse>' for i, x in enumerate(range(20, 560, 30)))
    + palm(130, 250, 170, p, 16) + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"></circle><rect x="{x - 5}" y="{y - r - 8}" width="10" height="8" fill="{p}"></rect>' for x, y, r, col in [(330, 150, 34, a), (420, 180, 26, c), (490, 140, 30, p)])
)
M['iron'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="{x}" y="{y}" width="26" height="{250 - y}" fill="{k}"></rect><path d="M{x + 13} {y} q20 -30 0 -60 q-20 -30 10 -60" stroke="{p}" stroke-width="8" fill="none" opacity="0.5" stroke-linecap="round"></path>' for x, y in [(40, 90), (100, 120), (460, 100), (510, 130)])
    + f'<path d="M180 150 h220 q0 34 -50 40 v20 h30 v40 h-180 v-40 h30 v-20 q-50 -10 -50 -40 z" fill="{p}"></path>'
    + f'<path d="M290 140 L340 40" stroke="{a}" stroke-width="12" stroke-linecap="round"></path><rect x="310" y="20" width="70" height="34" rx="6" fill="{a}" transform="rotate(25 345 37)"></rect>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{c}"></circle>' for x, y in [(250, 120), (230, 100), (270, 96), (210, 130), (360, 110)])
)
M['toaster'] = lambda bg, p, k, a, c: (
    f'<rect x="170" y="110" width="220" height="120" rx="40" fill="{p}"></rect><rect x="200" y="96" width="70" height="20" rx="6" fill="{k}"></rect><rect x="290" y="96" width="70" height="20" rx="6" fill="{k}"></rect>'
    + f'<g transform="rotate(-8 235 70)"><rect x="200" y="20" width="70" height="90" rx="6" fill="{c}"></rect><rect x="210" y="30" width="50" height="70" rx="4" fill="{a}"></rect></g>'
    + f'<g transform="rotate(10 325 60)"><rect x="290" y="10" width="70" height="90" rx="6" fill="{c}"></rect><rect x="300" y="20" width="50" height="70" rx="4" fill="{a}"></rect></g>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{p}"></circle>' for x, y in [(222, 48), (238, 60), (318, 38), (334, 54), (246, 82), (326, 70)])
    + f'<rect x="392" y="150" width="20" height="10" rx="4" fill="{k}"></rect><path d="M130 60 l20 10 M120 100 h24 M430 60 l-20 10 M440 100 h-24" stroke="{p}" stroke-width="4" stroke-linecap="round"></path>'
)
M['alamo'] = lambda bg, p, k, a, c: (
    f'<path d="M110 250 V120 H210 Q230 70 250 60 Q260 30 280 24 Q300 30 310 60 Q330 70 350 120 H450 V250 z" fill="{p}"></path>'
    + f'<path d="M250 250 V170 a30 30 0 0 1 60 0 V250 z" fill="{k}"></path>'
    + ''.join(f'<rect x="{x}" y="{y}" width="20" height="34" rx="10" fill="{k}"></rect>' for x, y in [(170, 160), (370, 160), (270, 100)])
    + ''.join(f'<rect x="{x}" y="130" width="10" height="120" fill="{bg}" opacity="0.25"></rect>' for x in (225, 325))
    + f'<rect x="0" y="236" width="560" height="14" fill="{k}"></rect>' + star(470, 60, 22, c)
)
M['gator'] = lambda bg, p, k, a, c: (
    f'<rect x="0" y="170" width="560" height="80" fill="{k}" opacity="0.35"></rect>' + waves(186, p, n=8, amp=5, sw=2)
    + f'<path d="M60 170 q40 -40 120 -36 h220 l90 18 l-80 2 l70 14 q-30 8 -100 4 h-220 q-90 0 -120 -2 z" fill="{a}"></path>'
    + ''.join(f'<path d="M{x} 136 l8 -14 l8 14 z" fill="{a}"></path>' for x in range(150, 400, 26))
    + f'<circle cx="400" cy="134" r="7" fill="{p}"></circle><circle cx="402" cy="134" r="3" fill="{k}"></circle>'
    + ''.join(f'<path d="M{x} 250 V{y}" stroke="{c}" stroke-width="5"></path><ellipse cx="{x}" cy="{y}" rx="6" ry="16" fill="{c}"></ellipse>' for x, y in [(30, 120), (50, 140), (510, 130), (530, 110)])
)
M['guitar'] = lambda bg, p, k, a, c: (
    f'<g transform="rotate(-28 280 140)"><path d="M150 140 c0 -50 60 -60 80 -40 c20 -20 80 -10 80 40 c0 50 -60 60 -80 40 c-20 20 -80 10 -80 -40 z" fill="{a}"></path><circle cx="240" cy="140" r="20" fill="{k}"></circle><rect x="300" y="132" width="200" height="16" fill="{k}"></rect><rect x="490" y="124" width="40" height="32" rx="6" fill="{k}"></rect>'
    + ''.join(f'<path d="M180 {134 + i * 4} H520" stroke="{p}" stroke-width="1"></path>' for i in range(4)) + '</g>'
    + ''.join(f'<g fill="{p}"><ellipse cx="{x}" cy="{y}" rx="10" ry="7"></ellipse><rect x="{x + 7}" y="{y - 34}" width="3" height="34"></rect></g>' for x, y in [(70, 70), (110, 50), (440, 200), (480, 180)])
)
M['skyway'] = lambda bg, p, k, a, c: (
    waves(210, p, n=8, amp=5, sw=2) + f'<path d="M0 190 Q280 150 560 190" stroke="{p}" stroke-width="8" fill="none"></path>'
    + ''.join(f'<path d="M{x} 40 V200" stroke="{a}" stroke-width="10"></path>' + ''.join(f'<path d="M{x} {50 + i * 12} L{x + s * (30 + i * 22)} {176 - abs(x + s * (30 + i * 22) - 280) * 0.06:.0f}" stroke="{c}" stroke-width="2"></path>' for i in range(7) for s in (-1, 1)) for x in (220, 340))
    + f'<path d="M470 80 q20 -16 40 0 q-20 -6 -40 0 M60 70 q14 -10 28 0" stroke="{p}" stroke-width="4" fill="none"></path>'
)
M['sun'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M280 160 L{280 + 300 * __import__("math").cos(3.1416 + i * 0.2618):.0f} {160 + 300 * __import__("math").sin(3.1416 + i * 0.2618):.0f}" stroke="{c}" stroke-width="10"></path>' for i in range(13))
    + f'<circle cx="280" cy="160" r="90" fill="{a}"></circle>'
    + mountains(k, base=250, peaks=((0, 190), (100, 150), (180, 175), (260, 120), (330, 165), (430, 130), (560, 180)))
    + f'<path d="M0 236 Q140 220 280 236 T560 232" stroke="{p}" stroke-width="5" fill="none"></path>'
)
M['vegas'] = lambda bg, p, k, a, c: (
    f'<rect x="150" y="20" width="260" height="130" rx="14" fill="{k}" stroke="{a}" stroke-width="6"></rect>' + bulbs(165, 32, 395, 32, 15, c) + bulbs(165, 138, 395, 138, 15, c)
    + f'<text x="280" y="102" text-anchor="middle" font-family="Monoton, cursive" font-size="44" fill="{a}">WELCOME</text><path d="M280 150 V240" stroke="{p}" stroke-width="10"></path>'
    + f'<g transform="rotate(-14 90 180)"><rect x="50" y="140" width="80" height="80" rx="12" fill="{p}"></rect>' + ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{k}"></circle>' for x, y in [(70, 160), (90, 180), (110, 200)]) + '</g>'
    + f'<g transform="rotate(12 470 180)"><rect x="430" y="130" width="80" height="110" rx="8" fill="{p}"></rect><text x="470" y="200" text-anchor="middle" font-family="Georgia, serif" font-size="46" font-weight="700" fill="{a}">A</text></g>'
)
M['rocket'] = lambda bg, p, k, a, c: (
    ''.join(star(x, y, 6, p) for x, y in [(60, 40), (120, 90), (440, 30), (500, 110), (80, 160), (470, 170), (190, 30), (380, 70)])
    + f'<path d="M280 10 q34 40 34 120 v50 h-68 v-50 q0 -80 34 -120 z" fill="{p}"></path><circle cx="280" cy="90" r="14" fill="{bg}" stroke="{k}" stroke-width="4"></circle>'
    + f'<path d="M246 140 l-30 50 h30 z M314 140 l30 50 h-30 z" fill="{a}"></path><path d="M256 180 q24 80 24 70 q0 10 24 -70 z" fill="{c}"></path>'
    + f'<rect x="0" y="232" width="560" height="18" fill="{k}"></rect>'
)
M['oranges'] = lambda bg, p, k, a, c: (
    f'<rect x="120" y="150" width="320" height="100" fill="{k}"></rect>' + ''.join(f'<path d="M120 {y} H440" stroke="{bg}" stroke-width="4"></path>' for y in (180, 214))
    + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{a}"></circle><path d="M{x} {y - r} q14 -16 30 -10 q-14 12 -30 10 z" fill="{c}"></path>' for x, y, r in [(170, 120, 42), (260, 104, 52), (360, 118, 46), (440, 140, 34), (90, 160, 30)])
    + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{p}"></circle>' for x, y in [(160, 106), (250, 86), (352, 102)])
)
M['firehouse'] = lambda bg, p, k, a, c: (
    f'<path d="M150 200 q0 -120 130 -120 q130 0 130 120 h40 v20 h-340 v-20 z" fill="{a}"></path><path d="M280 80 v120" stroke="{k}" stroke-width="10"></path><rect x="240" y="110" width="80" height="70" rx="8" fill="{p}"></rect>'
    + f'<text x="280" y="160" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="34" fill="{k}">1</text>'
    + f'<g stroke="{p}" stroke-width="5"><path d="M20 240 L140 40 M60 240 L180 40"></path>' + ''.join(f'<path d="M{20 + i * 12} {240 - i * 20} h40"></path>' for i in range(10)) + '</g>'
    + f'<rect x="470" y="40" width="50" height="24" rx="10" fill="{c}"></rect><path d="M455 30 l-14 -12 M535 30 l14 -12 M495 20 v-16" stroke="{c}" stroke-width="4" stroke-linecap="round"></path>'
)
M['tucson'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="0" y="{y}" width="560" height="{h}" fill="{col}"></rect>' for y, h, col in [(70, 30, a), (110, 22, c), (140, 16, p)])
    + mountains(k, base=250, peaks=((0, 180), (90, 120), (160, 150), (230, 110), (320, 150), (420, 100), (560, 160)))
    + f'<path d="M216 140 l14 -26 l14 26 z M222 132 h16" stroke="{p}" stroke-width="3" fill="none"></path>'
    + ''.join(f'<path d="M{x} 250 q{-10 + i * 5} -60 {-24 + i * 12} -110" stroke="{p}" stroke-width="3" fill="none"></path>' for x in (470, 490) for i in range(5))
)
M['liberty'] = lambda bg, p, k, a, c: (
    f'<path d="M280 30 v10 M200 60 h160" stroke="{k}" stroke-width="10"></path><path d="M240 70 q-4 -12 40 -12 q44 0 40 12 q6 60 30 110 h-140 q24 -50 30 -110 z" fill="{a}"></path>'
    + f'<path d="M262 120 l10 20 l-6 14 l8 18" stroke="{k}" stroke-width="3" fill="none"></path><ellipse cx="280" cy="186" rx="16" ry="8" fill="{k}"></ellipse>'
    + waves(214, p, n=8, amp=4, sw=2)
    + f'<g fill="{p}"><rect x="400" y="170" width="130" height="34" rx="4"></rect><rect x="420" y="146" width="90" height="26"></rect><rect x="440" y="110" width="10" height="36"></rect><rect x="470" y="110" width="10" height="36"></rect></g><circle cx="410" cy="188" r="20" fill="{c}"></circle>'
)
M['coqui'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M{x} 250 q{s * 30} -90 {s * 100} -140 q{-s * 40} 50 {-s * 100} 140 z" fill="{col}"></path>' for x, s, col in [(0, 1, k), (60, 1, c), (560, -1, k), (500, -1, c), (120, 1, k)])
    + f'<ellipse cx="300" cy="150" rx="70" ry="44" fill="{a}"></ellipse><circle cx="260" cy="112" r="18" fill="{a}"></circle><circle cx="320" cy="108" r="18" fill="{a}"></circle><circle cx="262" cy="110" r="8" fill="{k}"></circle><circle cx="318" cy="106" r="8" fill="{k}"></circle>'
    + f'<path d="M240 180 q-30 10 -40 30 M360 180 q30 10 40 30 M270 140 q30 14 60 0" stroke="{k}" stroke-width="4" fill="none" stroke-linecap="round"></path>'
    + f'<text x="440" y="80" font-family="Georgia, serif" font-style="italic" font-size="30" fill="{p}">co-quí!</text>'
)

M['poinsettia'] = lambda bg, p, k, a, c: (
    ''.join(f'<ellipse cx="280" cy="64" rx="22" ry="62" fill="{p}" opacity="0.9" transform="rotate({i * 45 + 22} 280 125)"></ellipse>' for i in range(8))
    + ''.join(f'<ellipse cx="280" cy="58" rx="26" ry="66" fill="{a}" transform="rotate({i * 45} 280 125)"></ellipse>' for i in range(8))
    + ''.join(f'<ellipse cx="280" cy="92" rx="14" ry="34" fill="{a}" stroke="{k}" stroke-width="1.5" transform="rotate({i * 60 + 30} 280 125)"></ellipse>' for i in range(6))
    + ''.join(f'<circle cx="{280 + 9 * __import__("math").cos(i * 1.047):.1f}" cy="{125 + 9 * __import__("math").sin(i * 1.047):.1f}" r="5" fill="{c}"></circle>' for i in range(6))
    + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{p}"></circle>' for x, y in [(60, 40), (110, 200), (470, 50), (510, 190), (90, 120), (480, 120)])
)
M['pinstripe'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M{x} 0 V250" stroke="{p}" stroke-width="2" opacity="0.28"></path>' for x in range(14, 560, 28))
    + f'<rect x="0" y="16" width="560" height="16" fill="{p}"></rect>'
    + ''.join(f'<path d="M{x} 32 h40 v12 q-20 46 -40 46 z M{x + 40} 32 v12 q20 46 40 46 v-58 z" fill="{p}"></path>' for x in range(0, 560, 80))
    + f'<path d="M0 200 q280 -40 560 0 V250 H0 z" fill="{c}" opacity="0.35"></path><path d="M0 214 q280 -30 560 0 V250 H0 z" fill="{k}"></path>'
    + f'<path d="M280 180 l50 34 l-50 34 l-50 -34 z" fill="none" stroke="{p}" stroke-width="4"></path>'
    + ''.join(f'<g fill="{p}"><rect x="{x}" y="118" width="40" height="26"></rect>' + ''.join(f'<circle cx="{x + 7 + 13 * (j % 3)}" cy="{124 + 13 * (j // 3)}" r="4" fill="{bg}"></circle>' for j in range(6)) + f'<rect x="{x + 17}" y="144" width="6" height="74"></rect></g>' for x in (40, 480))
)
M['tucson'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="0" y="{y}" width="560" height="{h}" fill="{col}"></rect>' for y, h, col in [(70, 30, a), (110, 22, c), (140, 16, p)])
    + mountains(k, base=250, peaks=((0, 180), (90, 120), (160, 150), (230, 110), (320, 150), (420, 100), (560, 160)))
    + ''.join(f'<path d="M{x} 250 q{(i - 3) * 9} -70 {(i - 3) * 22} -{100 + (i % 2) * 20}" stroke="{p}" stroke-width="3" fill="none" stroke-linecap="round"></path>' for x in (470,) for i in range(7))
    + ''.join(f'<circle cx="{470 + (i - 3) * 22}" cy="{150 - (i % 2) * 20}" r="4" fill="{a}"></circle>' for i in range(7))
)

M['fenway'] = lambda bg, p, k, a, c: (
    f'<g fill="none" stroke="{p}" stroke-width="2.5" stroke-linecap="round"><path d="M60 120 V52 M44 52 h32 v-26 h-32 z M48 34 h24 M48 42 h24"></path><path d="M500 120 V52 M484 52 h32 v-26 h-32 z M488 34 h24 M488 42 h24"></path></g>'
    + f'<path d="M190 80 l70 -16 v32 z M300 64 l70 16 l-70 16 z" fill="{p}"></path><path d="M260 64 V118 M300 64 V118" stroke="{p}" stroke-width="2.5"></path>'
    + f'<rect x="40" y="126" width="480" height="108" fill="#12241B" stroke="{p}" stroke-width="3"></rect>'
    + ''.join(f'<text x="{x}" y="146" fill="{c if t == "FINAL" else p}" font-family="Oswald, sans-serif" font-weight="700" font-size="13" text-anchor="middle">{t}</text>' for x, t in [(110, 'TEAM'), (232, '1'), (290, '2'), (348, '3'), (406, '4'), (470, 'FINAL')])
    + ''.join(f'<rect x="56" y="{y}" width="120" height="36" fill="{col}"></rect><text x="66" y="{y + 28}" fill="{p}" font-family="Oswald, sans-serif" font-weight="700" font-size="28">{t}</text>' + ''.join(f'<rect x="{x}" y="{y}" width="46" height="36" fill="{p}"></rect>' for x in (209, 267, 325, 383, 441)) for y, col, t in [(152, '#450084', 'JMU'), (192, '#003594', 'PITT')])
)
M['rose'] = lambda bg, p, k, a, c: (
    mountains(k, base=250, peaks=((0, 190), (80, 130), (170, 160), (250, 100), (330, 150), (430, 110), (560, 170)))
    + ''.join(f'<circle cx="{280 + r * 0.55 * __import__("math").cos(i * 0.9 + r):.1f}" cy="{120 + r * 0.55 * __import__("math").sin(i * 0.9 + r):.1f}" r="{r}" fill="{a if i % 2 else c}" stroke="{k}" stroke-width="2"></circle>' for r in (52, 38, 26, 14) for i in range(5))
    + f'<path d="M250 178 q-60 10 -90 50 q50 -10 90 -50 z M310 178 q60 10 90 50 q-50 -10 -90 -50 z" fill="#2f6b3a"></path>'
)
M['sugar'] = lambda bg, p, k, a, c: (
    f'<path d="M80 250 V190 Q280 60 480 190 V250 z" fill="{p}"></path>' + ''.join(f'<path d="M{80 + i * 40} {190 - (1 - ((i * 40 - 200) / 200) ** 2) * 100:.0f} V250" stroke="{bg}" stroke-width="2" opacity="0.4"></path>' for i in range(11))
    + f'<path d="M80 190 H480" stroke="{k}" stroke-width="6"></path>'
    + ''.join(f'<g transform="translate({x} {y}) rotate({rt})"><rect x="0" y="0" width="34" height="34" fill="{p}" stroke="{k}" stroke-width="2"></rect><path d="M0 0 l10 -10 h34 l-10 10 z M34 0 l10 -10 v34 l-10 10 z" fill="{c}" stroke="{k}" stroke-width="2"></path></g>' for x, y, rt in [(40, 60, -10), (470, 50, 12), (430, 110, -6)])
)
M['orangebowl'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M280 250 L{280 + 400 * __import__("math").cos(3.1416 + i * 0.1963):.0f} {250 + 400 * __import__("math").sin(3.1416 + i * 0.1963):.0f}" stroke="{c if i % 2 else p}" stroke-width="18" opacity="0.5"></path>' for i in range(17))
    + f'<circle cx="280" cy="160" r="78" fill="{a}"></circle><path d="M280 82 q20 -26 50 -20 q-20 22 -50 20 z" fill="#2f6b3a"></path>' + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{p}"></circle>' for x, y in [(260, 130), (300, 150), (270, 180), (310, 120)])
    + palm(70, 250, 180, k, 14) + palm(500, 250, 160, k, -14)
)
M['cotton'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M{x} 250 V{y + 30}" stroke="{k}" stroke-width="5"></path>' + ''.join(f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="{p}"></circle>' for dx, dy, r in [(0, 0, 22), (-20, 12, 18), (20, 12, 18), (-10, -16, 16), (12, -16, 16)]) + f'<path d="M{x - 26} {y + 30} l26 -10 l26 10 l-26 8 z" fill="{k}"></path>' for x, y in [(100, 120), (210, 90), (350, 100), (460, 130)])
    + star(280, 50, 30, a)
)
M['fiesta'] = lambda bg, p, k, a, c: (
    ''.join(f'<path d="M0 {y} Q280 {y + 30} 560 {y}" stroke="{k}" stroke-width="2" fill="none"></path>' + ''.join(f'<path d="M{x} {y + 30 * (1 - ((x - 280) / 280) ** 2) * 0.5:.0f} h40 v34 l-20 10 l-20 -10 z" fill="{[a, c, p, "#3E8E7E"][(i + j) % 4]}"></path>' for i, x in enumerate(range(10, 540, 54))) for j, y in enumerate((14, 70)))
    + f'<circle cx="420" cy="210" r="60" fill="{c}"></circle><rect x="0" y="210" width="560" height="40" fill="{k}"></rect>'
    + f'<g fill="{k}"><rect x="140" y="120" width="26" height="100" rx="13"></rect><path d="M140 170 h-24 v-30 a12 12 0 0 1 24 0 z M166 155 h24 v-26 a12 12 0 0 1 -24 0 z"></path></g>'
)
M['peach'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{250 - y}" fill="{k}"></rect>' for x, y, w in [(20, 130, 40), (66, 90, 34), (106, 150, 46), (400, 100, 40), (446, 60, 34), (486, 140, 50)])
    + ''.join(f'<g><circle cx="{x}" cy="{y}" r="{r}" fill="{a}"></circle><path d="M{x} {y - r} q-6 {r * 0.6} 0 {r * 1.9}" stroke="{c}" stroke-width="3" fill="none" opacity="0.6"></path><path d="M{x} {y - r} q20 -22 40 -10 q-20 14 -40 10 z" fill="#3E7B3A"></path></g>' for x, y, r in [(220, 140, 56), (330, 160, 46)])
)
M['title'] = lambda bg, p, k, a, c: (
    ''.join(f'<rect x="{(i * 73) % 540}" y="{(i * 37) % 220}" width="8" height="14" fill="{[a, c, p][i % 3]}" transform="rotate({(i * 29) % 90} {(i * 73) % 540} {(i * 37) % 220})"></rect>' for i in range(46))
    + f'<g transform="translate(280 30)"><path d="M0 0 L40 70 L20 160 H-20 L-40 70 z" fill="#D4AF37" stroke="{k}" stroke-width="3"></path><ellipse cx="0" cy="70" rx="44" ry="26" fill="#C9A227" stroke="{k}" stroke-width="3"></ellipse><path d="M-30 64 h60 M-34 76 h68" stroke="{k}" stroke-width="2"></path><rect x="-50" y="160" width="100" height="30" fill="{k}"></rect></g>'
)
