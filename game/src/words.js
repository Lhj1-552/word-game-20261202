// Compound Quest — the word list.
// Every compound is two everyday roots. The clue names what the compound
// means; the twist is that the tray also holds roots that forge OTHER real
// compounds (FIRE + FLY, BUTTER + FLY), so a hasty forge can spell a real
// word that is still the wrong answer.

export const COMPOUNDS = [
  // Tier 0 — familiar compounds, quick to spot.
  { roots: ['SUN', 'FLOWER'], clue: 'a flower that turns to follow the sun', tier: 0 },
  { roots: ['BUTTER', 'FLY'], clue: 'an insect with painted wings', tier: 0 },
  { roots: ['RAIN', 'BOW'], clue: 'a colour arc after the rain', tier: 0 },
  { roots: ['FIRE', 'FLY'], clue: 'a beetle that glows at night', tier: 0 },
  { roots: ['MOON', 'LIGHT'], clue: 'the light the moon lends the night', tier: 0 },
  { roots: ['STAR', 'FISH'], clue: 'a five-armed creature of the sea', tier: 0 },
  { roots: ['SNOW', 'BALL'], clue: "winter's ammunition", tier: 0 },
  { roots: ['CUP', 'CAKE'], clue: 'a tiny cake baked in a cup', tier: 0 },
  { roots: ['FOOT', 'BALL'], clue: 'kicked around a field by twenty-two players', tier: 0 },
  { roots: ['TEA', 'CUP'], clue: 'a small cup for a hot drink', tier: 0 },
  // Tier 1 — everyday words with a less obvious first root.
  { roots: ['BLACK', 'BERRY'], clue: 'a dark berry on a thorny bush', tier: 1 },
  { roots: ['HONEY', 'MOON'], clue: 'a trip for two newlyweds', tier: 1 },
  { roots: ['KEY', 'BOARD'], clue: 'where your fingers type', tier: 1 },
  { roots: ['BOOK', 'WORM'], clue: 'one who devours books', tier: 1 },
  { roots: ['LADY', 'BUG'], clue: 'a spotted red beetle', tier: 1 },
  { roots: ['POP', 'CORN'], clue: 'it bursts in the pan', tier: 1 },
  { roots: ['SEA', 'HORSE'], clue: 'a tiny horse of the sea', tier: 1 },
  { roots: ['WATER', 'FALL'], clue: 'a river falling off a cliff', tier: 1 },
  { roots: ['SUN', 'SHINE'], clue: 'warm light from a clear sky', tier: 1 },
  { roots: ['MOON', 'STONE'], clue: 'a gem that glows like the moon', tier: 1 },
  // Tier 2 — trickier: rare roots, lookalike traps, odd meanings.
  { roots: ['FIRE', 'WORK'], clue: 'it bursts bright in the night sky', tier: 2 },
  { roots: ['CROSS', 'WORD'], clue: 'a puzzle of crossing words', tier: 2 },
  { roots: ['BUTTER', 'SCOTCH'], clue: 'a sweet, buttery toffee', tier: 2 },
  { roots: ['JELLY', 'FISH'], clue: 'a stinging umbrella of the sea', tier: 2 },
  { roots: ['GRASS', 'HOPPER'], clue: 'it leaps through the grass', tier: 2 },
  { roots: ['HEDGE', 'HOG'], clue: 'a prickly garden visitor', tier: 2 },
  { roots: ['PINE', 'APPLE'], clue: 'a spiky fruit, neither pine nor apple', tier: 2 },
  { roots: ['WATER', 'MELON'], clue: 'a giant striped summer fruit', tier: 2 },
  { roots: ['MOON', 'WALK'], clue: 'a dance step that glides backwards', tier: 2 },
  { roots: ['BLACK', 'SMITH'], clue: 'one who forges iron at the anvil', tier: 2 },
];

// The compound word of an entry, e.g. SUN + FLOWER -> SUNFLOWER.
export function compoundWord(entry) {
  return entry.roots[0] + entry.roots[1];
}

// Every root that appears anywhere, for building decoy trays.
export function allRoots() {
  const seen = new Set();
  for (const entry of COMPOUNDS) {
    seen.add(entry.roots[0]);
    seen.add(entry.roots[1]);
  }
  return [...seen];
}

// Look up a compound by its two roots in either order; null when the pair
// forges no word in the list. Used for the "real word, wrong answer" hint.
export function findCompound(first, second) {
  for (const entry of COMPOUNDS) {
    const [a, b] = entry.roots;
    if ((a === first && b === second) || (a === second && b === first)) return entry;
  }
  return null;
}
