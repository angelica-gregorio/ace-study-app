import { useState } from 'react';
import { Icon } from './Icon';
import { ViewState } from '../App';
import { cn } from '../lib/utils';

interface SidebarProps {
  view: ViewState;
  onNavigate: (view: ViewState) => void;
  onSignOut: () => void;
  onCreateDeck: () => void;
  activeDeckId: string | null;
  fallbackDeckId: string | null;
}

export function Sidebar({ view, onNavigate, onSignOut, onCreateDeck, activeDeckId, fallbackDeckId }: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const NavItem = ({ icon, label, isActive, onClick, className }: { icon: string, label: string, isActive: boolean, onClick: () => void, className?: string }) => (
    <button
      onClick={() => {
        onClick();
        setIsMobileOpen(false);
      }}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
        isActive 
          ? "bg-indigo-50 text-indigo-700" 
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        className
      )}
    >
      <Icon name={icon} size={20} className={isActive ? "text-indigo-600" : "text-slate-500"} />
      {label}
    </button>
  );

  const handleStudyToolClick = (type: 'deck' | 'study' | 'test' | 'chat') => {
    if (activeDeckId) {
      onNavigate({ type, deckId: activeDeckId });
    } else if (fallbackDeckId) {
      onNavigate({ type, deckId: fallbackDeckId });
    } else {
      // If no deck is active and no fallback, just go to home
      onNavigate({ type: 'home' });
    }
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-600"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        <Icon name={isMobileOpen ? "close" : "menu"} size={24} />
      </button>

      {/* Backdrop */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-slate-900/20 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Header/Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <div className="flex items-center">
            <span className="text-red-600 font-black text-3xl tracking-tighter">ace.</span>
          </div>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
          
          {/* Main Navigation */}
          <div className="space-y-1">
            <NavItem 
              icon="home" 
              label="Home" 
              isActive={view.type === 'home'} 
              onClick={() => onNavigate({ type: 'home' })} 
            />
            <NavItem 
              icon="library_books" 
              label="Your library" 
              isActive={view.type === 'home'} // In this app, Home is the Library
              onClick={() => onNavigate({ type: 'home' })} 
            />
            <NavItem 
              icon="notifications" 
              label="Notifications" 
              isActive={false} 
              onClick={() => {}} 
            />
            <NavItem 
              icon="person" 
              label="Profile & Stats" 
              isActive={view.type === 'profile'} 
              onClick={() => onNavigate({ type: 'profile' })} 
            />
          </div>

          <div className="h-px bg-slate-200 mx-2" />

          {/* Create Section */}
          <div>
            <h3 className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Create</h3>
            <div className="space-y-1">
              <NavItem 
                icon="add" 
                label="New Deck" 
                isActive={false} 
                onClick={onCreateDeck} 
              />
              <NavItem 
                icon="auto_awesome" 
                label="Generate with AI" 
                isActive={view.type === 'ai-gen'} 
                onClick={() => onNavigate({ type: 'ai-gen' })} 
                className={view.type === 'ai-gen' ? "bg-purple-50 text-purple-700" : ""}
              />
            </div>
          </div>

          <div className="h-px bg-slate-200 mx-2" />

          {/* Study Tools Section */}
          <div>
            <h3 className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start here</h3>
            <div className="space-y-1">
              <NavItem 
                icon="style" 
                label="Flashcards" 
                isActive={view.type === 'deck'} 
                onClick={() => handleStudyToolClick('deck')} 
              />
              <NavItem 
                icon="menu_book" 
                label="Study Mode" 
                isActive={view.type === 'study'} 
                onClick={() => handleStudyToolClick('study')} 
              />
              <NavItem 
                icon="quiz" 
                label="Practice Tests" 
                isActive={view.type === 'test'} 
                onClick={() => handleStudyToolClick('test')} 
              />
              <NavItem 
                icon="chat" 
                label="AI Review" 
                isActive={view.type === 'chat'} 
                onClick={() => handleStudyToolClick('chat')} 
              />
            </div>
          </div>
        </div>

        {/* Footer / Sign Out */}
        <div className="p-4 border-t border-slate-200">
          <button 
            onClick={onSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Icon name="logout" size={20} />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
