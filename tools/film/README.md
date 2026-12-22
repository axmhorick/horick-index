# Film Room (private, Dec 22)
`private/film.html` (encrypted page) + `private/film/<gameid>.bin` (one encrypted, gzipped game each) replay every charted 2026 snap in 3D.
Rebuild after a new PFF feed: `python3 build_film.py out` → `python3 make_page.py out/film.html 0` →
`PASS=… SALT=… node enc_games.js out/games private/film` → `PASS=… SALT=… node encrypt_page.js out/film.html private/film.html "Film Room (private)"`.
Same salt as private/index.html so one unlock covers both. PFF data is licensed: never commit the plain JSON or HTML.
