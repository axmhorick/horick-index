# Film Room (private, Dec 22)
`private/film.html` (encrypted page) + `private/film/<gameid>.bin` (one encrypted, gzipped game each) replay every charted 2026 snap in 3D.
Rebuild after a new PFF feed: `python3 build_film.py out` → `python3 make_page.py out/film.html 0` →
`PASS=… SALT=… node enc_games.js out/games private/film` → `PASS=… SALT=… node encrypt_page.js out/film.html private/film.html "Film Room (private)"`.
Same salt as private/index.html so one unlock covers both. PFF data is licensed: never commit the plain JSON or HTML.

## Rooms (Dec 22)
🎞 Games (one game) · ✂️ Cut-ups (a team's whole season in one reel) · 🔎 Scout (next opponent from the open picks, or 🪞 self-scout) with a tendency table and a 10-play 🧠 tendency test · ⭐ Clips (saved lists with coaching notes, this device only).
Filter bar: situation (down & distance, red zone, goal line, 2-minute, backed up, 4th-quarter lead/trail), personnel, formation, coverage (incl. blitzes, disguised shells). Position focus (QB, O-line, receivers, TEs, backs, D-line, LBs, corners, safeties) sets the camera, rings the position and swaps the quiz for that room's questions.
Tendency-test scores are saved in localStorage `nniFilmTend`; the private sim's Dynasty game plan counts 6+/10 in the last 10 days as film study (up to +0.25).
build_film.py now also writes personnel (pe), formation group (fg), screen (scr) and timeouts (tmo/tmd). make_page.py fills __NEXT__ from /home/claude/inj22/picks.csv (open games).

## 🎯 Live scout (Dec 22)
Fifth room. Tap personnel, formation (2x2, trips, bunch, empty, 2x1, heavy), QB alignment, down, distance and field zone; the panel shows the team's tendencies from that look (offense: play type, run concepts and direction, targeted routes, time to throw; defense: coverage, blitz, rushers, rotation, box). If the exact look has fewer than 8 snaps it drops field zone, then QB alignment, formation and distance, and says which. ▶ plays the matching snaps.

## My film (Dec 31)
Button under the room tabs (or `film.html#myfilm`). The user's own cutups, stored in IndexedDB `nniMyFilm` on that device, never uploaded. Splits a cutup at hard cuts in the background, timed drawings that stop the tape, follow a player, Hudl CSV play info, markup files in and out.
Source: `myfilm/myfilm.js` + `myfilm.css`; `python3 patch_myfilm.py <decrypted page>` (re-runnable) goes last. Then encrypt as above.
Match to the charted plays (Dec 31): scoreboard shots start each play; `myfilm/fieldlock.js` finds the camera from where the charted 22 lined up plus the yard lines, hashes and grass edge; `myfilm/mate.js` picks the best sequence of snaps for the whole film and draws each charted play. Edit those two, then `python3 build_js.py` folds them into myfilm.js before patching.
New PFF feed (Dec 31 way): add the file to FEEDS in build_film.py, build, encrypt only the new or changed games with enc_games.js, then `update_games.py <decrypted page> out` and `patch_myfilm.py`, encrypt. The newest games come without routes and coverage; rerun with a later feed to fill them in.
