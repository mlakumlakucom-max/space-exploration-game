[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mlakumlakucom-max/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mlakumlakucom-max/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starlight Drift — Survey of the Veridian Reach

A complete 2D space exploration game that runs offline in a desktop browser from static files. Pilot the survey ship **SV Kestrel** across the Veridian Reach, scan all six worlds, gather their resources, dodge asteroid fields, and refuel at the Waystation before the mission clock runs out.

![Starlight Drift — title screen](screenshots/1-start.jpg)

## How to play

Serve `game/` with any static server and open `game/index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

| Control | Action |
| --- | --- |
| W / ↑, A D / ← → | Thrust and steer (Newtonian drift — the ship keeps its momentum) |
| Space | Brake |
| E (hold) | Scan a nearby planet |
| Click a planet | Autopilot there |
| Click empty space | Set an autopilot waypoint |
| M | Mute / unmute |
| R | Restart |

**The mission:** survey all 6 worlds (Thessaly, Kargath, Virelle, Nyxara, Solmar, Auralis) within 8 minutes. Each scan earns 250 points plus the world's resources. Flying over drifting crystals collects Water Ice, Ferrite Ore, Xeno Biomass, Helium-3 and Xenocrystals. Fuel burns while you thrust — grab fuel pods or dock at the Waystation to refuel. Asteroids damage your hull; at 0% the mission fails. Finish with time to spare for a time bonus.

The HUD shows score, surveyed worlds, mission timer, fuel and hull gauges, a cargo hold of collected resources, a live minimap of the Reach, and a discovery log of everything you find.

## Screenshots

The three screenshots in `screenshots/` are real renders of the game's own code, taken in a headless browser with deterministic states (`?shot=start|play|end&seed=veridian-1` — see `shots.json`).

## Tech

- Plain HTML5 canvas + ES modules, no libraries, no build step, no network requests
- Seeded procedural star map (mulberry32) — the same seed rebuilds the same Reach
- Synthesised Web Audio sound effects (thrust hum, scan pings, discovery chime) — no audio files

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`. Requires Node 22 or later, standard library only.

<sub>Entered on [make.fun](https://make.fun/?ref=mlakumlakucom-max&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
