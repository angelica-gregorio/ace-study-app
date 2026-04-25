import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Deck, Flashcard } from '../types';
import { Icon } from './Icon';
import { cn } from '../lib/utils';

import { PomodoroTimer } from './PomodoroTimer';

interface StudyModeProps {
  deck: Deck;
  onBack: () => void;
  onFinish: (studiedCount: number) => void;
  onUpdateCard: (cardId: string, updates: Partial<Flashcard>) => void;
}

export function StudyMode({ deck, onBack, onFinish, onUpdateCard }: StudyModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());

  // Sort cards so due ones appear first. Treat undefined nextReview as 0.
  const [cards] = useState(() => {
    return [...deck.cards].sort((a, b) => {
      const aReview = a.nextReview || 0;
      const bReview = b.nextReview || 0;
      return aReview - bReview;
    });
  });
  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);

  // Automatically reset flip state when studying a new card
  const currentCard = cards[currentIndex];
  const isComplete = currentIndex >= cards.length;

  const getProgress = () => {
    return Math.min(100, Math.max(0, ((currentIndex) / cards.length) * 100));
  };

  const nextCard = (known: boolean) => {
    if (known) {
      setKnownCards(prev => new Set(prev).add(currentCard.id));
    }
    
    // SM-2 Spaced Repetition Logic
    const quality = known ? 4 : 1; // 4 = good, 1 = hard/incorrect
    let easeFactor = currentCard.easeFactor || 2.5;
    let repetitions = currentCard.repetitions || 0;
    let interval = currentCard.interval || 0;

    if (quality >= 3) {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    } else {
      repetitions = 0;
      interval = 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    // Convert interval from days to milliseconds for nextReview
    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const nextReview = Date.now() + (interval * MS_PER_DAY);

    onUpdateCard(currentCard.id, {
      easeFactor,
      interval,
      repetitions,
      nextReview
    });

    setDirection(1);
    setCurrentIndex(prev => prev + 1);
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isComplete) return;
    
    // Space flips the card
    if (e.code === 'Space') {
      e.preventDefault();
      setIsFlipped(!isFlipped);
    }
    // Arrows for navigation/actions
    if (e.code === 'ArrowRight' && isFlipped) nextCard(true); // Mark known
    if (e.code === 'ArrowLeft' && isFlipped) nextCard(false); // Mark learning
    if (e.code === 'ArrowRight' && !isFlipped) nextCard(false); // Skip forward
    if (e.code === 'ArrowLeft' && !isFlipped) prevCard(); // Go back
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, currentIndex, isComplete]);

  // Framer Motion variants for card sliding
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    })
  };

  if (!currentCard && !isComplete) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto h-[80vh] flex flex-col pt-4">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
        >
          <Icon name="close" size={24} />
        </button>
        
        <div className="text-center md:absolute md:left-1/2 md:-translate-x-1/2">
          <div className="font-bold text-slate-800 text-lg">{deck.title}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {currentIndex + 1} / {cards.length}
          </div>
        </div>

        <div>
          <PomodoroTimer />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-red-500 transition-all duration-300 ease-out" 
          style={{ width: `${getProgress()}%` }}
        />
      </div>

      {isComplete ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white border border-slate-200 rounded-2xl text-center shadow-sm animate-in zoom-in-95">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6">
            <Icon name="check_circle" size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Great job!</h2>
          <p className="text-lg text-slate-500 mb-8 max-w-md">
            You've reviewed all {cards.length} cards. 
            <br />
            You knew <span className="font-bold text-emerald-600">{knownCards.size}</span> out of {cards.length}.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => {
                setCurrentIndex(0);
                setKnownCards(new Set());
              }}
              className="flex items-center gap-2 border border-slate-200 text-slate-700 font-bold px-6 py-2.5 rounded-lg hover:bg-slate-50 transition"
            >
              <Icon name="replay" size={18} /> Restart
            </button>
            <button 
              onClick={() => onFinish(currentIndex)}
              className="flex items-center gap-2 bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-black transition"
            >
              Finish <Icon name="chevron_right" size={18} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative flex-1 perspective-1000">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="w-full h-full absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* The Flippable Card */}
                <div 
                  className={cn(
                    "w-full h-full max-h-[500px] cursor-pointer relative transition-all duration-500",
                  )}
                  style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateX(180deg)' : 'rotateX(0deg)' }}
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  {/* Front/Term */}
                  <div 
                    className="absolute inset-0 bg-white border border-slate-200 shadow-sm rounded-2xl p-10 flex flex-col items-center justify-center text-center backface-hidden"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <div className="absolute top-6 left-6 text-[10px] uppercase tracking-widest font-bold text-slate-400">Term</div>
                    <h3 className="text-3xl md:text-5xl font-bold text-slate-800 tracking-tight leading-tight">
                      {currentCard.term}
                    </h3>
                  </div>

                  {/* Back/Definition */}
                  <div 
                    className="absolute inset-0 bg-white border border-slate-200 shadow-sm rounded-2xl p-10 flex flex-col items-center justify-center text-center overflow-y-auto"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }}
                  >
                    <div className="absolute top-6 left-6 text-[10px] uppercase tracking-widest font-bold text-slate-400">Definition</div>
                    <div className="text-xl md:text-2xl text-slate-600 leading-relaxed font-medium">
                      {currentCard.definition}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              Tap card or spacebar to flip
            </div>
            
            <div className="flex items-center gap-4 w-full max-w-sm">
              {!isFlipped ? (
                <>
                  <button 
                    onClick={prevCard}
                    disabled={currentIndex === 0}
                    className="flex-1 flex justify-center py-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white text-slate-500 transition shadow-sm"
                  >
                    <Icon name="chevron_left" size={24} />
                  </button>
                  <button 
                    onClick={() => nextCard(false)}
                    className="flex-1 flex justify-center py-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 transition shadow-sm"
                  >
                    <Icon name="chevron_right" size={24} />
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => nextCard(false)}
                    className="flex-1 flex justify-center py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl transition font-bold text-sm shadow-sm"
                  >
                    Still Learning
                  </button>
                  <button 
                    onClick={() => nextCard(true)}
                    className="flex-1 flex justify-center py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 rounded-xl transition font-bold text-sm shadow-sm items-center gap-1"
                  >
                    Know it <Icon name="check" size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
