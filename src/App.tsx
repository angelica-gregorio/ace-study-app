import { useState } from 'react';
import { useDecks } from './hooks/useDecks';
import { Icon } from './components/Icon';
import { DeckList } from './components/DeckList';
import { DeckView } from './components/DeckView';
import { StudyMode } from './components/StudyMode';
import { TestMode } from './components/TestMode';
import { ChatMode } from './components/ChatMode';
import { AIGenerator } from './components/AIGenerator';
import { Profile } from './components/Profile';
import { useAuth } from './components/AuthProvider';
import { useStats } from './hooks/useStats';

export type ViewState = 
  | { type: 'home' }
  | { type: 'deck', deckId: string }
  | { type: 'study', deckId: string }
  | { type: 'test', deckId: string }
  | { type: 'chat', deckId: string }
  | { type: 'profile' }
  | { type: 'ai-gen' };

export default function App() {
  const { user, loading, authError, signIn, signOut, clearAuthError } = useAuth();
  const [view, setView] = useState<ViewState>({ type: 'home' });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const deckManager = useDecks();
  const { recordStudy } = useStats();

  const navigate = (newView: ViewState) => setView(newView);

  if (loading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
    </div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
          <div className="mx-auto bg-red-600 text-white p-3 rounded-xl inline-flex mb-4 shadow-sm">
            <Icon name="psychology" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight mb-2">Ace</h1>
          <p className="text-slate-500 mb-8 font-medium">Generate flashcards from AI and study efficiently.</p>
          
          <button 
            onClick={() => {
              clearAuthError();
              void signIn();
            }}
            className="w-full bg-slate-900 text-white flex items-center justify-center gap-2 py-3 rounded-lg font-bold hover:bg-black transition-colors"
          >
            <Icon name="login" size={18} />
            Continue with Google
          </button>
          {authError && (
            <p className="mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3 text-left">
              {authError}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate({ type: 'home' })}
            className="flex items-center gap-2 font-semibold text-lg hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            <div className="bg-red-600 text-white p-1.5 rounded-lg border border-red-700 shadow-sm">
              <Icon name="psychology" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800 hidden sm:inline">Ace</span>
          </button>
          
          <nav className="flex items-center gap-2">
            <button
              onClick={() => navigate({ type: 'home' })}
              className={`p-2 rounded-lg flex items-center gap-2 text-sm font-bold transition-colors ${view.type === 'home' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
            >
              <Icon name="library_books" size={18} />
              <span className="hidden sm:inline">Library</span>
            </button>
            <button
              onClick={() => navigate({ type: 'ai-gen' })}
              className={`px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-bold transition-colors ${view.type === 'ai-gen' ? 'bg-red-50 text-red-700' : 'bg-white text-red-600 border border-slate-200 hover:bg-slate-50'}`}
            >
              <Icon name="psychology" size={18} />
              <span className="hidden sm:inline">Generate with AI</span>
            </button>
            <div className="w-px h-6 bg-slate-200 mx-2"></div>
            
            {/* Right side Profile Dropdown */}
            <div className="relative z-50">
              <button
                onClick={() => setShowProfileMenu(prev => !prev)}
                className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center overflow-hidden border-2 transition-colors ${showProfileMenu ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-200 bg-slate-100 text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}
                title="Account"
              >
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <Icon name="person" size={20} />
                )}
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1 flex flex-col z-50 animate-in fade-in zoom-in-95 origin-top-right">
                    <div className="px-4 py-3 border-b border-slate-100 mb-1 bg-slate-50/50">
                      <p className="text-sm font-bold text-slate-800 line-clamp-1">{user?.displayName || 'Student'}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{user?.email}</p>
                    </div>
                    <button 
                      onClick={() => { setShowProfileMenu(false); navigate({ type: 'profile' }); }} 
                      className="text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-2 text-sm font-medium text-slate-700 transition"
                    >
                      <Icon name="local_fire_department" size={18} className="text-orange-500" /> Stats & Streaks
                    </button>
                    <button 
                      onClick={() => { setShowProfileMenu(false); signOut(); }} 
                      className="text-left px-4 py-2.5 hover:bg-rose-50 flex items-center gap-2 text-sm font-medium text-rose-600 transition"
                    >
                      <Icon name="logout" size={18} /> Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 md:p-8">
        {view.type === 'home' && (
          <DeckList 
            decks={deckManager.decks} 
            onSelectDeck={(deckId) => navigate({ type: 'deck', deckId })} 
            onDeleteDeck={deckManager.deleteDeck}
            onCreateDeck={async () => {
              const id = await deckManager.addDeck({
                title: "New Deck",
                description: "",
                cards: []
              });
              if (id) {
                navigate({ type: 'deck', deckId: id });
              }
            }}
          />
        )}
        
        {view.type === 'deck' && deckManager.decks.find(d => d.id === view.deckId) && (
          <DeckView 
            deck={deckManager.decks.find(d => d.id === view.deckId)!}
            onBack={() => navigate({ type: 'home' })}
            onStudy={() => navigate({ type: 'study', deckId: view.deckId })}
            onTest={() => navigate({ type: 'test', deckId: view.deckId })}
            onChat={() => navigate({ type: 'chat', deckId: view.deckId })}
            onUpdateDeck={(updates) => deckManager.updateDeck(view.deckId, updates)}
            onDeleteDeck={() => {
              deckManager.deleteDeck(view.deckId);
              navigate({ type: 'home' });
            }}
            onAddCard={(card) => deckManager.addCardToDeck(view.deckId, card)}
            onUpdateCard={(cardId, updates) => deckManager.updateCardInDeck(view.deckId, cardId, updates)}
            onRemoveCard={(cardId) => deckManager.removeCardFromDeck(view.deckId, cardId)}
          />
        )}

        {view.type === 'study' && deckManager.decks.find(d => d.id === view.deckId) && (
          <StudyMode 
            deck={deckManager.decks.find(d => d.id === view.deckId)!}
            onBack={() => navigate({ type: 'deck', deckId: view.deckId })}
            onFinish={(studiedCount) => {
              recordStudy(studiedCount);
              deckManager.updateDeck(view.deckId, { lastStudied: Date.now() });
              navigate({ type: 'deck', deckId: view.deckId });
            }}
            onUpdateCard={(cardId, updates) => deckManager.updateCardInDeck(view.deckId, cardId, updates)}
          />
        )}

        {view.type === 'test' && deckManager.decks.find(d => d.id === view.deckId) && (
          <TestMode 
            deck={deckManager.decks.find(d => d.id === view.deckId)!}
            onBack={() => navigate({ type: 'deck', deckId: view.deckId })}
          />
        )}

        {view.type === 'chat' && deckManager.decks.find(d => d.id === view.deckId) && (
          <ChatMode 
            deck={deckManager.decks.find(d => d.id === view.deckId)!}
            onBack={() => navigate({ type: 'deck', deckId: view.deckId })}
          />
        )}

        {view.type === 'profile' && (
          <Profile onBack={() => navigate({ type: 'home' })} />
        )}

        {view.type === 'ai-gen' && (
          <AIGenerator 
            onComplete={async (deck) => {
              const id = await deckManager.addDeck(deck);
              navigate({ type: 'deck', deckId: id });
            }}
          />
        )}
      </main>
    </div>
  );
}
