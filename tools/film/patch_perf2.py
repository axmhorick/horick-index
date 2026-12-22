import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
rep("function hidden() { return QUIZ.on && MODE === 'D' && !QUIZ.revealed; }", "function hidden() { return (TEST.on || (QUIZ.on && MODE === 'D')) && !QUIZ.revealed; }   // a tendency test hides the coverage, play action and shell until you answer")
rep("<h3>🧠 Read the D</h3><div class=\"desc\">The play freezes", "<h3>🧠 ${TEST.on ? 'Tendency test' : 'Read the D'}</h3><div class=\"desc\">${TEST.on ? 'The play freezes just before the snap. Make your call from the look, and the full breakdown shows up after you answer.' : ''}</div><div class=\"desc\"${TEST.on ? ' hidden' : ''}>The play freezes")
rep("z.innerHTML = `<div class=\"r\">${t}</div>`; setTimeout(() => { z.style.display = 'none'; }, 2600); }", "const m = `<div class=\"r\">${t}</div>`; z.innerHTML = m; const n = z.firstChild; setTimeout(() => { if (z.firstChild === n) z.style.display = 'none'; }, 2600); }")
rep("function place() { try {", "function place() { document.body.classList.toggle('testing', TEST.on); try {")
rep(".moreb { display:block;", "body.testing .pl .d, body.testing .pl .e { visibility:hidden; }  /* the list shows run or pass */\n.moreb { display:block;")
open(p, 'w', encoding='utf-8').write(s); print('ok')
