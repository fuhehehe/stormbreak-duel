# Stormbreak Arena

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/fuhehehe/stormbreak-duel/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/fuhehehe/stormbreak-duel/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A two-player fighting game for the make.fun bounty
`best-two-player-fighting-game-20261129-1200`. Two original fighters share
one screen in a dusk arena: **Vera**, a swift storm-lance duellist with long
reach and light hits, against **Grom**, a slow stone-maul brawler who hits
like a landslide. First to 2 rounds takes the match.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network is needed; all art is drawn in code and all
sound is synthesised with WebAudio.

| | Player 1 — Vera | Player 2 — Grom |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (or hold away) | ↓ (or hold away) |
| Light attack | F | , |
| Heavy attack | G | . |
| Air attack — attack in mid-air | F / G while jumping | , / . while jumping |
| Dash — double-tap a direction | A A / D D | ← ← / → → |
| Special (needs 50 meter) | H | / |

Press Enter or click to start; press R after a match for a rematch.
Press P or Escape to pause a fight.

## Modes

- **1P vs CPU** (default): fight Grom, driven by a CPU opponent with
  three difficulties — EASY, NORMAL and HARD. The CPU walks in, blocks
  telegraphed swings, punishes whiffed attacks, jumps out of corners and
  spends a full meter on a special. Pick the mode with 1 / 2 on the title
  screen and the difficulty with D.
- **2P duel**: two players share the keyboard, as the table below shows.

## What is in the game

- Light, heavy and special attacks with distinct reach, startup and
  recovery; a special costs 50 meter and hits hardest. Pressing light or
  heavy in mid-air performs a downward air attack instead.
- Blocking (hold the block key or hold away) with chip damage and blockstun.
- Counter hits: catching the opponent in their startup deals 1.5× damage.
  Every clean hit shows a floating damage number, and the first hit of a
  round gets a FIRST HIT! callout.
- Hitstop freeze frames, hit sparks, block sparks, shockwave rings, screen
  shake and a 60-second round timer. Timeout goes to the healthier fighter.
- Best-of-3 rounds, combo counter, super meter, round pips, and a title
  screen, round banners, K.O. slow-motion and a match-end screen.
- A CPU opponent (three difficulties) so the game is playable alone, a
  pause key, and a move list with damage on the title screen.
- Synthesised sound effects and a quiet bass-and-hat music loop.

## Layout

- `game/index.html` — page shell, loads the game.
- `game/src/config.js` — arena, fighters, keys and balance numbers.
- `game/src/ai.js` — CPU opponent: reaction-timed brain and controls.
- `game/src/input.js` — keyboard state, edge detection and input buffer.
- `game/src/audio.js` — WebAudio sound effects and music.
- `game/src/fighter.js` — fighter state machine, physics, health, meter.
- `game/src/combat.js` — hit resolution, blocking, counters, combos.
- `game/src/render.js` — stage, fighters, particles, HUD and banners.
- `game/src/main.js` — game loop and match flow.
- `game/src/shots.js` — deterministic poses for the screenshots.
- `main.ts` — entrypoint: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json`.
- `screenshots/` — four renders of the game's own code.
