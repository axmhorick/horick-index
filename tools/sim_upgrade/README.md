# Game Sim and Dynasty upgrade (Dec 14, 2026)

Applied to sim.html and the private sim in this order:

1. `sim_patch_broadcast.py sim.html` (needs bc.js, bc.css next to it): broadcast replay, score bug, drive chart, halftime/final screens, and the nni:start / nni:after hooks.
2. `sim_patch_office.py sim.html`: Dynasty coach's office header.
3. `sim_patch_gameday.py sim.html` (needs gd.js): headset coordinator, fatigue, in-game injuries, replay challenges, halftime adjustments.
4. `sim_patch_gameweek.py sim.html`: Dynasty game week (time budget, burnout, scouting report, recruiting calendar, return to play).

All are safe to re-run.

- coachlife.js + sim_patch_coachlife.py: the coach's life (job market, interviews, negotiating, agent, counteroffers, staff loyalty and bidding wars, family and health, NCAA compliance and show-cause, viral moments, feuds, legacy and retirement)
- sim_patch_parity.py: long-run competitive balance in Dynasty
