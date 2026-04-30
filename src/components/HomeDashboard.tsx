import React from 'react';
import { Deck } from '../types';
import { Icon } from './Icon';
import { useAuth } from './AuthProvider';

interface HomeDashboardProps {
  decks: Deck[];
  recentDeckId: string | null;
  onNavigate: (view: any) => void;
  studyStreakDays: number;
}

export function HomeDashboard({ decks, recentDeckId, onNavigate, studyStreakDays }: HomeDashboardProps) {
  const { user } = useAuth();
  const recentDeck = recentDeckId ? decks.find(d => d.id === recentDeckId) : null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 py-4 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">
            Welcome back, <span className="text-red-600">{user?.displayName?.split(' ')[0] || 'Student'}</span>!
          </h1>
          <p className="text-slate-500 font-medium">Ready to crush another study session?</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 text-white shadow-lg shadow-red-600/20 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 text-red-100 font-bold text-xs uppercase tracking-widest">
              <Icon name="local_fire_department" size={16} /> Current Streak
            </div>
            <div className="text-5xl font-black mb-1">{studyStreakDays}</div>
            <div className="text-red-100 font-medium">Days learning</div>
          </div>
          <Icon name="local_fire_department" size={120} className="absolute -right-6 -bottom-6 text-red-500 opacity-50 group-hover:scale-110 transition-transform" />
        </div>

        <div 
          onClick={() => onNavigate({ type: 'create-deck' })}
          className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-red-500 hover:bg-red-50 transition-colors group"
        >
          <div className="w-12 h-12 bg-slate-100 group-hover:bg-red-100 text-slate-400 group-hover:text-red-600 rounded-full flex items-center justify-center mb-3 transition-colors">
            <Icon name="add" size={24} />
          </div>
          <h3 className="font-bold text-slate-800 mb-1">Create Blank Deck</h3>
          <p className="text-xs text-slate-500 font-medium">Start from scratch</p>
        </div>

        <div 
          onClick={() => onNavigate({ type: 'ai-gen' })}
          className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors shadow-sm group"
        >
          <div className="w-12 h-12 bg-purple-50 group-hover:bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-3 transition-colors">
            <Icon name="auto_awesome" size={24} />
          </div>
          <h3 className="font-bold text-slate-800 mb-1">Generate with AI</h3>
          <p className="text-xs text-slate-500 font-medium">From topic or PDF</p>
        </div>
      </div>

      {recentDeck && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Jump Back In</h2>
            <button 
              onClick={() => onNavigate({ type: 'library' })}
              className="text-sm font-bold text-red-600 hover:text-red-700 transition-colors flex items-center gap-1"
            >
              View Library <Icon name="arrow_forward" size={16} />
            </button>
          </div>
          <div 
            onClick={() => onNavigate({ type: 'deck', deckId: recentDeck.id })}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-red-500 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-6 group"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                {recentDeck.folder && (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {recentDeck.folder}
                  </span>
                )}
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  {recentDeck.cards.length} Cards
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-800 group-hover:text-red-600 transition-colors mb-1">{recentDeck.title}</h3>
              {recentDeck.description && <p className="text-sm text-slate-500 line-clamp-1">{recentDeck.description}</p>}
            </div>
            
            <div className="flex gap-2 shrink-0">
              <button 
                onClick={(e) => { e.stopPropagation(); onNavigate({ type: 'study', deckId: recentDeck.id }); }}
                className="flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-black transition-colors"
              >
                <Icon name="play_arrow" size={18} filled /> Study
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
