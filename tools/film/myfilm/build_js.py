import re,os
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/myfilm.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
if '/*MATE*/' not in s:
    r("  // ---------- notes, play info, sharing ----------","/*MATE*//*/MATE*/\n  // ---------- notes, play info, sharing ----------")
    # split: remember motion, find the scoreboards
    r("cuts.push(+b.toFixed(3)); if (++n","cuts.push(+b.toFixed(3)); if (++n")
    r("t - cuts[i - 1] > 0.8)","t - cuts[i - 1] > 0.5)")
    r("v.removeAttribute('src'); v.remove(); if (F !== f) return; tell(''); bg = null; f.done = 1; if (job.stop) {","if (F !== f) return v.remove(); f.mo = D.map((d, i) => [+S[i + 1][0].toFixed(2), +d.toFixed(1), +(S[i + 1][0] - S[i][0]).toFixed(2)]); f.done = 1; f.ver = 2; if (job.stop) { v.remove(); tell(''); bg = null;")
    r("f.cuts = [...new Set(g.concat(f.cuts))].sort((a, b) => a - b); group(f, f.ang); undo = [];","f.cuts = [...new Set(g.concat(f.cuts))].sort((a, b) => a - b); f.sb = findBoards(f, S); if (f.sb.length) f.ang = 's'; else if (f.ang === 's') f.ang = 1; group(f, f.ang); undo = []; tell(''); bg = null; if (f.sb.length) boardPics(f, v).finally(() => v.remove()); else v.remove();")
    r("if (F !== f) return; const used = f.plays.some","if (F !== f) return v.remove(); const used = f.plays.some")
    r("say(g.length ? `Found ${f.plays.length} ${f.plays.length === 1 ? 'play' : 'plays'}.`","say(f.sb.length ? `Found ${f.plays.length} plays from the scoreboard shots.` : g.length ? `Found ${f.plays.length} ${f.plays.length === 1 ? 'play' : 'plays'}.`")
    r("f.plays = []; for (let i = 0; i < E.length - 1; i += n) f.plays.push(np(E[i], E[Math.min(E.length - 1, i + n)]));","f.plays = []; if (n === 's' && f.sb && f.sb.length) { if (f.sb[0][0] > 2) f.plays.push(np(0, f.sb[0][0])); f.sb.forEach((b, i) => { const p = np(b[1], i < f.sb.length - 1 ? f.sb[i + 1][0] : f.dur); p.sb = b; if (p.b - p.a > 0.5) f.plays.push(p); }); } else for (let i = 0; i < E.length - 1; i += +n) f.plays.push(np(E[i], E[Math.min(E.length - 1, i + +n)])); f.gm = null;")
    r("const y = (t) => f.plays.find((p) => t >= p.a - 0.01 && t < p.b) ||","const y = (t) => f.plays.find((p) => t < p.b) ||")
    r("o.m.forEach((m) => y(m.t).m.push(m));","o.m.forEach((m) => m.auto || y(m.t).m.push(m));")
    r("if (!Object.keys(h.d).length) h.d = o.d;","if (!Object.keys(h.d).length && !o.dA) h.d = o.d;")
    r("if (!f.done && f.dur > 12 && !f.cuts.length && f.plays.length === 1) split();","if (f.dur > 12 && (!f.done ? !f.cuts.length && f.plays.length === 1 : f.ver !== 2)) split();")
    r("group(F, +t.value);","group(F, t.value === 's' ? 's' : +t.value);")
    r("""<select id="mfA"><option""","""<select id="mfA">${F.sb && F.sb.length ? `<option value="s"${F.ang === 's' ? ' selected' : ''}>Scoreboard shot starts each play</option>` : ''}<option""")
    r("F.ang = num(j.ang, 1);","F.ang = j.ang === 's' ? 's' : num(j.ang, 1); if (Array.isArray(j.sb)) F.sb = j.sb;")
    r("cuts: F.cuts, plays: F.plays","cuts: F.cuts, sb: F.sb, plays: F.plays.map((p) => Object.assign({}, p, { lk: undefined }))")
    r("o.note = String(p.note || '')","if (Array.isArray(p.sb)) o.sb = p.sb.map(Number); o.note = String(p.note || '')")
    r("cap: String(m.cap || '').slice(0, 180), marks:","auto: m.auto ? 1 : 0, cap: String(m.cap || '').slice(0, 180), marks:")
    # the list must not give the result away
    r("p.d.cov, p.d.res, p.d.gn && p.d.gn + ' yds']","p.d.cov]")
    r("`<button data-j=\"${t}\">Angle ${i + 1}</button>`","`<button data-j=\"${t}\">${F.ang === 's' ? ['Wide', 'End zone'][i] || 'Angle ' + (i + 1) : 'Angle ' + (i + 1)}</button>`")
    r("""<p class="mf-w">${esc(warn)}</p>` : ''}<h3>Play ${cur + 1}""","""<p class="mf-w">${esc(warn)}</p>` : ''}${matePanel()}<h3>Play ${cur + 1}""")
    r("el.querySelectorAll('details').forEach((d, i) => { if (op[i]) d.open = true; });","if (op.length) el.querySelectorAll('details').forEach((d, i) => { d.open = op[i]; });")
    r("case 'nosplit':","case 'mate': mate(mG, INDEX.find((g) => g.id === mG).codes[INDEX.find((g) => g.id === mG).teams.indexOf(mT)]); break; case 'snb': shift(-1); break; case 'snf': shift(1); break; case 'snx': { p.skip = p.skip ? 0 : 1; const G = CACHE[F.gm.id]; if (p.skip) { p.m = p.m.filter((m) => !m.auto); p.sn = null; p.lk = 0; if (p.dA) p.d = {}; save(); go(cur); } else if (G) mate(F.gm.id, F.gm.o); break; } case 'unauto': F.plays.forEach((x) => { x.m = x.m.filter((m) => !m.auto); }); undo = []; save(); go(cur); break; case 'nosplit':")
    r("if (t.id === 'mfOnly')","if (t.id === 'mfMT') { mT = t.value; mG = ''; panel(); } else if (t.id === 'mfMG') { mG = t.value; panel(); } else if (t.id === 'mfOnly')")
    r("F = f; cur = 0; undo = [];","F = f; cur = 0; mT = mG = ''; undo = [];")
    r("state: () => ({ F,","mate, state: () => ({ bg, F,")
    r("(() => {\n  const $ = (s) =>","(() => {\n/*FL*//*/FL*/\n  const $ = (s) =>")
fl=open(H+'/fieldlock.js').read();src=fl[fl.index("const FIELDLOCK = (")+len("const FIELDLOCK = ("):fl.rindex(")();")]
_c=open(H+'/clockread.js').read();ck=_c[_c.index('const CLOCKR = (')+len('const CLOCKR = ('):_c.rindex(')();')]
def blk(tag,new):
    global s
    a,z='/*%s*/'%tag,'/*/%s*/'%tag;i,j=s.index(a)+len(a),s.index(z);s=s[:i]+new+s[j:]
blk('MATE','\n'+open(H+'/mate.js').read()+'\n'+open(H+'/coach.js').read())
blk('EXPORT','\n'+open(H+'/export.js').read())
blk('FL','\n  const FL_F = '+src+', FIELDLOCK = FL_F(), FIELDLOCK_SRC = FL_F.toString();\n  const CLOCKR_SRC = "(" + ('+ck+').toString() + ")", CLOCKR_W = "'+open(H+'/clock_w.b64').read().strip()+'";\n'+open(H+'/track.js').read()+'  const TRK_SRC = "(" + TRK_F.toString() + ")";\n')
open(H+'/myfilm.js','w').write(s);print('built',len(s))
