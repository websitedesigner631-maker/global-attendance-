'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Transition, Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

type RotatingTextProps = {
  texts: string[];
  mainClassName?: string;
  staggerFrom?: 'first' | 'last';
  initial?: Variants['initial'];
  animate?: Variants['animate'];
  exit?: Variants['exit'];
  staggerDuration?: number;
  splitLevelClassName?: string;
  transition?: Transition;
  rotationInterval?: number;
};

const RotatingText: React.FC<RotatingTextProps> = ({
  texts,
  mainClassName,
  staggerFrom = 'first',
  initial = { y: '100%' },
  animate = { y: 0 },
  exit = { y: '-100%' },
  staggerDuration = 0.05,
  splitLevelClassName,
  transition = { type: 'spring', stiffness: 200, damping: 20 },
  rotationInterval = 2000,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < texts.length - 1) {
      const timer = setTimeout(() => {
        setIndex((prevIndex) => prevIndex + 1);
      }, rotationInterval);

      return () => clearTimeout(timer);
    }
  }, [index, texts.length, rotationInterval]);

  const currentText = texts[index];
  const characters = Array.from(currentText);

  return (
    <div className={cn('inline-flex items-center justify-center', mainClassName)}>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          className="flex"
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {characters.map((char, i) => (
            <motion.div
              key={i}
              className={cn('relative', splitLevelClassName)}
              custom={staggerFrom === 'first' ? i : characters.length - 1 - i}
              variants={{ initial, animate, exit }}
              transition={{
                ...transition,
                delay: i * staggerDuration,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default RotatingText;
