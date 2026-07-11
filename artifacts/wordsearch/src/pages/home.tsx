import React, { useEffect, useState, useRef } from 'react';
import { getDailyPuzzle } from '../lib/rng';
import { Grid } from '../components/Grid';
import { WordList } from '../components/WordList';
import { Timer } from '../components/Timer';
import { CompletionModal } from '../components/CompletionModal';
import { ModeToggle } from '../components/mode-toggle';
import { Point } from '../lib/wordSearch';

// Current local date (YYYY-MM-DD)
function getLocalDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface FoundWordData {
  start: Point;
  end: Point;
  colorIndex: number;
}

export default function Home() {
  const [dateStr] = useState(getLocalDateString);
  const puzzle = useRef(getDailyPuzzle(dateStr)).current;
  
  const [foundWords, setFoundWords] = useState<Record<string, FoundWordData>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from local storage
  useEffect(() => {
    const savedDate = localStorage.getItem('ws_date');
    if (savedDate === dateStr) {
      const savedWords = JSON.parse(localStorage.getItem('ws_found') || '{}');
      const savedTime = parseInt(localStorage.getItem('ws_time') || '0', 10);
      const savedComplete = localStorage.getItem('ws_complete') === 'true';
      
      setFoundWords(savedWords);
      setTimeElapsed(savedTime);
      setIsComplete(savedComplete);
      setIsPlaying(!savedComplete && Object.keys(savedWords).length > 0); // Resume playing if partially done
    }
    setIsLoaded(true);
  }, [dateStr]);

  // Save state to local storage when it changes
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('ws_date', dateStr);
    localStorage.setItem('ws_found', JSON.stringify(foundWords));
    localStorage.setItem('ws_time', timeElapsed.toString());
    localStorage.setItem('ws_complete', isComplete.toString());
  }, [dateStr, foundWords, timeElapsed, isComplete, isLoaded]);

  // Start timer on first interaction if not started
  const handleStartInteraction = () => {
    if (!isPlaying && !isComplete) {
      setIsPlaying(true);
    }
  };

  const handleSelectionComplete = (points: Point[]) => {
    handleStartInteraction();
    
    if (isComplete) return;

    // Get the word forward and backward
    const wordForward = points.map(p => puzzle.grid[p.y][p.x]).join('');
    const wordBackward = points.slice().reverse().map(p => puzzle.grid[p.y][p.x]).join('');

    // Check if either direction is in our target words and not yet found
    let matchedWord = null;
    let isReversed = false;
    
    if (puzzle.words.includes(wordForward) && !foundWords[wordForward]) {
      matchedWord = wordForward;
    } else if (puzzle.words.includes(wordBackward) && !foundWords[wordBackward]) {
      matchedWord = wordBackward;
      isReversed = true;
    }

    if (matchedWord) {
      const colorIndex = Object.keys(foundWords).length + 1; // 1 to 10
      const newFound = {
        ...foundWords,
        [matchedWord]: {
          start: isReversed ? points[points.length - 1] : points[0],
          end: isReversed ? points[0] : points[points.length - 1],
          colorIndex
        }
      };
      
      setFoundWords(newFound);
      
      if (Object.keys(newFound).length === puzzle.words.length) {
        setIsComplete(true);
        setIsPlaying(false);
      }
    }
  };

  if (!isLoaded) return null; // Avoid hydration flash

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
          <div className="flex flex-col items-end">
            <span className="text-sm font-bold text-muted-foreground">#{puzzle.dayNumber}</span>
            <Timer 
              isPlaying={isPlaying} 
              initialTime={timeElapsed} 
              onTick={setTimeElapsed} 
            />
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
          />
        </div>
        <div className="w-full sm:w-64">
          <WordList 
            words={puzzle.words} 
            foundWords={foundWords} 
          />
        </div>
      </div>

      {/* Completion Modal */}
      <CompletionModal 
        show={isComplete} 
        time={timeElapsed} 
        dayNumber={puzzle.dayNumber}
        theme={puzzle.theme}
      />
    </div>
  );
}
