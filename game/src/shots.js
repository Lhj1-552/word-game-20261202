// Compound Quest — staged screenshot scenes.
// `?shot=start|play|late|end&seed=N` drives the real game rules into a
// readable scene: the title screen with its how-to-play panel, a mid-round
// forge in progress, a late round with a streak and a heart lost, and the
// game-over screen. Nothing here draws a fake frame; each scene is produced
// by playing the game through its own world functions.

import { MODES, pickTile, startGame, updateWorld } from './world.js';
import { TUNING } from './config.js';

// An input that never presses anything: the scenes drive the world by
// calling its functions, then let the fixed-step update settle the timers.
const idleInput = {
  consumeKey: () => false,
  consumeClick: () => false,
  endStep: () => {},
  mouse: { x: -1, y: -1 },
};

function step(world, seconds) {
  const steps = Math.round(seconds / TUNING.stepSeconds);
  for (let i = 0; i < steps; i++) {
    updateWorld(world, TUNING.stepSeconds, idleInput, null);
    if (world.mode === MODES.over) break;
  }
}

// Forge the current round's answer through the real pick path.
function solveRound(world) {
  const first = world.tray.indexOf(world.entry.roots[0]);
  const second = world.tray.indexOf(world.entry.roots[1]);
  pickTile(world, first, null);
  pickTile(world, second, null);
  step(world, TUNING.correctBannerSeconds + 0.1);
}

// Forge a wrong pair through the real pick path: two tiles that do not
// make the answer (a trap compound when the tray holds one).
function forgeWrong(world) {
  const need = new Set(world.entry.roots);
  const wrong = world.tray.map((_, i) => i).filter((i) => !need.has(world.tray[i]));
  pickTile(world, wrong[0], null);
  pickTile(world, wrong[1], null);
  step(world, TUNING.wrongLockoutSeconds + 0.1);
}

// Stage one of the four named scenes on a fresh world.
export function applyShot(world, shot) {
  if (shot === 'start') {
    world.mode = MODES.title;
    world.best = 1250;
    return;
  }
  startGame(world);
  if (shot === 'play') {
    // Solve round 1, then pick one root of round 2 and leave the clock
    // running, so the frame holds a score, a streak, a picked tile and a
    // live clue.
    solveRound(world);
    world.timeLeft = 18.4;
    const first = world.tray.indexOf(world.entry.roots[0]);
    pickTile(world, first, null);
    return;
  }
  if (shot === 'late') {
    // Solve six rounds, lose a heart on the seventh, and leave round 8 in
    // progress with a streak and a score worth showing.
    for (let i = 0; i < 6; i++) solveRound(world);
    forgeWrong(world);
    solveRound(world);
    world.timeLeft = 12.0;
    return;
  }
  if (shot === 'end') {
    // Lose all three hearts through the real wrong-forge path, so the
    // game-over screen shows a real final score and real stats.
    solveRound(world);
    forgeWrong(world);
    forgeWrong(world);
    forgeWrong(world);
    step(world, 0.5);
    world.mode = MODES.over;
    return;
  }
  // Unknown shot name: leave the title screen up.
  world.mode = MODES.title;
}
