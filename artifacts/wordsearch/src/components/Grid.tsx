import React, { useRef, useState, useEffect } from 'react';
import { Point, getLinePoints } from '../lib/wordSearch';

interface GridProps {
  grid: string[][];
  foundWords: Record<string, { start: Point; end: Point; colorIndex: number }>;
  onSelectionComplete: (points: Point[]) => void;
}

export function Grid({ grid, foundWords, onSelectionComplete }: GridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getCellFromEvent = (e: React.PointerEvent | PointerEvent | TouchEvent): Point | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as PointerEvent).clientX;
      clientY = (e as PointerEvent).clientY;
    }

    const x = Math.floor(((clientX - rect.left) / rect.width) * 10);
    const y = Math.floor(((clientY - rect.top) / rect.height) * 10);

    if (x >= 0 && x < 10 && y >= 0 && y < 10) {
      return { x, y };
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    //e.preventDefault(); // prevents touch scrolling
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
      // Only snap to valid lines (horizontal, vertical, diagonal)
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
      if (points.length > 0) {
        onSelectionComplete(points);
      }
    }
    setIsDragging(false);
    setStartPoint(null);
    setCurrentPoint(null);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (e) {}
  };

  // Prevent default touch actions while dragging to avoid scrolling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const preventScroll = (e: TouchEvent) => {
      if (isDragging) e.preventDefault();
    };
    el.addEventListener('touchmove', preventScroll, { passive: false });
    return () => el.removeEventListener('touchmove', preventScroll);
  }, [isDragging]);

  const renderStroke = (start: Point, end: Point, colorClass: string, isPreview = false) => {
    const startX = (start.x + 0.5) * 10;
    const startY = (start.y + 0.5) * 10;
    const endX = (end.x + 0.5) * 10;
    const endY = (end.y + 0.5) * 10;

    return (
      <line
        x1={`${startX}%`}
        y1={`${startY}%`}
        x2={`${endX}%`}
        y2={`${endY}%`}
        className={`${colorClass} ${isPreview ? 'opacity-50' : 'opacity-80'}`}
        strokeWidth="6%"
        strokeLinecap="round"
      />
    );
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full max-w-[500px] aspect-square bg-card border border-border select-none touch-none rounded-sm shadow-sm"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* SVG Overlay for strokes */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: 'visible' }}>
        {Object.values(foundWords).map((fw, i) => (
          <React.Fragment key={i}>
            {renderStroke(fw.start, fw.end, `word-bg-${fw.colorIndex}`)}
          </React.Fragment>
        ))}
        {isDragging && startPoint && currentPoint && (
          renderStroke(startPoint, currentPoint, 'stroke-muted-foreground', true)
        )}
      </svg>

      {/* Grid Cells */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(10, 1fr)' }}
      >
        {grid.map((row, y) =>
          row.map((letter, x) => (
            <div
              key={`${x}-${y}`}
              className="flex items-center justify-center text-base font-bold text-foreground z-20"
              style={{ fontSize: 'clamp(0.6rem, 1.8vw, 1.1rem)' }}
            >
              {letter}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
