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

function dateDiffDays(a: string, b: string) {
  return Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86400000);
}

export interface FoundWordData {
  start: Point;
  end: Point;
  colorIndex: number;
  score: number;
}

const MAX_HINTS = 3;
const HINT_COST = 50;
const TIME_BONUS_MAX = 500;
const TIME_BONUS_DECAY = 2; // lose 1 point every N seconds

function wordScore(word: string) {
  return word.length * 10;
}

function timeBonus(seconds: number) {
  return Math.max(0, TIME_BONUS_MAX - Math.floor(seconds / TIME_BONUS_DECAY));
}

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
  const [streak, setStreak] = useState(1);

  // Load state from localStorage
  useEffect(() => {
    const savedDate = localStorage.getItem('ws_date');
    if (savedDate === dateStr) {
      const savedWords = JSON.parse(localStorage.getItem('ws_found') || '{}');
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

    // Compute streak
    const lastCompleted = localStorage.getItem('ws_last_completed');
    const storedStreak = parseInt(localStorage.getItem('ws_streak') || '1', 10);
    if (lastCompleted) {
      const diff = dateDiffDays(dateStr, lastCompleted);
      if (diff === 0) setStreak(storedStreak); // today already counted
      else if (diff === 1) setStreak(storedStreak); // yesterday completed, streak still live
      else setStreak(1); // broke streak
    }

    setIsLoaded(true);
  }, [dateStr]);

  // Persist state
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

        // Update streak
        const lastCompleted = localStorage.getItem('ws_last_completed');
        const storedStreak = parseInt(localStorage.getItem('ws_streak') || '1', 10);
        let newStreak = 1;
        if (lastCompleted) {
          const diff = dateDiffDays(dateStr, lastCompleted);
          if (diff === 1) newStreak = storedStreak + 1;
          else if (diff === 0) newStreak = storedStreak;
          else newStreak = 1;
        }
        setStreak(newStreak);
        localStorage.setItem('ws_last_completed', dateStr);
        localStorage.setItem('ws_streak', newStreak.toString());
      }
    }
  }, [foundWords, isComplete, puzzle, timeElapsed, hintsUsed, dateStr, handleStartInteraction]);

  // Hint: flash start cell of a random unfound word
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
      />
    </div>
  );
}
