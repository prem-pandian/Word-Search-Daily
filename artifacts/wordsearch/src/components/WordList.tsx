import React from 'react';
import { motion } from 'framer-motion';

interface WordListProps {
  words: string[];
  foundWords: Record<string, { colorIndex: number }>;
}

export function WordList({ words, foundWords }: WordListProps) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-[200px] sm:max-w-none">
      <h2 className="text-sm text-muted-foreground mb-2 uppercase tracking-widest">Words</h2>
      <div className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2">
        {words.map((word) => {
          const isFound = word in foundWords;
          const colorIndex = isFound ? foundWords[word].colorIndex : null;

          return (
            <div 
              key={word} 
              className={`text-sm sm:text-base font-medium flex items-center transition-all duration-300 ${
                isFound ? `word-found-${colorIndex} opacity-50` : 'text-foreground'
              }`}
            >
              <span className="relative inline-block">
                {word}
                {isFound && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className={`absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 word-bg-${colorIndex} origin-left border-none`}
                    style={{ backgroundColor: 'currentColor' }}
                  />
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
