import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Point, getLinePoints } from '../lib/wordSearch';
import { FoundWordData } from '../pages/home';

interface GridProps {
  grid: string[][];
  foundWords: Record<string, FoundWordData>;
  onSelectionComplete: (points: Point[]) => void;
  hintCell?: Point | null;
}

export function Grid({ grid, foundWords, onSelectionComplete, hintCell }: GridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getCellFromEvent = (e: React.PointerEvent | PointerEvent): Point | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 10);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 10);
    if (x >= 0 && x < 10 && y >= 0 && y < 10) return { x, y };
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const pt = getCellFromEvent(e);
    if (pt) {
      setStartPoint(pt);
      setCurrentPoint(pt);
      setIsDragging(true);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !startPoint) return;
    const pt = getCellFromEvent(e);
    if (pt) {
      const dx = pt.x - startPoint.x;
      const dy = pt.y - startPoint.y;
      if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) {
        setCurrentPoint(pt);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging && startPoint && currentPoint) {
      const points = getLinePoints(startPoint, currentPoint);
      if (points.length > 0) onSelectionComplete(points);
    }
    setIsDragging(false);
    setStartPoint(null);
    setCurrentPoint(null);
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const preventScroll = (e: TouchEvent) => { if (isDragging) e.preventDefault(); };
    el.addEventListener('touchmove', preventScroll, { passive: false });
    return () => el.removeEventListener('touchmove', preventScroll);
  }, [isDragging]);

  // Build a set of which cells belong to found words for coloring
  const foundCells: Map<string, number> = new Map();
  Object.values(foundWords).forEach(fw => {
    const pts = getLinePoints(fw.start, fw.end);
    pts.forEach(p => foundCells.set(`${p.x},${p.y}`, fw.colorIndex));
  });

  // Current selection path
  const selectionPoints: Set<string> = new Set();
  if (isDragging && startPoint && currentPoint) {
    getLinePoints(startPoint, currentPoint).forEach(p => selectionPoints.add(`${p.x},${p.y}`));
  }

  const renderStroke = (
    start: Point, end: Point,
    colorClass: string,
    isPreview = false,
    key?: string
  ) => {
    const startX = (start.x + 0.5) * 10;
    const startY = (start.y + 0.5) * 10;
    const endX = (end.x + 0.5) * 10;
    const endY = (end.y + 0.5) * 10;
    return (
      <line
        key={key}
        x1={`${startX}%`} y1={`${startY}%`}
        x2={`${endX}%`}  y2={`${endY}%`}
        className={`${colorClass} ${isPreview ? 'opacity-40' : 'opacity-75'}`}
        strokeWidth="7%"
        strokeLinecap="round"
      />
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-square bg-card border border-border select-none touch-none rounded-sm shadow-sm"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* SVG strokes */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: 'visible' }}>
        {Object.entries(foundWords).map(([word, fw]) =>
          renderStroke(fw.start, fw.end, `word-bg-${fw.colorIndex}`, false, word)
        )}
        {isDragging && startPoint && currentPoint &&
          renderStroke(startPoint, currentPoint, 'stroke-muted-foreground', true, 'preview')}
      </svg>

      {/* Grid cells */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(10, 1fr)' }}
      >
        {grid.map((row, y) =>
          row.map((letter, x) => {
            const key = `${x},${y}`;
            const isHint = hintCell?.x === x && hintCell?.y === y;
            const isSelected = selectionPoints.has(key);
            const foundColorIndex = foundCells.get(key);
            return (
              <div
                key={key}
                className="relative flex items-center justify-center font-bold text-foreground z-20"
                style={{ fontSize: 'clamp(0.6rem, 1.8vw, 1.05rem)' }}
              >
                {/* Hint pulse ring */}
                <AnimatePresence>
                  {isHint && (
                    <motion.span
                      key="hint-ring"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: [0.6, 1.15, 0.9, 1.05, 1], opacity: [0, 1, 1, 1, 0.8] }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.5, times: [0, 0.3, 0.55, 0.75, 1] }}
                      className="absolute inset-[10%] rounded-full bg-yellow-400/60 dark:bg-yellow-300/50 z-0"
                    />
                  )}
                </AnimatePresence>

                {/* Selection highlight */}
                {isSelected && (
                  <span className="absolute inset-[8%] rounded-full bg-foreground/12 z-0" />
                )}

                <span
                  className={`relative z-10 transition-colors duration-200 ${
                    foundColorIndex ? `word-found-${foundColorIndex}` : ''
                  } ${isSelected ? 'text-foreground' : ''}`}
                >
                  {letter}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
