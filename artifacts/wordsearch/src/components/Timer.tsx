import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  isPlaying: boolean;
  initialTime?: number;
  onTick?: (time: number) => void;
}

export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function Timer({ isPlaying, initialTime = 0, onTick }: TimerProps) {
  const [time, setTime] = useState(initialTime);

  useEffect(() => {
    // If we receive a new initialTime from props when not playing (like loaded from storage)
    if (!isPlaying) {
      setTime(initialTime);
    }
  }, [initialTime, isPlaying]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTime((t) => {
          const newTime = t + 1;
          onTick?.(newTime);
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, onTick]);

  return (
    <div className="flex items-center gap-2 text-muted-foreground font-mono text-sm">
      <Clock className="w-4 h-4" />
      <span>{formatTime(time)}</span>
    </div>
  );
}
