import { THEMES } from "./themes";
import { generateGrid } from "./wordSearch";

// Simple seeded PRNG (mulberry32)
export function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

// Convert a date string (YYYY-MM-DD) to a seed number
function dateToSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
}

// Get the daily puzzle state based on the current local date
export function getDailyPuzzle(dateStr: string) {
  // Use Jan 1 2024 as the epoch for puzzle numbering
  const epoch = new Date("2024-01-01T00:00:00Z");
  const today = new Date(`${dateStr}T00:00:00Z`);
  const dayNumber = Math.floor((today.getTime() - epoch.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const seed = dateToSeed(dateStr);
  const random = mulberry32(seed);

  // Pick a theme
  const themeIndex = Math.floor(random() * THEMES.length);
  const theme = THEMES[themeIndex];

  // Shuffle the words for this theme slightly just to be safe,
  // though they are fixed 10 words, they will be placed in order of the shuffled list.
  const words = [...theme.words].sort(() => random() - 0.5);

  // Generate grid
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
