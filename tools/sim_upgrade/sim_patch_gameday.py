# Game Sim (Dec 14): 🎧 game-day coaching (Phase 2): headset coordinator, fatigue, in-game injuries with trainer
# calls, replay challenges and halftime adjustments (module NNIGD). Needs the broadcast patch's 'nni:start' and
# 'nni:after' hooks. Re-running replaces the module. Usage: python3 sim_patch_gameday.py <sim.html> [gd.js]
import re, sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
js = open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, 'gd.js'), encoding='utf-8').read()
s = open(p, encoding='utf-8').read()
assert "'nni:after'" in s, 'run sim_patch_broadcast.py first'
s = re.sub(r'<script>/\*GD\*/.*?/\*/GD\*/\n?</script>\n?', '', s, flags=re.S)
s = re.sub(r'<style>/\*GD-CSS\*/.*?/\*/GD-CSS\*/</style>\n?', '', s, flags=re.S)
s = s.replace("window.dispatchEvent(new CustomEvent('nni:start', { detail: { g } }))", "window.dispatchEvent(new CustomEvent('nni:start', { detail: { g, me } }))")
if 'window.__nniRefresh' not in s:
    a = "  function after(entry, look) {\n"
    assert s.count(a) == 1
    s = s.replace(a, "  window.__nniRefresh = () => { try { render(); renderCalls(); renderLog(); renderStats(); renderBox(); } catch (e) { console.error(e); } };\n" + a)
if 'id="gdHeadOn"' not in s:
    a = '    <label class="toggle"><input type="checkbox" id="rxOn" checked>'
    assert s.count(a) == 1
    s = s.replace(a, '    <label class="toggle"><input type="checkbox" id="gdHeadOn" checked> 🎧 Headset and sideline: your coordinator suggests a call every snap (a better coordinator reads it right more often), tired defenses wear down on long drives, players get hurt and the trainer asks what you want to do, you can challenge a catch or a fumble, and you make halftime adjustments</label>\n' + a)
i = s.find('<script>/*DYN-DATA*/'); assert i > 0
s = s[:i] + '<script>' + js.rstrip() + '\n</script>\n' + s[i:]
CSS = """<style>/*GD-CSS*/
.gd-head{margin:2px 0 6px;padding:7px 10px;border-radius:10px;background:rgba(62,224,255,.08);border:1px solid rgba(62,224,255,.35);font-size:14px}
.gd-r{font:700 11px Inter,sans-serif;color:#9fe9ff;background:rgba(62,224,255,.15);border-radius:999px;padding:1px 6px}
#calls .gd-sug{box-shadow:0 0 0 2px #3ee0ff,0 0 14px rgba(62,224,255,.45)!important;position:relative}
#calls .gd-sug::after{content:'🎧';position:absolute;top:-8px;right:-6px;font-size:15px}
.gd-card{margin:4px 0 8px;padding:9px 10px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(130,160,230,.25);font-size:14px}
.gd-card .btn{margin-top:6px}
.gd-card select{width:100%;margin:2px 0 4px}
.gd-card label{display:block;font-size:12px;color:#8e9ab8;margin-top:6px}
.gd-half{border-color:rgba(255,212,0,.55);background:rgba(255,212,0,.06)}
/*/GD-CSS*/</style>
"""
j = s.find('</head>'); assert j > 0
s = s[:j] + CSS + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('gameday patched', p)
