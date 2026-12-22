# Game programs

- `program.js` (repo root): the 📖 Program viewer. It builds a five-page vintage program for any game from the page's own data: cover, the projection, tale of the tape, scouting report and starting lineups. The site loads it when someone taps "📖 Program".
- `program_art.js` (repo root): cover art, titles, fonts and colors for bowl and playoff games, plus full team names. Build it with `python3 build_art.py ../../index.html ../../program_art.js`, after adding the new games to `G` in `gen.py` and any new drawings to `motifs.py`. Games without art get a stadium scene in the home team's colors.
- `template_patch_program.py`: applies the programs to `site/template.html` (or a built page). It removes the old breakdown and retro TV view and puts in the loader. Safe to run more than once.
- `gen.py` also builds the Design-canvas versions of the programs (`python3 gen.py <out dir>`).
- qf_patch.py (Dec 22): CFP quarterfinal bowl names + matchup covers; season year on covers for January games
