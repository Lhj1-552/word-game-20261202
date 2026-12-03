// Compound Quest — canvas drawing and HUD.
// Everything the player sees is drawn here from the world state: the title
// screen with its how-to-play panel, the clue, the forge slots, the tile
// tray, the timer, the feedback line and the end screen. This module also
// registers the clickable rectangles of the frame it just drew.

import { FONTS, PALETTE, TUNING } from './config.js';
import { MODES, PHASES } from './world.js';
import { compoundWord } from './words.js';

const W = TUNING.width;
const H = TUNING.height;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function card(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = PALETTE.shadow;
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.restore();
}

function centerText(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function leftText(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function formatScore(score) {
  return score.toLocaleString('en-US');
}

const HOW_TO_LINES = [
  '1.  Read the clue — it describes one compound word.',
  '2.  Click two root tiles, in order, to forge it. Keys 1–6 work too.',
  '3.  Beware the trap: some tiles forge OTHER real words (FIRE + FLY).',
  '4.  10 rounds · 3 hearts · 25 seconds a round. Fast forges earn more.',
  '5.  H spends a hint (−50 pts): one golden tile belongs in the answer.',
  'The twist: every tray hides trap compounds — a real word can still',
  'be the wrong answer. Read the clue, not just the tiles.',
];

function drawHowToPanel(ctx, x, y, w, h) {
  card(ctx, x, y, w, h, PALETTE.tile);
  centerText(ctx, 'HOW TO PLAY', x + w / 2, y + 34, `bold 26px ${FONTS.display}`, PALETTE.coral);
  HOW_TO_LINES.forEach((line, i) => {
    leftText(ctx, line, x + 36, y + 76 + i * 32, `19px ${FONTS.body}`, PALETTE.ink);
  });
}

function drawTopBar(ctx, world) {
  // Hearts, top left.
  for (let i = 0; i < TUNING.hearts; i++) {
    const filled = i < world.hearts;
    ctx.font = '30px serif';
    ctx.fillStyle = filled ? PALETTE.coral : '#c9bda0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(filled ? '♥' : '♡', 60 + i * 36, 44);
  }
  // Score, top centre.
  centerText(ctx, `SCORE  ${formatScore(world.score)}`, W / 2, 40, `bold 34px ${FONTS.display}`, PALETTE.ink);
  // Round, top right.
  ctx.font = `bold 24px ${FONTS.body}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ROUND ${Math.min(world.round, TUNING.roundsPerGame)} / ${TUNING.roundsPerGame}`, W - 60, 44);
  // Timer bar.
  const frac = Math.max(0, world.timeLeft / TUNING.secondsPerRound);
  const barColor = world.timeLeft <= 5 ? PALETTE.danger : world.timeLeft <= 10 ? PALETTE.gold : PALETTE.teal;
  ctx.fillStyle = '#ddd2b4';
  roundRect(ctx, 60, 66, W - 120, 10, 5);
  ctx.fill();
  ctx.fillStyle = barColor;
  if (frac > 0) {
    roundRect(ctx, 60, 66, (W - 120) * frac, 10, 5);
    ctx.fill();
  }
  ctx.font = `bold 18px ${FONTS.body}`;
  ctx.fillStyle = barColor;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(world.timeLeft)}s`, W - 60, 92);
}

function drawClue(ctx, world) {
  card(ctx, 60, 104, W - 120, 104, PALETTE.tile);
  centerText(ctx, `CLUE — ROUND ${world.round}`, W / 2, 132, `bold 16px ${FONTS.body}`, PALETTE.coral);
  centerText(ctx, `“${world.entry.clue}”`, W / 2, 168, `italic 32px ${FONTS.display}`, PALETTE.ink);
}

function drawSlots(ctx, world) {
  const slotW = 240;
  const slotH = 64;
  const gap = 70;
  const x0 = (W - (slotW * 2 + gap)) / 2;
  const y = 236;
  for (let i = 0; i < 2; i++) {
    const root = world.picked[i] !== undefined ? world.tray[world.picked[i]] : null;
    ctx.fillStyle = root ? PALETTE.tilePicked : PALETTE.slot;
    ctx.strokeStyle = root ? PALETTE.gold : '#c9bda0';
    ctx.lineWidth = 2;
    roundRect(ctx, x0 + i * (slotW + gap), y, slotW, slotH, 12);
    ctx.fill();
    ctx.stroke();
    centerText(ctx, root ?? '?', x0 + i * (slotW + gap) + slotW / 2, y + slotH / 2 + 1, `bold 30px ${FONTS.display}`, root ? PALETTE.ink : '#a08e6d');
  }
  centerText(ctx, '+', W / 2, y + slotH / 2, `bold 36px ${FONTS.display}`, PALETTE.coral);
}

function drawTiles(ctx, world, hover) {
  const tileW = 180;
  const tileH = 104;
  const gap = 16;
  const total = tileW * TUNING.traySize + gap * (TUNING.traySize - 1);
  const x0 = (W - total) / 2;
  const y = 332;
  world.tray.forEach((root, i) => {
    const x = x0 + i * (tileW + gap);
    const isPicked = world.picked.includes(i);
    const isHinted = world.hinted === i;
    const isHover = hover === `tile-${i}`;
    const lift = isHover && !isPicked ? -4 : 0;
    ctx.save();
    ctx.shadowColor = PALETTE.shadow;
    ctx.shadowBlur = isPicked ? 4 : 10;
    ctx.shadowOffsetY = isPicked ? 1 : 4;
    ctx.fillStyle = isPicked ? PALETTE.tilePicked : isHinted ? PALETTE.tileHint : PALETTE.tile;
    roundRect(ctx, x, y + lift, tileW, tileH, 14);
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = isHinted ? 4 : 2;
    ctx.strokeStyle = isHinted ? PALETTE.gold : isPicked ? PALETTE.gold : '#d8cba6';
    roundRect(ctx, x, y + lift, tileW, tileH, 14);
    ctx.stroke();
    if (isHinted) centerText(ctx, '★', x + tileW - 22, y + lift + 22, '20px serif', PALETTE.gold);
    centerText(ctx, root, x + tileW / 2, y + lift + tileH / 2 - 8, `bold 30px ${FONTS.display}`, PALETTE.ink);
    centerText(ctx, `${i + 1}`, x + tileW / 2, y + lift + tileH - 22, `14px ${FONTS.body}`, PALETTE.inkSoft);
  });
  return { x: x0, y, w: total, h: tileH };
}

function drawFeedback(ctx, world) {
  const color = world.feedback.tone === 'good' ? PALETTE.good : world.feedback.tone === 'bad' ? PALETTE.danger : PALETTE.inkSoft;
  centerText(ctx, world.feedback.text, W / 2, 478, `20px ${FONTS.body}`, color);
}

function drawBottomBar(ctx, world, hover) {
  // Hint button.
  const hintLabel = `HINT  (${world.hintsLeft} left)`;
  const hintEnabled = world.hintsLeft > 0 && world.hinted === null && world.phase === PHASES.playing;
  ctx.fillStyle = hintEnabled ? PALETTE.teal : '#b9ac8d';
  roundRect(ctx, 60, 520, 210, 48, 12);
  ctx.fill();
  centerText(ctx, hintLabel, 165, 545, `bold 19px ${FONTS.body}`, '#fffaf0');
  // Streak, centre.
  const streakText = world.streak > 1 ? `STREAK ×${world.streak}  —  +${world.streak * TUNING.streakBonus} pts a forge` : world.streak === 1 ? 'STREAK ×1' : 'No streak yet — forge two in a row!';
  centerText(ctx, streakText, W / 2, 545, `20px ${FONTS.body}`, world.streak > 1 ? PALETTE.coral : PALETTE.inkSoft);
  // Help button.
  ctx.fillStyle = hover === 'help' ? PALETTE.ink : PALETTE.inkSoft;
  roundRect(ctx, W - 270, 520, 210, 48, 12);
  ctx.fill();
  centerText(ctx, 'HOW TO PLAY  (?)', W - 165, 545, `bold 19px ${FONTS.body}`, '#fffaf0');
  // Keys line.
  centerText(ctx, 'Keys 1–6 pick tiles  ·  H hint  ·  P pause  ·  R restart  ·  M mute', W / 2, 610, `16px ${FONTS.body}`, PALETTE.inkSoft);
}

function drawBanner(ctx, world) {
  if (world.phase !== PHASES.banner && world.phase !== PHASES.locked) return;
  const good = world.phase === PHASES.banner;
  const forge = world.lastForge;
  if (!forge) return;
  ctx.save();
  ctx.fillStyle = 'rgba(246, 239, 221, 0.82)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, W / 2 - 330, 250, 660, 200, good ? '#eef5ee' : '#f9ece8');
  centerText(ctx, good ? 'FORGED!' : 'NOT QUITE', W / 2, 296, `bold 30px ${FONTS.display}`, good ? PALETTE.good : PALETTE.danger);
  centerText(ctx, forge.word, W / 2, 356, `bold 52px ${FONTS.display}`, PALETTE.ink);
  centerText(
    ctx,
    good ? `+${forge.points} points` : world.feedback.text,
    W / 2,
    406,
    `20px ${FONTS.body}`,
    good ? PALETTE.good : PALETTE.danger,
  );
  ctx.restore();
}

function drawTitle(ctx, world) {
  centerText(ctx, 'COMPOUND QUEST', W / 2, 118, `bold 76px ${FONTS.display}`, PALETTE.ink);
  centerText(ctx, 'Forge compound words from root tiles — before the clock runs out.', W / 2, 172, `italic 24px ${FONTS.display}`, PALETTE.inkSoft);
  drawHowToPanel(ctx, 240, 210, 800, 330);
  centerText(ctx, `BEST  ${formatScore(world.best)}`, W / 2, 578, `bold 22px ${FONTS.body}`, PALETTE.inkSoft);
  centerText(ctx, 'Press ENTER or click to play', W / 2, 622, `bold 24px ${FONTS.body}`, PALETTE.coral);
}

function drawHelpOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(34, 48, 60, 0.55)';
  ctx.fillRect(0, 0, W, H);
  drawHowToPanel(ctx, 240, 130, 800, 330);
  ctx.fillStyle = PALETTE.coral;
  roundRect(ctx, W / 2 - 110, 490, 220, 52, 12);
  ctx.fill();
  centerText(ctx, 'CLOSE', W / 2, 517, `bold 20px ${FONTS.body}`, '#fffaf0');
  ctx.restore();
}

function drawOver(ctx, world) {
  const accuracy = world.attempts > 0 ? Math.round((world.correctCount / world.attempts) * 100) : 0;
  centerText(ctx, world.won ? 'QUEST COMPLETE!' : 'GAME OVER', W / 2, 150, `bold 68px ${FONTS.display}`, world.won ? PALETTE.teal : PALETTE.coral);
  centerText(
    ctx,
    world.won ? 'Every clue forged — a true wordsmith.' : 'Out of hearts — the words got away this time.',
    W / 2,
    206,
    `italic 24px ${FONTS.display}`,
    PALETTE.inkSoft,
  );
  card(ctx, 340, 250, 600, 230, PALETTE.tile);
  centerText(ctx, 'FINAL SCORE', 640, 288, `bold 18px ${FONTS.body}`, PALETTE.coral);
  centerText(ctx, formatScore(world.score), 640, 342, `bold 58px ${FONTS.display}`, PALETTE.ink);
  centerText(ctx, `Rounds solved  ${world.solved} / ${TUNING.roundsPerGame}      Best streak  ×${world.bestStreak}      Accuracy  ${accuracy}%`, 640, 404, `20px ${FONTS.body}`, PALETTE.ink);
  centerText(ctx, `BEST  ${formatScore(world.best)}`, 640, 444, `bold 20px ${FONTS.body}`, PALETTE.inkSoft);
  centerText(ctx, 'Press R or ENTER to play again', W / 2, 540, `bold 24px ${FONTS.body}`, PALETTE.coral);
}

// Draw one frame and register this frame's clickable areas.
export function render(ctx, world, input) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, W, H);
  // Paper frame.
  ctx.strokeStyle = '#ddd2b4';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  const hover = input ? input.hoverName() : null;
  const areas = {};
  if (world.mode === MODES.title) {
    drawTitle(ctx, world);
    areas.start = { x: 0, y: 0, w: W, h: H };
  } else if (world.mode === MODES.over) {
    drawOver(ctx, world);
    areas.restart = { x: 0, y: 0, w: W, h: H };
  } else {
    drawTopBar(ctx, world);
    drawClue(ctx, world);
    drawSlots(ctx, world);
    drawTiles(ctx, world, hover);
    drawFeedback(ctx, world);
    drawBottomBar(ctx, world, hover);
    world.tray.forEach((_, i) => {
      const tileW = 180;
      const gap = 16;
      const total = tileW * TUNING.traySize + gap * (TUNING.traySize - 1);
      const x0 = (W - total) / 2;
      areas[`tile-${i}`] = { x: x0 + i * (tileW + gap), y: 332, w: tileW, h: 104 };
    });
    areas.hint = { x: 60, y: 520, w: 210, h: 48 };
    areas.help = { x: W - 270, y: 520, w: 210, h: 48 };
    if (world.paused) {
      ctx.save();
      ctx.fillStyle = 'rgba(246, 239, 221, 0.85)';
      ctx.fillRect(0, 0, W, H);
      centerText(ctx, 'PAUSED', W / 2, 340, `bold 64px ${FONTS.display}`, PALETTE.ink);
      centerText(ctx, 'Press P to carry on', W / 2, 400, `22px ${FONTS.body}`, PALETTE.inkSoft);
      ctx.restore();
    }
    drawBanner(ctx, world);
    if (world.helpOpen) {
      drawHelpOverlay(ctx);
      areas['close-help'] = { x: W / 2 - 110, y: 490, w: 220, h: 52 };
    }
  }
  if (input) input.setAreas(areas);
}
