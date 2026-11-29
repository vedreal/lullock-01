# Lullock — a bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vedreal/lullock-01/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vedreal/lullock-01/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Entry for the make.fun bounty [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) ($2).

## The game

One slow session, no score, no timer, no fail state, no fast action. A pale
moon shines over a night garden where three wooden rings turn around a
sleeping lantern. Turn each ring, drag it with the mouse or pick it with
keys 1, 2, 3 and turn it with the arrow keys, until its gap meets the little
star on its track. When a ring settles, the moonlight passes through it, the
scene grows a little dimmer and the low hum grows a little quieter. When all
three rings settle, the moonlight reaches the lantern, and the session closes
on three slow breaths: breathe in, breathe out, and good night.

The sound is synthesized live with the Web Audio API, a low warm pad, a soft
chime when a ring settles, and a tone that swells with each breath. It starts
on the first click or key press, and it quiets as the scene dims.

## How to play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No install, no network, no build step.

```sh
cd game
python3 -m http.server
# open http://localhost:8000
```

Drag a ring to turn it, or press 1, 2 or 3 to pick a ring and turn it with
the arrow keys. Press any key or click after the breathing close to begin
another slow session.

## Files

- `game/index.html` — the page, with `game/style.css`.
- `game/src/config.js` — palette, ring targets, dimming and breathing times.
- `game/src/random.js` — seeded random for the stars and starting angles.
- `game/src/puzzle.js` — the three rings: turning, settling, and the gap.
- `game/src/input.js` — mouse drag and keyboard, both capped slow.
- `game/src/session.js` — the session arc: welcome, puzzle, breathing, rest.
- `game/src/audio.js` — the synthesized pad, chime and breathing tone.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/shots.js` — the staged screenshot scenes.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `screenshots/` — three real renders of the game in a browser: the bright
  opening, the dimmed middle with two rings settled, and the breathing close.

## License

MIT. See `LICENSE`.
