import { useState, useEffect } from 'react';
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
import { Sidebar } from './components/Sidebar';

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

  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    // Only show the 3-second splash screen for the "first first time" the app loads
    const hasSeenSplash = localStorage.getItem('ace_has_seen_splash');
    if (!hasSeenSplash) {
      const timer = setTimeout(() => {
        setSplashDone(true);
        localStorage.setItem('ace_has_seen_splash', 'true');
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setSplashDone(true);
    }
  }, []);

  const navigate = (newView: ViewState) => setView(newView);

  if (loading || !splashDone) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center font-sans relative overflow-hidden">
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute top-[10%] -left-[10%] w-[500px] h-[500px] bg-red-600 rounded-full mix-blend-screen filter blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[10%] -right-[10%] w-[500px] h-[500px] bg-indigo-600 rounded-full mix-blend-screen filter blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        {/* Brand Container */}
        <div className="relative z-10 flex flex-col items-center animate-in zoom-in-95 duration-1000">
          <div className="mb-6 transform hover:scale-105 transition-transform">
            <h1 className="text-8xl font-black text-red-600 tracking-tighter drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]">ace.</h1>
          </div>
          <div className="w-12 h-1.5 bg-red-500 rounded-full mb-8"></div>
        </div>

        {/* Bottom Credits */}
        <div className="absolute bottom-12 text-center z-10 animate-in slide-in-from-bottom-8 fade-in duration-1000">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1.5">Created by</p>
          <p className="text-white text-lg font-black tracking-wide">Angelica Gregorio</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
          <div className="mx-auto mb-4">
            <h1 className="text-5xl font-black text-red-600 tracking-tighter">ace.</h1>
          </div>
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

  // Determine active deck ID for sidebar highlighting
  const activeDeckId = 'deckId' in view ? view.deckId : null;
  // Determine a fallback deck (most recently active or created)
  const fallbackDeckId = deckManager.decks.length > 0 ? deckManager.decks[0].id : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex font-sans overflow-hidden">
      <Sidebar 
        view={view} 
        onNavigate={navigate} 
        onSignOut={signOut} 
        activeDeckId={activeDeckId}
        fallbackDeckId={fallbackDeckId}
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

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto">
        <div className="max-w-5xl w-full mx-auto p-4 sm:p-6 md:p-8">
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
        </div>
      </main>
    </div>
  );
}
