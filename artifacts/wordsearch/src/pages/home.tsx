import React, { useEffect, useState, useRef, useCallback } from 'react';
import { getDailyPuzzle } from '../lib/rng';
import { Grid } from '../components/Grid';
import { WordList } from '../components/WordList';
import { Timer } from '../components/Timer';
import { CompletionModal } from '../components/CompletionModal';
import { ModeToggle } from '../components/mode-toggle';
import { Point } from '../lib/wordSearch';

function getLocalDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Subtract one calendar day from a YYYY-MM-DD string (UTC-safe)
function prevDay(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// Compute streak from the history array.
// A streak is the number of consecutive calendar days (ending today or yesterday)
// that appear in history. Today not yet completed still keeps the streak live.
function computeStreak(history: GameResult[], today: string): number {
  if (history.length === 0) return 0;
  const dates = new Set(history.map(h => h.date));
  // Start from today if completed, else try yesterday (streak still live)
  let cursor = dates.has(today) ? today : prevDay(today);
  if (!dates.has(cursor)) return 0;
  let count = 0;
  while (dates.has(cursor)) {
    count++;
    cursor = prevDay(cursor);
  }
  return count;
}

export interface FoundWordData {
  start: Point;
  end: Point;
  colorIndex: number;
  score: number;
}

export interface GameResult {
  date: string;       // YYYY-MM-DD
  score: number;
  time: number;       // seconds
  theme: string;
  hintsUsed: number;
  dayNumber: number;
}

const MAX_HINTS = 3;
const HINT_COST = 50;
const TIME_BONUS_MAX = 500;
const TIME_BONUS_DECAY = 2;

function wordScore(word: string) {
  return word.length * 10;
}

function timeBonus(seconds: number) {
  return Math.max(0, TIME_BONUS_MAX - Math.floor(seconds / TIME_BONUS_DECAY));
}

// ── localStorage helpers ──────────────────────────────────────────────────────
function loadHistory(): GameResult[] {
  try {
    return JSON.parse(localStorage.getItem('ws_history') || '[]');
  } catch {
    return [];
  }
}

function saveHistory(history: GameResult[]) {
  localStorage.setItem('ws_history', JSON.stringify(history));
}

// Upsert a result for today (replace if already exists, append otherwise)
function upsertResult(history: GameResult[], result: GameResult): GameResult[] {
  const filtered = history.filter(h => h.date !== result.date);
  return [...filtered, result];
}
// ─────────────────────────────────────────────────────────────────────────────

export default function Home() {
  const [dateStr] = useState(getLocalDateString);
  const puzzle = useRef(getDailyPuzzle(dateStr)).current;

  const [foundWords, setFoundWords] = useState<Record<string, FoundWordData>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCell, setHintCell] = useState<Point | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const [history, setHistory] = useState<GameResult[]>([]);

  // Derived from history — always recomputed, never stored separately
  const streak = computeStreak(history, dateStr);

  // Load persisted state on mount
  useEffect(() => {
    const hist = loadHistory();
    setHistory(hist);

    const savedDate = localStorage.getItem('ws_date');
    if (savedDate === dateStr) {
      const savedWords: Record<string, FoundWordData> =
        JSON.parse(localStorage.getItem('ws_found') || '{}');
      const savedTime = parseInt(localStorage.getItem('ws_time') || '0', 10);
      const savedComplete = localStorage.getItem('ws_complete') === 'true';
      const savedHints = parseInt(localStorage.getItem('ws_hints') || '0', 10);
      const savedScore = parseInt(localStorage.getItem('ws_score') || '0', 10);

      setFoundWords(savedWords);
      setTimeElapsed(savedTime);
      setIsComplete(savedComplete);
      setHintsUsed(savedHints);
      setFinalScore(savedScore);
      setIsPlaying(!savedComplete && Object.keys(savedWords).length > 0);
    }

    setIsLoaded(true);
  }, [dateStr]);

  // Persist in-progress game state (NOT streak — that lives in ws_history)
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('ws_date', dateStr);
    localStorage.setItem('ws_found', JSON.stringify(foundWords));
    localStorage.setItem('ws_time', timeElapsed.toString());
    localStorage.setItem('ws_complete', isComplete.toString());
    localStorage.setItem('ws_hints', hintsUsed.toString());
    localStorage.setItem('ws_score', finalScore.toString());
  }, [dateStr, foundWords, timeElapsed, isComplete, isLoaded, hintsUsed, finalScore]);

  const handleStartInteraction = useCallback(() => {
    if (!isPlaying && !isComplete) setIsPlaying(true);
  }, [isPlaying, isComplete]);

  const handleSelectionComplete = useCallback((points: Point[]) => {
    handleStartInteraction();
    if (isComplete) return;

    const wordForward = points.map(p => puzzle.grid[p.y][p.x]).join('');
    const wordBackward = points.slice().reverse().map(p => puzzle.grid[p.y][p.x]).join('');

    let matchedWord: string | null = null;
    let isReversed = false;

    if (puzzle.words.includes(wordForward) && !foundWords[wordForward]) {
      matchedWord = wordForward;
    } else if (puzzle.words.includes(wordBackward) && !foundWords[wordBackward]) {
      matchedWord = wordBackward;
      isReversed = true;
    }

    if (matchedWord) {
      const colorIndex = Object.keys(foundWords).length + 1;
      const pts = wordScore(matchedWord);
      const newFound: Record<string, FoundWordData> = {
        ...foundWords,
        [matchedWord]: {
          start: isReversed ? points[points.length - 1] : points[0],
          end: isReversed ? points[0] : points[points.length - 1],
          colorIndex,
          score: pts,
        },
      };
      setFoundWords(newFound);

      if (Object.keys(newFound).length === puzzle.words.length) {
        const wordTotal = Object.values(newFound).reduce((s, w) => s + w.score, 0);
        const bonus = timeBonus(timeElapsed);
        const hintPenalty = hintsUsed * HINT_COST;
        const total = Math.max(0, wordTotal + bonus - hintPenalty);

        setFinalScore(total);
        setIsComplete(true);
        setIsPlaying(false);

        // Persist result into history — this is the single source of truth for streak
        const result: GameResult = {
          date: dateStr,
          score: total,
          time: timeElapsed,
          theme: puzzle.theme,
          hintsUsed,
          dayNumber: puzzle.dayNumber,
        };
        setHistory(prev => {
          const updated = upsertResult(prev, result);
          saveHistory(updated);
          return updated;
        });
      }
    }
  }, [foundWords, isComplete, puzzle, timeElapsed, hintsUsed, dateStr, handleStartInteraction]);

  const handleHint = useCallback(() => {
    if (hintsUsed >= MAX_HINTS || isComplete) return;
    const unfound = puzzle.words.filter(w => !foundWords[w]);
    if (unfound.length === 0) return;
    const word = unfound[Math.floor(Math.random() * unfound.length)];
    const placement = puzzle.placements[word];
    if (!placement) return;
    setHintsUsed(h => h + 1);
    setHintCell(placement.start);
    setTimeout(() => setHintCell(null), 1800);
    if (!isPlaying) setIsPlaying(true);
  }, [hintsUsed, isComplete, puzzle, foundWords, isPlaying]);

  if (!isLoaded) return null;

  const wordsFoundCount = Object.keys(foundWords).length;
  const scoreRunning = Object.values(foundWords).reduce((s, w) => s + w.score, 0);

  // Last 3 completed games for the modal, most recent first
  const recentResults = [...history]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 3);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center bg-background text-foreground py-8 px-4 font-mono sm:py-12">

      {/* Header */}
      <div className="w-full max-w-4xl flex flex-col items-center mb-8 relative">
        <div className="absolute right-0 top-0 hidden sm:block">
          <ModeToggle />
        </div>
        <div className="w-full flex justify-between sm:justify-center mb-2 px-2 sm:px-0">
          <div className="text-xs tracking-widest text-muted-foreground uppercase">wordsearch.daily</div>
          <div className="sm:hidden -mt-1"><ModeToggle /></div>
        </div>

        <div className="flex items-center gap-4 w-full justify-between max-w-[800px]">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">{puzzle.theme}</h1>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-xs text-muted-foreground">#{puzzle.dayNumber}</span>
            <Timer isPlaying={isPlaying} initialTime={timeElapsed} onTick={setTimeElapsed} />
            <span className="text-xs text-muted-foreground">{scoreRunning} pts</span>
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-start justify-center gap-8 sm:gap-16">
        <div className="w-full sm:w-[min(460px,90vw)]" onPointerDownCapture={handleStartInteraction}>
          <Grid
            grid={puzzle.grid}
            foundWords={foundWords}
            onSelectionComplete={handleSelectionComplete}
            hintCell={hintCell}
          />
        </div>
        <div className="w-full sm:w-64 flex flex-col gap-6">
          <WordList words={puzzle.words} foundWords={foundWords} />

          {/* Hint button */}
          <div className="flex flex-col gap-1">
            <button
              onClick={handleHint}
              disabled={hintsUsed >= MAX_HINTS || isComplete}
              className="text-xs tracking-widest uppercase border border-border px-3 py-2 rounded-sm text-muted-foreground hover:text-foreground hover:border-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Hint {hintsUsed < MAX_HINTS ? `(${MAX_HINTS - hintsUsed} left)` : '(none left)'}
            </button>
            {hintsUsed > 0 && (
              <p className="text-[10px] text-muted-foreground">−{hintsUsed * HINT_COST} pts penalty</p>
            )}
          </div>

          {/* Progress */}
          <div className="text-xs text-muted-foreground">
            <div className="flex justify-between mb-1">
              <span>{wordsFoundCount} / {puzzle.words.length} found</span>
              <span>{scoreRunning} pts</span>
            </div>
            <div className="w-full h-px bg-border overflow-hidden rounded-full">
              <div
                className="h-full bg-foreground transition-all duration-500"
                style={{ width: `${(wordsFoundCount / puzzle.words.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rules box */}
      <div className="w-full max-w-4xl mt-12">
        <div className="border border-border rounded-sm px-5 py-4 text-xs text-muted-foreground leading-relaxed">
          <span className="uppercase tracking-widest text-foreground font-bold mr-3">How to play</span>
          Click and drag across letters in a straight line — horizontal, vertical, or diagonal — to select a word.
          Words can run forwards or backwards. Each word earns <span className="text-foreground">length × 10 pts</span>.
          Finish faster for a speed bonus (up to <span className="text-foreground">+{TIME_BONUS_MAX} pts</span>, losing 1 pt every {TIME_BONUS_DECAY}s).
          Use hints to flash the start of an unfound word, but each hint costs <span className="text-foreground">−{HINT_COST} pts</span>.
          A new theme drops every day at midnight.
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-4xl mt-6 mb-8 flex flex-col gap-1 items-center text-center">
        <p className="text-[10px] text-muted-foreground">
          © {new Date().getFullYear()} Prem Pandian. All rights reserved. Designed in Mountain View, California.
        </p>
        <p className="text-[10px] text-muted-foreground">
          Wordsearch Daily is provided for entertainment only. Content may contain errors.{' '}
          <a href="/legal" className="underline hover:text-foreground transition-colors">Disclaimers &amp; Legal</a>
        </p>
      </footer>

      <CompletionModal
        show={isComplete}
        time={timeElapsed}
        dayNumber={puzzle.dayNumber}
        theme={puzzle.theme}
        score={finalScore}
        hintsUsed={hintsUsed}
        streak={streak}
        recentResults={recentResults}
      />
    </div>
  );
}
