# The Last Lighthouse

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/usahasampingan/last-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/usahasampingan/last-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Entry for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000):
a complete, original 2D point and click game that plays offline in a
desktop browser from its own static files.

## The game

You are Mara, the old keeper of the last lighthouse on a storm coast.
The lamp is dark, a brigantine is coming at midnight, and the light must
burn before the ship reaches the shoals. Search the watchroom, talk to
Tock the one-eyed cat, and solve the keeper's evening round from the
story itself.

- **Talk:** Tock remembers what you did — ask him before you open the
  drawer and he answers differently than after.
- **Solve:** brass key in the desk drawer, unlock the lamp-room door,
  fill the lamp with the oil can, light it. A wrong combination is
  refused with a reason; nothing soft-locks.
- **Look:** a painted watchroom at dusk — round window over a storm sea,
  spiral stair, oak desk, flagstone floor — all art drawn in code.
- **Win:** the beacon lit, the beam steady, the ship safe. Lose nothing:
  the night waits for you to get it right.

## Play it

```sh
cd game && python3 -m http.server 8080   # any static server works
# then open http://localhost:8080 in desktop Chrome
```

Mouse or keyboard: click a hotspot (or Tab to look, Enter to act),
arrows/WASD to move Mara, 1/2 to pick an inventory item, Space to
continue dialogue, Esc to close, M for sound.

`?shot=start|play|puzzle|end` stages a screenshot scene by playing the
real rules forward — the same pattern as the kit starter's `shots.js`.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bounty

- Competition: [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
- Prize: $100 USDC, 50 places (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1)
- Deadline: Tue 8 Dec 2026 03:00 WIB (Round 3 closes Mon 7 Dec 21:00 WIB)
