# 🎨 Portal page in the site's night-game look (Dec 22). usage: portal_vis.py file ... (portal_build.py or a built page; safe to re-run)
import sys
ADD = """/*PORTALVIS*/
:root{color-scheme:dark;--bg:#070b14;--panel:#121b31;--fg:#eef2ff;--mut:#9aa7c7;--line:rgba(130,160,230,.18);--acc:#7fdcff;--ok:#249a5c;--bad:#d8404f;--chip:#22304f}
body{background:radial-gradient(1100px 560px at 50% -180px,rgba(62,224,255,.14),transparent 60%),radial-gradient(900px 500px at 100% 0,rgba(255,122,26,.1),transparent 60%),linear-gradient(180deg,#0a1120,#070b14 40%,#05070d) fixed;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
h1{font-family:Oswald,"Arial Narrow",Impact,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#fff}
.tile,.row,table{background:linear-gradient(180deg,#19243f,#0f172a);box-shadow:0 6px 20px rgba(0,0,0,.35)}
.tile{border-top:2px solid #ff7a1a}.tile b{font:700 30px/1.1 Oswald,"Arial Narrow",Impact,sans-serif;color:#ffcf4a;text-shadow:0 0 12px rgba(255,190,40,.35)}.tile span{text-transform:uppercase;letter-spacing:.05em;font-size:11px}
.tabs button{font:600 14px Oswald,"Arial Narrow",sans-serif;text-transform:uppercase;letter-spacing:.05em}.tabs button.on{background:linear-gradient(180deg,#ff9a3d,#e24c00);color:#fff;border-color:#ffb26b;box-shadow:0 0 14px rgba(255,106,0,.35)}
.row{grid-template-columns:8px 1fr auto;position:relative}.row::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 42%,transparent),transparent 46%);pointer-events:none}.row>*{position:relative}
.nm{font-size:17px}.nm .pos{background:#ffcf4a;color:#14181f;font:700 12px Oswald,"Arial Narrow",sans-serif}
.mv,.fitt strong{font-family:Oswald,"Arial Narrow",Impact,sans-serif;color:#ffcf4a}.fits{background:#0b1222}.fit{background:#152039}
.st.Announced{background:#2b3c62;color:#dfe8ff}
"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if '/*PORTALVIS*/' in s: print('already', p); continue
    a = "font-size:11px;color:var(--mut);margin:6px 2px 0}\n"; assert s.count(a) == 1, (p, s.count(a))
    esc = '{{' in s[s.find(':root'):s.find(':root') + 12]
    s = s.replace(a, a + (ADD.replace('{', '{{').replace('}', '}}') if esc else ADD)); open(p, 'w', encoding='utf-8').write(s); print('ok', p, 'escaped' if esc else '')
