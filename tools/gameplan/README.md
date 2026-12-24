# 🗒️ Game plans (private, Dec 24)
`private/gameplan.html` (encrypted, same salt as private/index.html) has one printable scouting sheet per upcoming game
(open picks in picks.csv): each offense's identity and calls by situation, the other defense's answers (blitz,
coverage, success allowed), bread-and-butter calls, where the matchup tilts (vs national success rates), the plays
that beat that defense and its best stops, key players, and who's out. Every ▶ opens that play in the Film Room's
3D view (`film.html#g=<game>&p=<play>`), so the clips look exactly like the Film Room.

Rebuild (whenever the slate or injuries change; PFF data is licensed, so the decrypted games stay outside the repo):
1. `PASS=… SALT=… node decrypt_games.js ../../private/film <tmpdir> <game ids for teams with open games>`
2. `python3 build_gameplan.py --games <tmpdir> --picks picks.csv --injuries injuries_raw.csv --colors team_colors.csv --out <tmp>/gameplan.html`
3. `PASS=… SALT=… node encrypt_page.js <tmp>/gameplan.html private/gameplan.html "Game plans (private)"`, decrypt again and
   compare byte for byte, then delete the temp folder. Never commit the plain page or the decrypted games.
