# Game Sim (Dec 9): Michigan band traditions. Sets D.teams.Michigan.songs inside window.__SIM__ (idempotent):
#   3rd down with Michigan on defense: "University of Michigan, Intimidation" (always, not just 4 in 10)
#   4th-down stop by Michigan: "University of Michigan, Temptation"
#   Michigan first down: "Let's Go Blue" (The University of Michigan Marching Band)
#   Michigan 3rd-down stop: "The Victors" (unchanged from data/team_songs.csv)
# Run on sim.html and the DECRYPTED private sim. build_sim.py reads the same rows from data/team_songs.csv.
import json, sys
SONGS = {"first_down": {"id": "7pQJF60Hhjt4iB2bG384qm", "t": "Let's Go Blue"},
         "third_down": {"id": "1u0KZIWaHJDRgKpHrfTmPf", "t": "University of Michigan, Intimidation", "always": 1},
         "third_down_stop": {"id": "6wVbHLCBOCqp6052WcWXLG", "t": "The Victors"},
         "fourth_down_stop": {"id": "5jLVUEfFbrmWWsMTxJSHsg", "t": "University of Michigan, Temptation"}}
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
i = s.index('window.__SIM__ ='); j = s.index('{', i)
D, end = json.JSONDecoder().raw_decode(s, j)
D['teams']['Michigan']['songs'] = SONGS
s = s[:j] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + s[end:]
open(p, 'w', encoding='utf-8').write(s); print('Michigan songs set in', p)
