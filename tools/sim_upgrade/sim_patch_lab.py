# Link + lazy embed of Max Toscano's Shanahan Offense Learning Lab (Dec 14): a card next to the Playbook and Coach's
# dictionary, and a line on the setup screen. Linked and framed with credit, never copied.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'id="labBox"' in s: print('lab already in', p); sys.exit(0)
URL = 'https://shanahan-offense-learning-lab.netlify.app/'
def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:80])
    s = s.replace(old, new, 1)
LAB = ('<details class="pbk" id="labBox"><summary>🎓 Shanahan Offense Learning Lab: formations, run game, pass game, protections</summary>'
       '<p class="hint" style="margin:6px 0">The wide zone, boot and play-action offense behind a lot of what you call here (outside zone, play-action boot, naked bootleg, Drive, Mills), '
       'taught with quizzes. Built by Max Toscano (<a href="https://x.com/maxtoscano1" target="_blank" rel="noopener">@maxtoscano1</a>).</p>'
       f'<a class="btn" href="{URL}" target="_blank" rel="noopener" style="display:inline-block;margin:2px 0 8px">↗️ Open the Learning Lab</a>'
       '<div class="lab-frame"><iframe title="Shanahan Offense Learning Lab" data-src="' + URL + '" loading="lazy" referrerpolicy="no-referrer"></iframe></div>'
       '<p class="hint" style="font-size:11.5px">If the lab doesn’t show up here, use the button above: it opens on its own site.</p></details>')
rep('<details class="pbk"><summary>📚 Coach’s dictionary: the vocabulary, in plain English</summary><dl class="dict" id="dict"></dl></details></div>',
    '<details class="pbk"><summary>📚 Coach’s dictionary: the vocabulary, in plain English</summary><dl class="dict" id="dict"></dl></details>' + LAB + '</div>')
rep('id="coachMode" checked> Coach mode: learn to see the game like a coach (pre-snap reads, coach-speak with tap-to-explain terms, play diagrams, postgame report)',
    'id="coachMode" checked> Coach mode: learn to see the game like a coach (pre-snap reads, coach-speak with tap-to-explain terms, play diagrams, postgame report). '
    f'New to the scheme? <a href="{URL}" target="_blank" rel="noopener">🎓 Shanahan Offense Learning Lab ↗</a>')
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n#labBox .lab-frame{position:relative;width:100%;height:min(78vh,720px);border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:#0b1220}\n#labBox iframe{width:100%;height:100%;border:0;display:block}', 1)
# load the frame only when the card is opened
rep('<script>/*SAVES*/', '<script>/*LAB*/document.addEventListener("toggle",function(e){var d=e.target;if(!d||d.id!=="labBox"||!d.open)return;var f=d.querySelector("iframe");if(f&&!f.src)f.src=f.dataset.src;},true);</script>\n<script>/*SAVES*/')
open(p, 'w', encoding='utf-8').write(s); print('lab patched', p)
