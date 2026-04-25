import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';

export function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'study' | 'break'>('study');

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (mode === 'study') {
        setMode('break');
        setTimeLeft(5 * 60);
      } else {
        setMode('study');
        setTimeLeft(25 * 60);
      }
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'study' ? 25 * 60 : 5 * 60);
  };
  
  const switchMode = (newMode: 'study' | 'break') => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(newMode === 'study' ? 25 * 60 : 5 * 60);
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-sm text-sm">
      <div className={`p-1.5 rounded-lg cursor-pointer transition ${mode === 'study' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-400 hover:text-slate-600'}`} onClick={() => switchMode('study')} title="Study (25m)">
        <Icon name="timer" size={18} />
      </div>
      <div className={`p-1.5 rounded-lg cursor-pointer transition ${mode === 'break' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400 hover:text-slate-600'}`} onClick={() => switchMode('break')} title="Break (5m)">
        <Icon name="coffee" size={18} />
      </div>
      <div className="font-mono font-bold text-base w-14 text-center tabular-nums text-slate-700">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      <button onClick={toggleTimer} className="p-1 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg transition" title={isActive ? "Pause" : "Start"}>
        <Icon name={isActive ? 'pause' : 'play_arrow'} size={20} />
      </button>
      <button onClick={resetTimer} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition" title="Reset">
        <Icon name="replay" size={18} />
      </button>
    </div>
  );
}
