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

## Booth (Dec 24)
First tab. Tap down, to go, personnel, formation, back (or use the keys shown on the buttons) and it gives run/pass odds, likely calls, direction, who gets it and what has held up;
"We have the ball" gives coverage, blitz and our best calls. Run / Pass logs the snap (kept in the browser, counts three times). Two printed cards sit under it and are what "Print this section" prints.
- `booth.js` the predictor (league snaps weighted by how alike the look is, moved by the team's own lean, then blended with the team's snaps), `booth_ui.js` the screen and cards, both put into the page by `pack.js`.
- `node booth_test.js T/out` tests it on each team's last three games, learned from the rest. Dec 24: run/pass right 68.5%; right 78% when it says 70-80, 88% at 80-90, 91% at 90+;
  run call in its top three 66%, pass call in its top four shown (tested on three) 41%; coverage first guess 42%, top two 69%, man or zone 75%. Re-run it after any change to the weights.
- The snap rows in report.py (`bkey`, `bsnapO`, `bsnapD`) must stay in the order booth.js expects.

## Play diagrams (Dec 24)
Tap a call on the Call sheet, or under "Our best calls here" in the Booth, and it opens drawn in the look on the sheet, against the coverage they show most in that spot.
If the call is one of our top five runs or passes, one of our own charted snaps (the `play-<call>` card in our own report) and its film show under it. Names print without the underline.
- `plays.js` the drawings, put in by `pack.js`. To change a play, edit its routes in `PASS` (outside in). `node plays_test.js` reads every pass drawing back with the Film Room's concept namer; run it after any change.
- The textbook drawings are standard football, not charted. "Screen" is drawn as a tunnel screen. A call with no drawing stays plain text.

`PASS=… node publish_page.js` does the page-only change in one step: unlock `private/gameplan.html`, put in the current page code, lock it with the same password, check it, save.

## Deep call sheets (Dec 24)
Fourteen situations (4th down, two-minute, goal line and the rest) instead of eight. Calls are grouped into runs, quick game, dropback, play action and screens, and under each call is every way it has been run
(personnel and formation, read / RPO / rollout / kind of screen, then the back, motion, side or target), each with its own count and film. Shots of 20+ yards and calls shown three times or fewer all year get their own boxes.
- Call sheet = ours, best bets first. "Their offense: call sheet" (Defense tab) = most used first. "Their defense: call sheet" (Offense tab) = coverage, front, rush, disguise, who comes.
- Ranking always uses the family's numbers. Never rank or make a claim off one version's count.
- `deep.py` the counting (report.py adds it on a full rebuild), `deep_ui.js` the pages.
- `PASS=... node publish_deep.js` adds the sheets to the reports from the locked film in `private/film`, no PFF files needed. Run it after new film goes in, then `publish_page.js`. The "Update scouting page" button on GitHub does both.
- PFF marks an RPO only when the ball is handed off, so RPO counts run low.
