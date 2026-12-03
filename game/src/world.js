// Compound Quest — rules and state.
// One round: a clue names a compound word, the tray holds its two roots
// among four decoys, and the player forges the answer by picking two tiles
// in order. The twist: decoys can forge OTHER real compounds, so a wrong
// forge may spell a real word that is still not the answer — and the game
// says so. Ten rounds, three hearts, a 25-second timer per round.

import { TUNING } from './config.js';
import { COMPOUNDS, allRoots, compoundWord, findCompound } from './words.js';
import { makeRng, sample, shuffle } from './rng.js';

export const MODES = { title: 'title', play: 'play', over: 'over' };
export const PHASES = { playing: 'playing', banner: 'banner', locked: 'locked' };

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    mode: MODES.title,
    best: 0,
    plan: [],
    round: 0,
    entry: null,
    tray: [],
    picked: [],
    hinted: null,
    hearts: TUNING.hearts,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    attempts: 0,
    correctCount: 0,
    hintsLeft: TUNING.hintsPerGame,
    timeLeft: TUNING.secondsPerRound,
    phase: PHASES.playing,
    phaseTime: 0,
    feedback: { text: 'Forge the compound word the clue describes.', tone: 'info' },
    lastForge: null,
    paused: false,
    helpOpen: false,
    won: false,
    lastTickSecond: -1,
  };
}

// The ten rounds: three easy, four medium, three hard, shuffled.
function buildPlan(rng) {
  const byTier = (tier) => COMPOUNDS.filter((entry) => entry.tier === tier);
  const picked = [
    ...sample(rng, byTier(0), 3),
    ...sample(rng, byTier(1), 4),
    ...sample(rng, byTier(2), 3),
  ];
  return shuffle(rng, picked);
}

export function startGame(world) {
  world.plan = buildPlan(world.rng);
  world.mode = MODES.play;
  world.round = 0;
  world.hearts = TUNING.hearts;
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.solved = 0;
  world.attempts = 0;
  world.correctCount = 0;
  world.hintsLeft = TUNING.hintsPerGame;
  world.paused = false;
  world.helpOpen = false;
  world.won = false;
  startRound(world);
}

function startRound(world) {
  world.round += 1;
  world.entry = world.plan[world.round - 1];
  const pool = allRoots().filter((root) => !world.entry.roots.includes(root));
  const decoys = sample(world.rng, pool, TUNING.traySize - world.entry.roots.length);
  world.tray = shuffle(world.rng, [...world.entry.roots, ...decoys]);
  world.picked = [];
  world.hinted = null;
  world.timeLeft = TUNING.secondsPerRound;
  world.phase = PHASES.playing;
  world.phaseTime = 0;
  world.lastForge = null;
  world.lastTickSecond = -1;
  world.feedback = { text: 'Forge the compound word the clue describes.', tone: 'info' };
}

function finishGame(world, won) {
  world.mode = MODES.over;
  world.won = won;
  if (world.score > world.best) world.best = world.score;
}

// Pick (or unpick) a tile by tray index; forging happens the moment a
// second tile is picked.
export function pickTile(world, index, sfx) {
  if (world.mode !== MODES.play || world.phase !== PHASES.playing) return;
  if (world.paused || world.helpOpen) return;
  if (index < 0 || index >= world.tray.length) return;
  const at = world.picked.indexOf(index);
  if (at !== -1) {
    world.picked.splice(at, 1);
    if (sfx) sfx.playClick();
    return;
  }
  if (world.picked.length >= 2) return;
  world.picked.push(index);
  if (sfx) sfx.playPick();
  if (world.picked.length === 2) forge(world, sfx);
}

function forge(world, sfx) {
  const [first, second] = world.picked.map((index) => world.tray[index]);
  const [needFirst, needSecond] = world.entry.roots;
  world.attempts += 1;
  if (first === needFirst && second === needSecond) {
    const points = TUNING.basePoints + Math.ceil(world.timeLeft) * TUNING.timeBonusPerSecond + world.streak * TUNING.streakBonus;
    world.score += points;
    world.streak += 1;
    world.bestStreak = Math.max(world.bestStreak, world.streak);
    world.solved += 1;
    world.correctCount += 1;
    world.lastForge = { word: compoundWord(world.entry), points, correct: true };
    world.feedback = { text: `${first} + ${second} = ${compoundWord(world.entry)}!  +${points} points`, tone: 'good' };
    world.phase = PHASES.banner;
    world.phaseTime = TUNING.correctBannerSeconds;
    if (sfx) sfx.playCorrect();
    return;
  }
  // Wrong: a heart goes, the streak resets, and the feedback names what
  // the two roots actually made, when they made a real word at all.
  world.hearts -= 1;
  world.streak = 0;
  const trap = findCompound(first, second);
  const made = trap ? `That makes ${compoundWord(trap)} — a real word, but not the answer.` : 'No word there — those roots do not join.';
  world.feedback = { text: made, tone: 'bad' };
  world.lastForge = { word: first + second, points: 0, correct: false };
  world.phase = PHASES.locked;
  world.phaseTime = TUNING.wrongLockoutSeconds;
  if (sfx) sfx.playWrong();
}

// Spend a hint: one golden tile is a root of the answer. Costs points.
export function useHint(world, sfx) {
  if (world.mode !== MODES.play || world.phase !== PHASES.playing) return;
  if (world.paused || world.helpOpen || world.hintsLeft <= 0 || world.hinted !== null) return;
  world.hintsLeft -= 1;
  world.score = Math.max(0, world.score - TUNING.hintCost);
  world.hinted = world.tray.indexOf(world.entry.roots[0]);
  world.feedback = { text: `Hint: a golden tile belongs in the answer. (−${TUNING.hintCost} points)`, tone: 'info' };
  if (sfx) sfx.playClick();
}

function loseRoundByTimeout(world, sfx) {
  world.hearts -= 1;
  world.streak = 0;
  world.feedback = { text: `Time! The answer was ${compoundWord(world.entry)}.`, tone: 'bad' };
  world.lastForge = { word: compoundWord(world.entry), points: 0, correct: false };
  world.phase = PHASES.locked;
  world.phaseTime = TUNING.timeoutLockoutSeconds;
  if (sfx) sfx.playWrong();
}

function advanceAfterLockout(world) {
  world.picked = [];
  if (world.hearts <= 0) {
    finishGame(world, false);
    return;
  }
  if (world.round >= TUNING.roundsPerGame) {
    finishGame(world, world.solved >= TUNING.roundsPerGame);
    return;
  }
  startRound(world);
}

export function updateWorld(world, dt, input, sfx) {
  if (world.mode === MODES.title) {
    if (input.consumeKey('enter') || input.consumeClick('start')) {
      if (sfx) sfx.ensureAudio();
      startGame(world);
      if (sfx) sfx.playClick();
    }
    return;
  }
  if (world.mode === MODES.over) {
    if (input.consumeKey('r') || input.consumeKey('enter') || input.consumeClick('restart')) {
      startGame(world);
      if (sfx) sfx.playClick();
    }
    return;
  }
  // Playing.
  if (input.consumeKey('p')) world.paused = !world.paused;
  if (input.consumeClick('help')) {
    world.helpOpen = true;
    if (sfx) sfx.playClick();
  }
  if (input.consumeClick('close-help')) {
    world.helpOpen = false;
    if (sfx) sfx.playClick();
  }
  if (input.consumeKey('r')) {
    startGame(world);
    return;
  }
  if (world.paused || world.helpOpen) return;
  if (world.phase === PHASES.banner || world.phase === PHASES.locked) {
    world.phaseTime -= dt;
    if (world.phaseTime <= 0) {
      const wasBanner = world.phase === PHASES.banner;
      advanceAfterLockout(world);
      if (wasBanner && world.mode === MODES.over && sfx && world.won) sfx.playWin();
    }
    return;
  }
  // Countdown.
  world.timeLeft -= dt;
  const whole = Math.ceil(world.timeLeft);
  if (world.timeLeft <= 5 && whole !== world.lastTickSecond) {
    world.lastTickSecond = whole;
    if (sfx) sfx.playTick();
  }
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    loseRoundByTimeout(world, sfx);
    return;
  }
  // Tile keys 1..6 and clicks.
  for (let i = 0; i < world.tray.length; i++) {
    if (input.consumeKey(String(i + 1)) || input.consumeClick(`tile-${i}`)) {
      pickTile(world, i, sfx);
      if (world.phase !== PHASES.playing) return;
    }
  }
  if (input.consumeKey('h') || input.consumeClick('hint')) useHint(world, sfx);
}
