// Grid coordinate and placement helpers

export type Point = { x: number; y: number };

export const DIRECTIONS: Point[] = [
  { x: 1, y: 0 },   // right
  { x: 1, y: 1 },   // down-right
  { x: 0, y: 1 },   // down
  { x: -1, y: 1 },  // down-left
  { x: -1, y: 0 },  // left
  { x: -1, y: -1 }, // up-left
  { x: 0, y: -1 },  // up
  { x: 1, y: -1 }   // up-right
];

export interface Placement {
  word: string;
  start: Point;
  end: Point;
  direction: Point;
}

export function generateGrid(words: string[], size: number, random: () => number) {
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const placements: Record<string, Placement> = {};

  const canPlace = (word: string, startX: number, startY: number, dx: number, dy: number) => {
    let x = startX;
    let y = startY;
    for (let i = 0; i < word.length; i++) {
      if (x < 0 || x >= size || y < 0 || y >= size) return false;
      const existing = grid[y][x];
      if (existing !== null && existing !== word[i]) return false;
      x += dx;
      y += dy;
    }
    return true;
  };

  const place = (word: string, startX: number, startY: number, dx: number, dy: number) => {
    let x = startX;
    let y = startY;
    for (let i = 0; i < word.length; i++) {
      grid[y][x] = word[i];
      x += dx;
      y += dy;
    }
    placements[word] = {
      word,
      start: { x: startX, y: startY },
      end: { x: x - dx, y: y - dy },
      direction: { x: dx, y: dy }
    };
  };

  // Place each word
  for (const word of words) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 200) {
      attempts++;
      const dir = DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
      const startX = Math.floor(random() * size);
      const startY = Math.floor(random() * size);
      if (canPlace(word, startX, startY, dir.x, dir.y)) {
        place(word, startX, startY, dir.x, dir.y);
        placed = true;
      }
    }
    if (!placed) {
      console.warn(`Could not place word ${word}`);
      // In a real robust system, we would backtrack. 
      // For a 10x10 grid with 4-10 letter words, 10 words usually fit.
    }
  }

  // Fill empty spaces with random letters
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x] === null) {
        grid[y][x] = ALPHABET[Math.floor(random() * ALPHABET.length)];
      }
    }
  }

  return { grid: grid as string[][], placements };
}

export function getLinePoints(start: Point, end: Point): Point[] {
  const points: Point[] = [];
  const dx = Math.sign(end.x - start.x);
  const dy = Math.sign(end.y - start.y);
  
  // Must be a straight line (horizontal, vertical, or 45deg diagonal)
  if (dx !== 0 && dy !== 0 && Math.abs(end.x - start.x) !== Math.abs(end.y - start.y)) {
    return points;
  }

  let x = start.x;
  let y = start.y;
  points.push({ x, y });

  while (x !== end.x || y !== end.y) {
    x += dx;
    y += dy;
    points.push({ x, y });
  }

  return points;
}
