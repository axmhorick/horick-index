# Scouting reports (private, rebuilt Dec 24)
`private/gameplan.html` (encrypted, shared salt) + `private/scout/<team>.bin` (one report per FBS team, 138). Written for a staff, split by reader:
Head coach (2 pages) · Defense: stop their offense (6) · Offense: attack their defense (4) · Call sheet (filled and blank, for any "We are" team) ·
Position sheets (8) · Scout cards (2) · Everything else (full tables, glossary). "film (15)" plays the newest snaps back to back in the Film Room
(`film.html#reel=1`, list in sessionStorage `filmReel`; added by `tools/film/patch_reel.py`, already in film_tpl.html).
Edit / star / cut / notes and "Our terms" are kept in the browser (localStorage `nniScout|<team>`, `nniTerms`) and can be saved to a file.

House rules: answer first, table second. Plain black and white, yellow only for one or two standouts and what the coach stars. No banners, icons or
how-to text on the pages; explanations live in the glossary. Counts, not just percentages. Never tell a staff to plan around a player who is out.

- `label.py` snap labels · `draw.py` play drawings (routes, alignment, motion, point of attack and rushers are charted; run blocking is the standard rule) ·
  `report.py` the reports · `scout.html` the page · `build_gameplan.py` loader, tells search and the "Everything else" tables ·
  `concepts_dump.js` pass-concept names and route shapes from the Film Room's code · `pack.js` encrypts · `luck.py` luck test for the tells
  (a tell needs 70%+ over 10+ snaps, 15 points over normal and a 1-in-1,000 chance; shuffled data gave 3 across 13 teams).
- Easy to get wrong: `prs` = PRESS corners, `pres` = QB pressured. Two games vs the same opponent are matched by final score.

Rebuild (PFF data is licensed: decrypted games, film and page stay in a temp folder T outside the repo, deleted at the end). About 5 minutes:
1. `PASS=… SALT=… node decrypt_games.js ../../private/film T/games <every id in private/film>`; decrypt `private/film.html` to T/film.html
2. `node concepts_dump.js T/film.html T/games T/con.json`
3. `python3 report.py --games T/games --con T/con.json --data <project data/> --out T/out` (add `--only "Texas,Tulane"` to test)
4. `node pack.js T/out scout.html T/gameplan.html ../../private/scout` (new random key each time, stored only inside the encrypted page, so always push both)
5. `PASS=… SALT=… node encrypt_page.js T/gameplan.html private/gameplan.html "Scouting reports (private)"`, decrypt and compare byte for byte, delete T.

Changed only the page (scout.html)? Skip the rebuild: decrypt `private/gameplan.html` to T/old.html, `node pack.js --page T/old.html scout.html T/gameplan.html`, then step 5.
Picking a matchup: tap your side in the games list (or type a team) and the opponent is filled in; "Switch sides" flips it; the last matchup reopens next time.
