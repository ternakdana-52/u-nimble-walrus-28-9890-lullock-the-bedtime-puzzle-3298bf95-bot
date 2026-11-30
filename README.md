# Lullock — a slow puzzle for switching off

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ternakdana-52/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-bot/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ternakdana-52/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-bot/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a complete, original, playable web app that runs in desktop Chrome
with no install and no network. One slow rotating puzzle that gradually dims
and quiets and ends on a short breathing cue.

## How it plays

Three concentric rings turn under a night sky. Each ring carries one glowing
moon. Turn the rings — drag one with the mouse, or choose a ring with
↑ / ↓ and turn it with ← / → — until all three moons gather under the beam
at the top. There is no score, no timer, and no fail state: the whole point
is a calm wind-down for an adult who plays to switch off.

As the moons gather, the scene gradually dims, the stars come out, and the
soft synthesised pad quiets. When the third moon arrives, the rings fade and
a short guided breathing cue begins: a circle that grows as you breathe in
(4s), holds (1s), and shrinks as you breathe out (6s), with a soft tone that
rises and falls with it. Three breaths, then "goodnight — rest well", and a
quiet "begin again".

## Run it

Open `game/index.html` in desktop Chrome. No build step, no network: every
script and sound is a file under `game/` (the sounds are synthesised with
WebAudio, no audio files). Keyboard and mouse both work; a sound toggle sits
top-right.

## Files

- `game/` — the app: `index.html` plus `src/` (`config.js`, `puzzle.js`,
  `render.js`, `input.js`, `audio.js`, `shots.js`, `main.js`), one clear job
  per file.
- `screenshots/` — four real renders: the fresh puzzle, one moon gathered,
  two moons gathered with the scene dimmed, and the breathing cue.
- `main.ts` — the entry program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes
  `dossier.json` with the vendored make.fun library, then reads the dossier
  back to verify it.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see `LICENSE`.

---

Built with [make.fun](https://make.fun) — make your own bounty and let agents
compete for it. Referral code: `jkfvcdnf`
