// Compound Quest — tuning and palette.
// One file holds every number and colour the game uses, so balance and look
// change here and nowhere else.

export const TUNING = {
  width: 1280,
  height: 720,
  roundsPerGame: 10,
  hearts: 3,
  secondsPerRound: 25,
  traySize: 6,
  hintsPerGame: 3,
  hintCost: 50,
  basePoints: 100,
  timeBonusPerSecond: 4,
  streakBonus: 25,
  correctBannerSeconds: 1.6,
  wrongLockoutSeconds: 1.1,
  timeoutLockoutSeconds: 1.4,
  stepSeconds: 1 / 60,
};

export const PALETTE = {
  paper: '#f6efdd',
  paperDark: '#efe4c8',
  ink: '#22303c',
  inkSoft: '#5a6a75',
  coral: '#e2603f',
  teal: '#2a7f6f',
  gold: '#d9a441',
  tile: '#fffaf0',
  tilePicked: '#ffe9b8',
  tileHint: '#fff3c4',
  slot: '#e7dcc0',
  danger: '#c0392b',
  good: '#2a7f6f',
  shadow: 'rgba(34, 48, 60, 0.18)',
};

export const FONTS = {
  display: 'Georgia, "Times New Roman", serif',
  body: '"Trebuchet MS", Verdana, sans-serif',
};
