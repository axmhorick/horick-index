# 📋 Scouting reports (private, Dec 24)
`private/gameplan.html` (encrypted, same salt as private/index.html): one 14-page, letter-size opponent report for every
team with an open game in picks.csv ("We are Wyoming" opens the book on Tulane). Pages: overview and keys, personnel,
players, how they line up (personnel, backfield, field/boundary, motion), drawn formations, situations, run game, pass
game, tells, defense by down, defense by formation, pressure, money downs and red zone, call sheet. "Print this report"
prints one page per sheet. Every ▶ opens that snap in the Film Room's 3D view (`film.html#g=<game>&p=<play>`).

- `label.py`: film-school labels for one snap (strength, field/boundary, formation family, backfield set, X-Z-Y-S-W-H letters, motion).
- `build_gameplan.py` + `book.html`: the books and the page around them.
- `luck.py`: shuffles play calls and re-runs the tells search. A tell must hit 70%+ over 10+ snaps, 15 points above the
  team's own normal, and be a 1-in-1,000 event by luck (PMAX). At that bar shuffled data gave 3 tells across 13 teams
  (both sides of the ball); without it, about 6 of every 10 run/pass tells were luck. Re-run it if the rule changes.
- Field meanings that are easy to get wrong: `prs` = PRESS corners, `pres` = quarterback pressured, `rpo` = charted on handoffs only.

Rebuild (whenever the slate or injuries change; PFF data is licensed, so the decrypted games stay outside the repo):
1. `PASS=… SALT=… node decrypt_games.js ../../private/film <tmpdir> <game ids for teams with open games>`
2. `python3 build_gameplan.py --games <tmpdir> --data <the project's data/ folder> --out <tmp>/gameplan.html`
   (reads picks, schedule, depth_charts, injuries_raw, team_colors, bowl_factors, teams.csv; out/teams.csv first if present)
3. `PASS=… SALT=… node encrypt_page.js <tmp>/gameplan.html private/gameplan.html "Scouting reports (private)"`, decrypt again and
   compare byte for byte, then delete the temp folder. Never commit the plain page or the decrypted games.
