"""CFP quarterfinals (Dec 22): real bowl names + matchup-specific program covers.
- program.js: adds the four quarterfinal names to the page's BOWLS map when a program opens (program.js isn't rebuilt by
  build_site.py, so this survives the daily rebuild).
- program_art.js: four 'QF:<bowl>' covers (bowl palette/scene, matchup headline) matched ahead of the generic bowl covers.
- index.html (public/private, optional): adds the names to BOWLS so the picks table shows them until the next rebuild.
Usage: python3 qf_patch.py program.js program_art.js [page.html ...]"""
import json, re, sys
QF = {"Miami|Utah": "🏆 CFP Quarterfinal · Fiesta Bowl", "Iowa|Notre Dame": "🏆 CFP Quarterfinal · Cotton Bowl",
      "BYU|Georgia": "🏆 CFP Quarterfinal · Peach Bowl", "Texas|Wake Forest": "🏆 CFP Quarterfinal · Rose Bowl"}
COVERS = {
 'Fiesta Bowl': (['DESERT', 'STORM'], 'A Hurricane blows into the desert to meet the last unbeaten team standing. Somebody’s 13-0 or 12-2 ends at the party.', 'State Farm Stadium'),
 'Cotton Bowl': (['LUCK OF', 'THE CORN'], 'Iowa’s defense against the luck of the Irish, under the biggest roof in Texas. Points will be rationed.', 'AT&T Stadium'),
 'Peach Bowl': (['HOME', 'COOKING'], 'Georgia gets a 70-mile bus ride to the quarterfinal; BYU brings a 17.5-point chip on its shoulder.', 'Mercedes-Benz Stadium'),
 'Rose Bowl': (['DEACONS', 'IN BLOOM'], '12-1 Wake Forest, a Texas team with three losses and the San Gabriels at sunset. Only one season keeps going.', 'Rose Bowl Stadium'),
}
pj, aj = sys.argv[1], sys.argv[2]
s = open(pj, encoding='utf-8').read()
if 'PG_QF' not in s:
    hook = ("\n// ---- CFP quarterfinal bowl names (Dec 22; tools/programs/qf_patch.py) ----\n"
            f"const PG_QF = {json.dumps(QF, ensure_ascii=False)};\n"
            "try { if (typeof BOWLS === 'object' && BOWLS) for (const [k, v] of Object.entries(PG_QF)) if (!BOWLS[k] || !/Bowl/.test(BOWLS[k])) BOWLS[k] = v; } catch (e) {}\n")
    i = s.find('\n// ---- 📖 Game programs'); assert i > 0
    s = s[:i] + hook + s[i:]; open(pj, 'w', encoding='utf-8').write(s); print('program.js patched')
a = open(aj, encoding='utf-8').read()
pre, body = a.split('=', 1); A = json.loads(body.strip().rstrip(';'))
for name, (lines, tag, venue) in COVERS.items():
    g = dict(A['games']['MATCH:' + name]); g.update(lines=lines, tag=tag, venue=venue, eyebrow='College Football Playoff · Quarterfinal · ' + name)
    A['games']['QF:' + name] = g
A['match'] = [m for m in A['match'] if not m[1].startswith('QF:')]
A['match'] = [['Quarterfinal · ' + n, 'QF:' + n] for n in COVERS] + A['match']
open(aj, 'w', encoding='utf-8').write('window.PROGRAM_ART=' + json.dumps(A, separators=(',', ':'), ensure_ascii=False) + ';\n'); print('program_art.js: 4 QF covers')
for f in sys.argv[3:]:
    p = open(f, encoding='utf-8').read()
    m = re.search(r'const BOWLS = (\{.*?\});', p); B = json.loads(m.group(1)); B.update(QF)
    p = p[:m.start(1)] + json.dumps(B, ensure_ascii=False) + p[m.end(1):]; open(f, 'w', encoding='utf-8').write(p); print(f, 'BOWLS', len(B))
