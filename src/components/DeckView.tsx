import { useState, FormEvent } from 'react';
import { Deck, Flashcard } from '../types';
import { Icon } from './Icon';
import { cn } from '../lib/utils';

interface DeckViewProps {
  deck: Deck;
  onBack: () => void;
  onStudy: () => void;
  onTest: () => void;
  onChat: () => void;
  onUpdateDeck: (updates: Partial<Deck>) => void;
  onDeleteDeck: () => void;
  onAddCard: (card: Omit<Flashcard, 'id'>) => void;
  onUpdateCard: (cardId: string, updates: Partial<Flashcard>) => void;
  onRemoveCard: (cardId: string) => void;
}

export function DeckView({ 
  deck, onBack, onStudy, onTest, onChat, onUpdateDeck, onDeleteDeck, onAddCard, onUpdateCard, onRemoveCard 
}: DeckViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(deck.title);
  const [editDesc, setEditDesc] = useState(deck.description || '');
  
  const [search, setSearch] = useState('');
  
  const [newCard, setNewCard] = useState({ term: '', definition: '' });
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  
  const [editingCardTerm, setEditingCardTerm] = useState('');
  const [editingCardDef, setEditingCardDef] = useState('');

  const filteredCards = deck.cards.filter(c => 
    c.term.toLowerCase().includes(search.toLowerCase()) || 
    c.definition.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveDeckInfo = () => {
    if (!editTitle.trim()) return;
    onUpdateDeck({ title: editTitle, description: editDesc });
    setIsEditing(false);
  };

  const handleAddCard = (e?: FormEvent) => {
    e?.preventDefault();
    if (!newCard.term.trim() || !newCard.definition.trim()) return;
    onAddCard(newCard);
    setNewCard({ term: '', definition: '' });
  };
  
  const startEditCard = (card: Flashcard) => {
    setEditingCardId(card.id);
    setEditingCardTerm(card.term);
    setEditingCardDef(card.definition);
  };
  
  const saveEditedCard = () => {
    if (!editingCardId || !editingCardTerm.trim() || !editingCardDef.trim()) return;
    onUpdateCard(editingCardId, { term: editingCardTerm, definition: editingCardDef });
    setEditingCardId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header section */}
      <div>


        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-1">
            {isEditing ? (
              <div 
                className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    handleSaveDeckInfo();
                  }
                }}
              >
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-3xl font-bold bg-transparent border-0 border-b-2 border-slate-200 focus:border-red-500 focus:ring-0 px-0 py-1 text-slate-800"
                  placeholder="Deck Title"
                  autoFocus
                />
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full text-slate-500 bg-transparent border-0 border-b-2 border-slate-200 focus:border-red-500 focus:ring-0 px-0 py-1 resize-none"
                  placeholder="Add a description..."
                  rows={2}
                />
                <div className="flex gap-2 pt-2">
                  <button onClick={handleSaveDeckInfo} className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-red-700 transition">Save</button>
                  <button onClick={() => { setIsEditing(false); setEditTitle(deck.title); setEditDesc(deck.description); }} className="text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-1.5 rounded-lg text-sm font-bold transition">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="group relative">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">{deck.title}</h1>
                {deck.description && <p className="text-slate-500 max-w-md mb-4">{deck.description}</p>}
                
                <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <span className="flex items-center gap-1.5"><Icon name="book_2" size={14} /> {deck.cards.length} Terms</span>
                </div>
                
                <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-all md:-right-20 flex flex-col md:flex-row gap-1">
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Edit details"
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this entire deck?')) {
                        onDeleteDeck();
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Delete deck"
                  >
                    <Icon name="delete" size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mt-6 md:mt-0">
            <button 
              onClick={onChat}
              className="flex-1 md:flex-none border border-red-200 text-red-700 bg-red-50 px-6 py-2.5 rounded-lg font-bold hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
              title="Ask AI questions about this deck"
            >
              <Icon name="chat_bubble" size={18} /> Ask AI
            </button>
            <button 
              onClick={() => document.getElementById("add-card-form")?.scrollIntoView({ behavior: 'smooth' })}
              className="flex-1 md:flex-none border border-slate-200 text-slate-700 px-6 py-2.5 rounded-lg font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              title="Add a new term"
            >
              <Icon name="add" size={18} /> Add Card
            </button>
            <button 
              onClick={onTest}
              disabled={deck.cards.length < 4}
              className="flex-1 md:flex-none border border-slate-200 text-slate-700 px-6 py-2.5 rounded-lg font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
              title={deck.cards.length < 4 ? "Need at least 4 term cards to test" : "Test your knowledge"}
            >
              Take Test
            </button>
            <button 
              onClick={onStudy}
              disabled={deck.cards.length === 0}
              className="flex-1 md:flex-none bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50"
            >
              <Icon name="play_arrow" size={18} filled />
              Resume Learning
            </button>
          </div>
        </div>
      </div>

      {/* Cards list section */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">Terms in this set ({deck.cards.length})</h2>
          
          <div className="relative w-full sm:w-64">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search terms..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-red-500 transition-shadow outline-none text-slate-800"
            />
          </div>
        </div>
        
        <div className="divide-y divide-slate-100">
          {filteredCards.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No terms found. Try adjusting your search or add a new term below.
            </div>
          ) : (
            filteredCards.map((card, index) => (
              <div key={card.id} className="group flex flex-col md:flex-row p-4 sm:p-6 gap-4 sm:gap-6 hover:bg-slate-50 transition-colors">
                <div className="text-slate-400 font-bold text-xs w-6 pt-1 select-none">
                  {index + 1}
                </div>
                
                {editingCardId === card.id ? (
                  <div 
                    className="flex-1 flex flex-col lg:flex-row gap-4"
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        saveEditedCard();
                      }
                    }}
                  >
                     <div className="flex-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Term</label>
                        <input
                          type="text"
                          value={editingCardTerm}
                          onChange={e => setEditingCardTerm(e.target.value)}
                          className="w-full border-b border-slate-300 focus:border-red-500 text-slate-800 bg-transparent py-1.5 focus:ring-0 px-0 outline-none font-bold"
                          autoFocus
                        />
                     </div>
                     <div className="flex-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Definition</label>
                        <textarea
                          value={editingCardDef}
                          onChange={e => setEditingCardDef(e.target.value)}
                          className="w-full border-b border-slate-300 focus:border-red-500 text-slate-600 bg-transparent py-1.5 focus:ring-0 px-0 min-h-[40px] resize-none outline-none font-medium"
                          rows={2}
                        />
                     </div>
                     <div className="flex gap-2 lg:flex-col lg:w-32 items-start justify-end lg:justify-start pt-4 lg:pt-0">
                        <button onClick={saveEditedCard} className="flex-1 w-full bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg text-sm font-bold transition">Save</button>
                        <button onClick={() => setEditingCardId(null)} className="flex-1 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm font-bold transition">Cancel</button>
                     </div>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 flex flex-col md:flex-row gap-4 md:gap-8">
                      <div className="flex-1">
                        <div className="text-lg font-bold text-slate-800">
                          {card.term}
                        </div>
                      </div>
                      
                      <div className="hidden md:block w-px bg-slate-100"></div>
                      
                      <div className="flex-1 text-slate-600 pt-1 md:pt-0">
                        {card.definition}
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity self-end md:self-start">
                      <button 
                        onClick={() => startEditCard(card)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Edit term"
                      >
                        <Icon name="edit" size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Delete this term?')) onRemoveCard(card.id);
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete term"
                      >
                        <Icon name="delete" size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
          
          {/* Add card form row */}
          <div id="add-card-form" className="p-4 sm:p-6 bg-slate-50 border-t border-dashed border-slate-200 relative mt-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Icon name="add" size={16} className="text-red-600" /> Add a new term
            </h3>
            <form onSubmit={handleAddCard} className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Term</label>
                  <input
                    type="text"
                    value={newCard.term}
                    onChange={e => setNewCard({...newCard, term: e.target.value})}
                    className="w-full border-b border-slate-300 focus:border-red-500 bg-transparent py-2 focus:ring-0 px-0 outline-none font-bold text-slate-800 text-lg transition-colors placeholder:text-slate-300"
                    placeholder="E.g. Action Potential"
                  />
              </div>
              <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Definition</label>
                  <textarea
                    value={newCard.definition}
                    onChange={e => setNewCard({...newCard, definition: e.target.value})}
                    className="w-full border-b border-slate-300 focus:border-red-500 bg-transparent py-2 focus:ring-0 px-0 outline-none resize-none font-medium text-slate-700 transition-colors placeholder:text-slate-300"
                    placeholder="E.g. A brief electrical charge that travels down an axon."
                    rows={1}
                  />
              </div>
              <div className="flex items-end">
                <button 
                  type="submit"
                  disabled={!newCard.term.trim() || !newCard.definition.trim()}
                  className="w-full lg:w-auto px-6 py-2.5 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 disabled:opacity-50 transition"
                >
                  Add Card
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
