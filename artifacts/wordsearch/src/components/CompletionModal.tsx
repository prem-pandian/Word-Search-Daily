import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Check } from 'lucide-react';
import { formatTime } from './Timer';

interface CompletionModalProps {
  show: boolean;
  time: number;
  dayNumber: number;
  theme: string;
}

export function CompletionModal({ show, time, dayNumber, theme }: CompletionModalProps) {
  const [copied, setCopied] = React.useState(false);

  const shareText = `Wordsearch #${dayNumber} — ${theme}\n🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩\nSolved in ${formatTime(time)}\nwordsearch.daily`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Wordsearch #${dayNumber}`,
          text: shareText,
        });
        return;
      } catch (e) {
        // Fallback to clipboard if user cancels or share fails
      }
    }
    
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy", e);
    }
  };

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
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm bg-card border border-border shadow-xl rounded-sm p-6 flex flex-col items-center text-center"
          >
            <h2 className="text-2xl font-bold mb-2">Puzzle Solved</h2>
            <p className="text-muted-foreground mb-6">
              You found all 10 words in <span className="text-foreground font-bold">{formatTime(time)}</span>.
            </p>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-sm font-bold hover:opacity-90 transition-opacity active:scale-95"
            >
              {copied ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
              {copied ? "Copied to clipboard" : "Share Result"}
            </button>
            
            <p className="mt-6 text-xs text-muted-foreground">
              Come back tomorrow for a new puzzle.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
