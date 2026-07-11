import React from 'react';
import { motion } from 'framer-motion';
import { FoundWordData } from '../pages/home';

interface WordListProps {
  words: string[];
  foundWords: Record<string, FoundWordData>;
}

export function WordList({ words, foundWords }: WordListProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <h2 className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Words</h2>
      <div className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2.5">
        {words.map((word) => {
          const isFound = word in foundWords;
          const data = isFound ? foundWords[word] : null;

          return (
            <div
              key={word}
              className={`flex items-center justify-between gap-2 transition-all duration-300 ${
                isFound ? `word-found-${data!.colorIndex} opacity-50` : 'text-foreground'
              }`}
            >
              <span className="relative inline-block text-sm font-medium">
                {word}
                {isFound && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 origin-left border-none"
                    style={{ backgroundColor: 'currentColor' }}
                  />
                )}
              </span>
              {isFound ? (
                <motion.span
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-[10px] tabular-nums shrink-0"
                >
                  +{data!.score}
                </motion.span>
              ) : (
                <span className="text-[10px] tabular-nums text-muted-foreground/40 shrink-0">
                  +{word.length * 10}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
