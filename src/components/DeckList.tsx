import { Deck } from '../types';
import { Icon } from './Icon';
import { useAuth } from './AuthProvider';

interface DeckListProps {
  decks: Deck[];
  onSelectDeck: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => void;
  onCreateDeck: () => void;
}

export function DeckList({ decks, onSelectDeck, onDeleteDeck, onCreateDeck }: DeckListProps) {
  const { user } = useAuth();
  
  if (decks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-300 bg-slate-100 rounded-xl mt-8">
        <div className="bg-slate-200 p-4 rounded-full mb-4 text-slate-400">
          <Icon name="book_2" size={32} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-slate-800">Welcome, {user?.displayName || 'Student'}! Let's get started.</h2>
        <p className="text-slate-500 mb-6 max-w-sm">
          You don't have any decks yet. Create a new flashcard deck or generate one instantly with AI.
        </p>
        <button 
          onClick={onCreateDeck}
          className="bg-red-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition"
        >
          Create Blank Deck
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-xl font-medium text-slate-500 mb-1">Welcome back, <span className="font-bold text-slate-800">{user?.displayName || 'Student'}</span> 👋</h2>
        <p className="text-slate-500">Ready for another study session?</p>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Your Library</h1>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-widest mt-1">
            {decks.length} {decks.length === 1 ? 'Deck' : 'Decks'}
          </span>
        </div>
        <button 
          onClick={onCreateDeck}
          className="flex items-center gap-2 text-sm font-bold bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-black transition"
        >
          <Icon name="add" size={18} />
          <span className="hidden sm:inline">New Deck</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {decks.map((deck) => (
          <div 
            key={deck.id}
            onClick={() => onSelectDeck(deck.id)}
            className="group block bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-red-500 transition-all cursor-pointer relative flex flex-col justify-between"
          >
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this deck?')) {
                  onDeleteDeck(deck.id);
                }
              }}
              className="absolute top-4 right-4 p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10"
              title="Delete deck"
            >
              <Icon name="delete" size={16} />
            </button>

            <div className="mb-4 pr-8">
              <h3 className="font-bold text-slate-800 line-clamp-1 mb-1 group-hover:text-red-600 transition-colors">
                {deck.title}
              </h3>
              {deck.description && (
                <p className="text-slate-500 text-xs line-clamp-2">
                  {deck.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-400 mt-6">
              <div className="flex items-center gap-1.5">
                <Icon name="book_2" size={14} />
                <span>{deck.cards.length} cards</span>
              </div>
              <div className="flex items-center gap-1">
                <Icon name="schedule" size={14} />
                <span>{new Date(deck.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
