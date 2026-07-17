import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Check, Flame, Lightbulb } from 'lucide-react';
import { formatTime } from './Timer';
import { GameResult } from '../pages/home';

interface CompletionModalProps {
  show: boolean;
  time: number;
  dayNumber: number;
  theme: string;
  score: number;
  hintsUsed: number;
  streak: number;
  recentResults: GameResult[];   // most-recent first, up to 3
}

export function CompletionModal({
  show, time, dayNumber, theme, score, hintsUsed, streak, recentResults,
}: CompletionModalProps) {
  const [copied, setCopied] = React.useState(false);

  const shareText = [
    `Wordsearch #${dayNumber} — ${theme}`,
    `🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩`,
    `${formatTime(time)} · ${score} pts${hintsUsed > 0 ? ` · ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''}` : ''}`,
    streak > 1 ? `🔥 ${streak}-day streak` : '',
    `wordsearch.daily`,
  ].filter(Boolean).join('\n');

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: `Wordsearch #${dayNumber}`, text: shareText }); return; }
      catch {}
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const getRating = (s: number) => {
    if (s >= 700) return 'Excellent';
    if (s >= 500) return 'Great';
    if (s >= 300) return 'Good';
    return 'Complete';
  };

  // Previous results = all except today's entry (which is recentResults[0])
  const previousResults = recentResults.slice(1);

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 280, damping: 24 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm bg-card border border-border shadow-xl rounded-sm p-6 flex flex-col items-center text-center overflow-y-auto max-h-[90vh]"
          >
            {/* Rating */}
            <div className="text-xs tracking-widest text-muted-foreground uppercase mb-3">
              {getRating(score)}
            </div>

            <h2 className="text-2xl font-bold mb-1">Puzzle Solved</h2>
            <p className="text-muted-foreground text-sm mb-5">
              #{dayNumber} · {theme}
            </p>

            {/* Stats row */}
            <div className="w-full grid grid-cols-3 gap-2 mb-4">
              <div className="flex flex-col items-center border border-border rounded-sm py-3 px-2">
                <span className="text-lg font-bold">{formatTime(time)}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Time</span>
              </div>
              <div className="flex flex-col items-center border border-border rounded-sm py-3 px-2">
                <span className="text-lg font-bold">{score}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Score</span>
              </div>
              <div className="flex flex-col items-center border border-border rounded-sm py-3 px-2">
                <span className="text-lg font-bold flex items-center gap-1">
                  {streak}
                  {streak >= 3 && <Flame className="w-4 h-4 text-orange-400" />}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Streak</span>
              </div>
            </div>

            {hintsUsed > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                <Lightbulb className="w-3.5 h-3.5" />
                {hintsUsed} hint{hintsUsed > 1 ? 's' : ''} used (−{hintsUsed * 50} pts)
              </div>
            )}

            {/* Previous results */}
            {previousResults.length > 0 && (
              <div className="w-full mb-5">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 text-left">
                  Recent
                </p>
                <div className="flex flex-col gap-1.5 w-full">
                  {previousResults.map((r) => (
                    <div
                      key={r.date}
                      className="flex items-center justify-between text-xs border border-border/50 rounded-sm px-3 py-2"
                    >
                      <div className="flex flex-col items-start gap-0.5">
                        <span className="text-muted-foreground font-medium">{r.theme}</span>
                        <span className="text-[10px] text-muted-foreground/60">#{r.dayNumber} · {r.date}</span>
                      </div>
                      <div className="flex flex-col items-end gap-0.5 shrink-0 ml-3">
                        <span className="font-bold">{r.score} pts</span>
                        <span className="text-[10px] text-muted-foreground">{formatTime(r.time)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleShare}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-sm font-bold hover:opacity-90 transition-opacity active:scale-95 w-full justify-center"
            >
              {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'Copied' : 'Share Result'}
            </button>

            <p className="mt-5 text-xs text-muted-foreground">
              New puzzle tomorrow at midnight.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
