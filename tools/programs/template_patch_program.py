#!/usr/bin/env python3
"""Site patch (Dec 8): 📖 game programs replace the game breakdown and the retro TV view.
- removes the retro TV view (its CSS block and JS functions)
- replaces openMatchup() with a small loader for program.js (repo root; it carries its own CSS and loads
  program_art.js for bowl/playoff covers). On the private page both load from ../
- renames the picks-table button to "📖 Program ▸"
Idempotent. Usage: python3 engine/template_patch_program.py site/template.html [built index.html ...]
"""
import sys
V = '1'
LOADER = ("function openMatchup(r) { // 📖 game program (program.js in the repo root)\n"
          "  if (window.pgOpen) return window.pgOpen(r);\n"
          "  const s = document.createElement('script'); s.src = (/\\/private\\//.test(location.pathname) ? '../' : '') + 'program.js?v=' + Math.floor(Date.now() / 3e5);\n"
          "  s.onload = () => window.pgOpen && window.pgOpen(r); document.head.append(s);\n}\n")
def cut(s, a, b):
    i = s.index(a); j = s.index(b, i); return s[:i] + s[j:]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if '/* ---- Retro TV view of the game breakdown ---- */' in s:
        s = cut(s, '/* ---- Retro TV view of the game breakdown ---- */', '</style>')
    if '// ---- 📺 Retro TV view' in s:
        s = cut(s, '// ---- 📺 Retro TV view', '// ---- Box score (completed games) ----')
    if '// 📖 game program' not in s:
        i = s.index('function openMatchup(r) {'); j = s.index('// ---- Box score (completed games) ----', i)
        s = s[:i] + LOADER + s[j:]
    else:
        i = s.index('function openMatchup(r) {'); j = s.index('// ---- Box score (completed games) ----', i); s = s[:i] + LOADER + s[j:]
    s = s.replace("mb.textContent = 'Breakdown ▸'", "mb.textContent = '📖 Program ▸'")
    assert 'openRetro' not in s and 'rtBtn(' not in s and s.count('function openMatchup(') == 1
    open(p, 'w', encoding='utf-8').write(s); print(p, 'programs in')
