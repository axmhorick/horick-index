# Game Sim and Dynasty upgrade (Dec 14, 2026)

Applied to sim.html and the private sim in this order:

1. `sim_patch_broadcast.py sim.html` (needs bc.js, bc.css next to it): broadcast replay, score bug, drive chart, halftime/final screens, and the nni:start / nni:after hooks.
2. `sim_patch_office.py sim.html`: Dynasty coach's office header.
3. `sim_patch_gameday.py sim.html` (needs gd.js): headset coordinator, fatigue, in-game injuries, replay challenges, halftime adjustments.
4. `sim_patch_gameweek.py sim.html`: Dynasty game week (time budget, burnout, scouting report, recruiting calendar, return to play).

All are safe to re-run.

- coachlife.js + sim_patch_coachlife.py: the coach's life (job market, interviews, negotiating, agent, counteroffers, staff loyalty and bidding wars, family and health, NCAA compliance and show-cause, viral moments, feuds, legacy and retirement)
- sim_patch_parity.py: long-run competitive balance in Dynasty
- fm_engine.js + sim_patch_fmengine.py: penalties (accept/decline), player matchups, win probability, 4th-down model, weather effects, retuned calibration
- fm.js + fm.css + sim_patch_fmui.py: Match centre (win %, matchups, squads, discipline, 4th downs, highlights) and the flag decision card
- fx.js + sim_patch_fx.py: weather, night games, crowd size, refs, flags, chain gang, end-zone camera
- hub.js + hub.css + sim_patch_hub.py: game hub layout (tabs, sticky scoreboard, wide-screen columns)
- sheet.js + sheet.css + sim_patch_sheet.py: call sheet and full field
- layout2.js + layout2.css + sim_patch_layout2.py: call sheet beside the field, hide/show hub
- pro.js/pro.css + sim_patch_proengine.py + sim_patch_pro.py: game-sim coaching tools (self-scout, scouting, crews, script, tempo, 2-pt/clock, EPA)
- dynpro.js/dynpro.css + sim_patch_dynpro.py: Dynasty front office (projections, roster planner, hit rates, AN/GM, locker room, redshirts, install, bowl portal)
- sim_patch_dock.py (dock.js, dock.css): pinned Break-the-huddle bar, 'Your call' jump button, Enter to snap, tabbed call sheet on phones (Dec 14)
- sim_patch_saves.py (saves.js): Dynasty saves mirrored to IndexedDB with restore points, save codes, share-sheet backups, backup nudge (Dec 14)
- sim_patch_modes.py (modes.js, modes.css): first-run Casual / Coordinator / Football Manager choice + guided first drive (Dec 14)
- ship.sh now runs tools/split_sim.py: join before patching, split after. The public sim.html loads Dynasty from sim_dyn.js on demand; patch the joined page, never sim_dyn.js directly. The private sim stays in one encrypted file.
- Balance: python3 tools/balance/balance_test.py --page sim.html --seasons 50 --jobs 2 (baseline: tools/balance/baseline_2026-12-14.json)
- sim_patch_family.py: family type, partner's name and kids on the coach profile (Dec 14)
- `sim_patch_tact.py` + `tact/` (Dec 14): Game Sim tactics and team identity. Pre-snap motion and post-snap disguise, D-line wear and rotation, packages (jumbo, four-minute, two-minute with spikes, goal-line D, dime), fakes, FG blocks, icing, rugby punts, halftime take-away from first-half success rates, each opponent's real head-coach tendencies (4th-down tries and plays per game from cfbstats, `tact/tend_public.json`; blitz and motion rates from PFF in the private build only), altitude/turf/cold stadium effects, rivalry trophies. Calibrated: 26.1 pts/team, 5.97 ypp, 61.7% completions over 800 AI games.
- `sim_patch_teamid.py` (Dec 14): Dynasty team identity. Rivalry results move boosters and the in-state recruits who also like the rival; school pitch report card (winning, NIL, stage, academics, NFL pipeline, plus home and playing time per player) that scales calls; three new recruit priorities; admissions lines at Stanford/Northwestern (3.3) and Notre Dame/Duke/Vanderbilt/Rice (3.0); choose the booster facilities/NIL split.

- `sim_patch_scout.py` + `scout/` (Dec 14): 🔎 Scouting Lab on the Game Sim setup screen. Pick any team: a scouting report from our own data and a 12-question quiz (style, run/pass, national ranks, defense weak spot, 4th-down and pace habits, QB and key players, top NFL prospect, record, situational call). The private build adds PFF film questions (personnel, formations, run and pass concepts, coverages, blitz rates, motion, RPOs) for a 15-question quiz. Best score per team is saved; 80%+ on your opponent gives a small game-day edge. Also removes the earlier outside Learning Lab link and embed.
- `sim_patch_scout2.py` (Dec 14): swaps in Scouting Lab v2 (scout/scout.js): questions about scheme, plays, tendencies and how to beat them. Public: system, run rate, passing identity, projected personnel and core run (labeled projected), 4th-down and tempo habits, 3rd & 2 call, which front stops their run, which coverage takes away their pass concept, plan of attack. Private: PFF by situation (personnel, formation, run and pass concepts, run rate, coverage, blitz), when they run/blitz most, motion, RPO, no-huddle, sub package, plus counters (concept vs their coverage, run vs their front).
- `sim_patch_realhc.py` (Dec 14): Dynasty new-game checkbox to play as the school's real head coach (from the staff data). Presets game-day personality / offense / defense philosophies from his real tendencies (4th-down tries, pace, style; PFF blitz rate in private). No made-up bio is announced; when he leaves for another job, his old school gets a new coach.
- `sim_patch_balance.py` (Dec 14): Dynasty balance. Program bonus (staff, practice) measured against what a program of that prestige normally has; your program follows the league's long-run rules (great seasons cost a little, soft ceiling ~8 points over its historical level, its level drifts like everyone's); big seasons get underclassmen poached in the portal. 50 seasons: Georgia 10/50 titles, 85% wins (was 21/50); Toledo 85%, 0 titles; Oregon 76%; Kansas St. 40%. Bottom-10 drift is the known pre-existing failure. Report: tools/balance/report_2026-12-14_after_fix.json
- `sim_patch_dyn5.py` + `film/` (Dec 14): postgame film room (3 costliest calls by EPA, what the other side showed, the better call and why); Dynasty season self-scout (your calls by situation from games you call; opponents key on 68%+ tendencies: −5% if you follow it, +4% if you break it; last year counts half); Scouting Lab pop-up quiz; Dynasty game-week prep quiz (8 questions, up to +1 point game-plan edge); coaching tree that grows (assistants become head coaches, get hired, moved and fired; records and titles on the History tab).
- `sim_patch_realrec.py` + `recr/recruits.json` (Dec 15): the class of 2027 in Dynasty is the current On3/Rivals industry top 200 with real hometowns, high schools, heights, weights, industry ratings (5★ at 98+) and real commitments (the committed school leads his list and is his main rival for you; 85% of unsigned real recruits land there on signing day; you can flip them).
- `sim_patch_realrec28.py` + `recr/recruits28.json` (Dec 15): the class of 2028 is real too (On3/Rivals industry top 200, deduped across page snapshots to 199), on the board in the dynasty's second season. Later classes are made up.
- `sim_patch_realportal.py` (Dec 15): real transfers are rated from their real school's level and real role there (starter/rotation/backup/reserve), years of growth, big-board rank and tier (PFF in private), with a 15% buried-on-the-depth-chart bump; portal mix: 12% starters from peer programs, 33% starters/rotation from programs below you, the rest backups near your level. Profile shows 'Before the portal'. Saves: one-time fix brings overrated real transfers back toward their real level (85% of the excess over fair+6).
- `sim_patch_devreal.py` (Dec 15): player development grounded in real outcomes. New signees' ceilings come from their stars (means 5★ 91.5, 4★ 85.5, 3★ 82.5, 2★ 80, SD 6), calibrated so the share ending at a draftable level matches On3 Draft by Stars 2021-25 (5★ 65%, 4★ 24%, 3★ ~6%, 2★ ~2%); each offseason closes 45/42/38/30% of the gap (FR→SO→JR→SR), staff/facilities/work ethic nudge it, ±1 noise, 60% speed at 90+. Starting real rosters: softer curve above +10 rating and big-board players set to their draft level (top 32 ~94, top 100 ~91, top 200 ~88). Walk-on fillers are walk-on quality. Same-school draft depth penalty 0.75 → 0.2. Balance test now has the staff recruit weekly and a player_ratings check. Report: tools/balance/report_2026-12-15_dev.json
- sim_patch_carfam.py: family in career mode (role strain, home-for-dinner choice, assistant moves, interview/offer effects)
- sim_patch_warm.py: spouses like warmer climates; moves to warmer/colder states change family happiness; job lists show it
- sim_patch_desk.py: weekly decision desk, recruit dealbreakers, POY campaigns + award payoffs (recruits, draft), breakouts/record chases/senior day/walk-on scholarships, rivalry recruit battles
- sim_patch_sanjuan.py: San Juan Bowl city fixed (San Juan, PR)
- sim_patch_playbook.py: call sheet tailored to each offense's system (concept names by situation, bread & butter group, playbook call, opponent's playbook on defense)
- sim_patch_deleg.py: head coaches and career coordinators can let position coaches recruit (rating-weighted, weekly report)
- sim_patch_safeload.py: if opening/advancing a dynasty froze the page, the next visit shows the saves menu (backup) instead of reopening it
- sim_patch_ccgfix.py: championship week setup crash (prep edge read S.post before it existed); stuck saves repaired on open
- sim_patch_realhelmet.py: real recruits and real roster/portal players get a helmet with the visor down instead of a face guessed from name/hometown
- sim_patch_taken.py: coaches who are head coaches elsewhere in the dynasty are left off inherited staffs, the hiring market and coaching-tree homecomings; old saves fixed once
- sim_patch_hcrec.py: legacy and career totals count only head-coach seasons; assistant seasons marked in history; old saves recounted once
- sim_patch_office2.py + office2/ (Dec 18): Dynasty Home as a coach's office: wall board (week, schedule, standings, Top 25, news), desk objects for the other tabs, to-do strip, folded drawers, and a game-day dock pinned to the bottom of every Dynasty tab
- sim_patch_office3.py + office3/ (Dec 18): the office drawn (wall, jersey, brass plate, whiteboard, clock, pennant with title years, wall TV, walnut desk with drawn objects); needs office2 first
- sim_patch_bcast.py + bcast/ (Dec 21): broadcast package modeled on EA CFB 27's dynasty screens (header bar, original badges, matchup hero, checklist + Advance to, Coach tab with XP/perks, ESPN desk, lineup cards, Stats & Records, cap sheet + raises, win-prob + why); needs office3
- sim_patch_sorts.py (Dec 21): HS board gets rating/potential/rank/interest/scouted/name sorts + reverse; offseason portal gets position filter, sort menu and reverse
- sim_patch_gv.py (+ gv/): game-day visuals: momentum meter, live win-prob sparkline + timeouts, big-moment banners with phone buzz, play drawings on call buttons (Dec 21)
- sim_patch_dui.py (+ dui/): Dynasty visuals: news ticker, formation depth chart (tap to swap), recruiting heat map, player cards, program arc graph, color legend (Dec 21)
- sim_patch_life.py (+ life/): College GameDay, Heisman watch, committee Tuesday reveal, spring game, draft season (combine/pro day/draft night), media days, 105-man fall camp count (Dec 21)
