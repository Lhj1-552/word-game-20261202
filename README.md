[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Lhj1-552/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Lhj1-552/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Compound Quest

An original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Read the clue, then forge the compound word it describes by picking two root tiles in order — before the clock runs out.

## The twist

Every tray hides **trap compounds**: the roots can forge *other* real words. FIRE + FLY is a real word — but when the clue asks for a flower that follows the sun, it is the wrong answer, and the game tells you so. Read the clue, not just the tiles.

## How to play

- **Forge:** click two root tiles in order (or press keys **1–6**)
- **Hint:** H — marks one golden tile that belongs in the answer (−50 pts, 3 per game)
- **Pause:** P · **Restart:** R · **Mute:** M

10 rounds (3 easy, 4 medium, 3 hard), 3 hearts, 25 seconds a round. A fast forge earns a time bonus; forging rounds in a row builds a streak bonus. A wrong forge costs a heart and resets the streak; running out of time shows the answer and costs a heart.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network, no external assets. All art is letterpress paper-and-ink drawn on canvas; all sound is synthesised WebAudio. Deterministic: `?seed=N` fixes the rounds and trays, and `?shot=start|play|late|end&seed=1` stages the title, mid-round, late-round and game-over scenes.

## Layout

- `game/index.html` — page and canvas
- `game/src/config.js` — tuning and palette
- `game/src/words.js` — compound list, clues, trap lookup
- `game/src/rng.js` — seeded random numbers
- `game/src/audio.js` — synthesised sound effects
- `game/src/input.js` — keyboard and mouse
- `game/src/world.js` — rules and state: rounds, tray, forge, score, hearts, timer, hints
- `game/src/render.js` — canvas drawing and HUD
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — boot and fixed-step loop
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
