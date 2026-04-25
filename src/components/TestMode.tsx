import React, { useState, useMemo } from 'react';
import { Deck } from '../types';
import { Icon } from './Icon';

interface TestModeProps {
  deck: Deck;
  onBack: () => void;
}

export function TestMode({ deck, onBack }: TestModeProps) {
  const [testMode, setTestMode] = useState<'choice' | 'identification' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');

  const testQuestions = useMemo(() => {
    // Basic shuffle of cards to form questions
    const shuffledCards = [...deck.cards].sort(() => Math.random() - 0.5);
    
    return shuffledCards.map((card) => {
      // Find 3 incorrect answers
      const incorrectPool = deck.cards.filter(c => c.id !== card.id);
      const shuffledIncorrect = incorrectPool.sort(() => Math.random() - 0.5).slice(0, 3);
      
      const options = [...shuffledIncorrect.map(c => c.term), card.term];
      return {
        card,
        options: options.sort(() => Math.random() - 0.5) // Shuffle options
      };
    });
  }, [deck.cards]);

  const currentQuestion = testQuestions[currentIndex];
  const isComplete = currentIndex >= testQuestions.length;

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);

    if (option === currentQuestion.card.term) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    setCurrentIndex(prev => prev + 1);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setTypedAnswer('');
  };

  const handleIdentificationSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isAnswered || !typedAnswer.trim()) return;
    
    setIsAnswered(true);
    const isCorrect = typedAnswer.trim().toLowerCase() === currentQuestion.card.term.toLowerCase();
    
    // Check if it's correct (case insensitive)
    if (isCorrect) {
      setScore(s => s + 1);
      setSelectedAnswer(currentQuestion.card.term); // marking as correct
    } else {
      setSelectedAnswer(typedAnswer);
    }
  };

  if (deck.cards.length < 4 && testMode === 'choice') {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <Icon name="warning" size={48} className="text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2 text-slate-800">Not enough cards</h2>
        <p className="text-slate-600 mb-6 font-medium">You need at least 4 term cards in your deck to start a multiple choice test.</p>
        <button 
          onClick={onBack}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-bold shadow-sm transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!testMode) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center animate-in fade-in">
        <h2 className="text-3xl font-bold mb-8 text-slate-800">Choose Test Mode</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <button 
            onClick={() => setTestMode('choice')}
            className="bg-white border-2 border-slate-200 hover:border-red-500 rounded-2xl p-8 transition-all hover:shadow-md text-left group"
          >
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="fact_check" size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Multiple Choice</h3>
            <p className="text-sm text-slate-500 font-medium">Select the correct term from 4 options.</p>
          </button>

          <button 
            onClick={() => setTestMode('identification')}
            className="bg-white border-2 border-slate-200 hover:border-red-500 rounded-2xl p-8 transition-all hover:shadow-md text-left group"
          >
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="keyboard" size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Identification</h3>
            <p className="text-sm text-slate-500 font-medium">Type the exact term based on the definition.</p>
          </button>
        </div>
        <button 
          onClick={onBack}
          className="mt-8 text-slate-500 hover:text-slate-800 font-bold px-6 py-2 transition flex items-center gap-2 mx-auto"
        >
          <Icon name="arrow_back" size={20} /> Back to Deck
        </button>
      </div>
    );
  }

  if (isComplete) {
      const percentage = Math.round((score / testQuestions.length) * 100);
      return (
        <div className="max-w-2xl mx-auto py-12 text-center animate-in slide-in-from-bottom-4">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6">
            <Icon name="check_circle" size={48} />
          </div>
          <h2 className="text-4xl font-bold mb-2 text-slate-800">Test Complete!</h2>
          <p className="text-xl text-slate-600 mb-8 font-medium">
            You scored {score} out of {testQuestions.length} ({percentage}%)
          </p>
          
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => {
                setTestMode(null);
                setCurrentIndex(0);
                setScore(0);
                setSelectedAnswer(null);
                setIsAnswered(false);
                setTypedAnswer('');
              }}
              className="flex items-center gap-2 px-6 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-50 transition"
            >
              <Icon name="replay" size={20} /> Retake Test
            </button>
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:bg-black transition"
            >
              Back to Deck
            </button>
          </div>
        </div>
      );
    }

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in pt-4">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
        >
          <Icon name="close" size={24} />
        </button>
        
        <div className="text-center font-bold bg-slate-100 px-3 py-1 rounded text-[10px] uppercase text-slate-400">
          Question {currentIndex + 1} of {testQuestions.length}
        </div>
        
        <div className="w-10"></div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 mb-8">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Definition</p>
        <h3 className="text-2xl font-medium text-slate-800 leading-relaxed mb-4">
          {currentQuestion.card.definition}
        </h3>
      </div>

      {testMode === 'choice' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, i) => {
            const isCorrectOption = option === currentQuestion.card.term;
            const isSelected = selectedAnswer === option;
            
            let buttonClass = "p-6 text-left border rounded-xl text-lg font-bold transition-all ";
            
            if (!isAnswered) {
              buttonClass += "border-slate-200 hover:border-red-500 bg-white text-slate-700 shadow-sm hover:shadow-md";
            } else {
              if (isCorrectOption) {
                buttonClass += "border-emerald-500 bg-emerald-50 text-emerald-600";
              } else if (isSelected && !isCorrectOption) {
                buttonClass += "border-rose-500 bg-rose-50 text-rose-600";
              } else {
                buttonClass += "border-slate-200 bg-slate-50 text-slate-400 opacity-50";
              }
            }

            return (
              <button
                key={i}
                onClick={() => handleAnswerSelect(option)}
                disabled={isAnswered}
                className={buttonClass}
              >
                {option}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleIdentificationSubmit}>
            <input 
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              disabled={isAnswered}
              placeholder="Type your answer here..."
              className="w-full text-xl font-bold bg-white border-2 border-slate-200 focus:border-red-500 rounded-xl px-6 py-4 outline-none transition disabled:bg-slate-50 disabled:text-slate-500 shadow-sm"
              autoFocus
            />
            {!isAnswered && (
              <div className="mt-4 flex justify-end">
                <button 
                  type="submit"
                  disabled={!typedAnswer.trim()}
                  className="bg-red-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-700 disabled:opacity-50 transition shadow-sm"
                >
                  Submit
                </button>
              </div>
            )}
          </form>
          
          {isAnswered && (
            <div className={`p-6 rounded-xl border-2 ${
              typedAnswer.trim().toLowerCase() === currentQuestion.card.term.toLowerCase() 
                ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                : 'bg-rose-50 border-rose-500 text-rose-700'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon name={typedAnswer.trim().toLowerCase() === currentQuestion.card.term.toLowerCase() ? "check_circle" : "cancel"} size={24} />
                <h4 className="font-bold text-lg">
                  {typedAnswer.trim().toLowerCase() === currentQuestion.card.term.toLowerCase() ? "Correct!" : "Incorrect"}
                </h4>
              </div>
              <p className="font-medium opacity-80">
                The correct term is: <strong className="font-bold">{currentQuestion.card.term}</strong>
              </p>
            </div>
          )}
        </div>
      )}

      {isAnswered && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleNext}
            className="bg-red-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-700 transition shadow-sm active:scale-95"
          >
            {currentIndex === testQuestions.length - 1 ? 'Finish Test' : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  );
}
