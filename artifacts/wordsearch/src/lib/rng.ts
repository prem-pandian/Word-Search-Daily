import { THEMES } from "./themes";
import { generateGrid } from "./wordSearch";

// Simple seeded PRNG (mulberry32)
export function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stable 53-bit hash of a string (cyrb53)
function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)) >>> 0;
}

// Fisher-Yates shuffle of an array using a seeded PRNG
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Theme selection: zero-repeats within a full cycle ────────────────────────
//
// Days are partitioned into cycles of THEMES.length days each.
// Within every cycle, each theme appears exactly once (like a shuffled deck).
// The shuffle order varies per cycle, so the sequence feels fresh year to year.
// With 370+ themes this guarantees no repeat for over a year.
//
function pickTheme(dayNumber: number) {
  const cycleLength = THEMES.length;
  const cycleIndex = Math.floor((dayNumber - 1) / cycleLength);
  const positionInCycle = (dayNumber - 1) % cycleLength;

  // Each cycle gets a distinct shuffle seeded by its index
  const cycleSeed = cyrb53(`cycle-${cycleIndex}`);
  const cycleRng = mulberry32(cycleSeed);
  const shuffled = shuffle(THEMES, cycleRng);

  return shuffled[positionInCycle];
}

// ── Date helpers ─────────────────────────────────────────────────────────────

function dateToSeed(dateStr: string): number {
  return cyrb53(dateStr);
}

// ── Public API ───────────────────────────────────────────────────────────────

export function getDailyPuzzle(dateStr: string) {
  // Use Jan 1 2024 as the epoch for puzzle numbering
  const epoch = new Date("2024-01-01T00:00:00Z");
  const today = new Date(`${dateStr}T00:00:00Z`);
  const dayNumber =
    Math.floor((today.getTime() - epoch.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Pick theme deterministically with no intra-cycle repeats
  const theme = pickTheme(dayNumber);

  // Use a separate per-date seed for word shuffle + grid generation
  const seed = dateToSeed(dateStr);
  const random = mulberry32(seed);

  const words = [...theme.words].sort(() => random() - 0.5);
  const { grid, placements } = generateGrid(words, 10, random);

  return {
    dayNumber,
    theme: theme.name,
    words: theme.words, // original order for display
    grid,
    placements,
    seed,
  };
}
