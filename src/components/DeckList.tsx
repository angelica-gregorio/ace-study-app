import React, { useState } from 'react';
import { Deck } from '../types';
import { Icon } from './Icon';

interface DeckListProps {
  decks: Deck[];
  onSelectDeck: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => void;
  onCreateDeck: () => void;
  onUpdateDeckFolder?: (deckId: string, newFolder: string) => void;
}

export function DeckList({ decks, onSelectDeck, onDeleteDeck, onCreateDeck, onUpdateDeckFolder }: DeckListProps) {
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');

  if (decks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-300 bg-slate-100 rounded-xl mt-8">
        <div className="bg-slate-200 p-4 rounded-full mb-4 text-slate-400">
          <Icon name="library_books" size={32} />
        </div>
        <h2 className="text-xl font-bold mb-2 text-slate-800">Your library is empty</h2>
        <p className="text-slate-500 mb-6 max-w-sm">
          You don't have any decks yet. Create your first flashcard deck to start learning.
        </p>
        <button 
          onClick={onCreateDeck}
          className="bg-red-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition"
        >
          Create Deck
        </button>
      </div>
    );
  }

  // Group decks by folder
  const groupedDecks = decks.reduce((acc, deck) => {
    const folder = deck.folder || 'Uncategorized';
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(deck);
    return acc;
  }, {} as Record<string, Deck[]>);

  // Sort folders: Uncategorized last, then alphabetical
  const sortedFolders = Object.keys(groupedDecks).sort((a, b) => {
    if (a === 'Uncategorized') return 1;
    if (b === 'Uncategorized') return -1;
    return a.localeCompare(b);
  });

  const handleFolderSave = (deckId: string) => {
    if (onUpdateDeckFolder) {
      onUpdateDeckFolder(deckId, newFolderName.trim() || '');
    }
    setEditingFolderId(null);
  };

  return (
    <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-4">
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

      <div className="space-y-12">
        {sortedFolders.map(folder => (
          <div key={folder} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <Icon name={folder === 'Uncategorized' ? "inventory_2" : "folder"} size={20} className={folder === 'Uncategorized' ? "text-slate-400" : "text-indigo-500"} />
              <h2 className={`text-lg font-bold ${folder === 'Uncategorized' ? 'text-slate-500' : 'text-slate-800'}`}>
                {folder}
              </h2>
              <span className="text-xs font-bold text-slate-400 ml-2">
                {groupedDecks[folder].length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {groupedDecks[folder].map((deck) => (
                <div 
                  key={deck.id}
                  onClick={() => onSelectDeck(deck.id)}
                  className="group block bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-red-500 transition-all cursor-pointer relative flex flex-col justify-between"
                >
                  <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingFolderId(deck.id);
                        setNewFolderName(deck.folder || '');
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      title="Move to folder"
                    >
                      <Icon name="drive_file_move" size={16} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Are you sure you want to delete this deck?')) {
                          onDeleteDeck(deck.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      title="Delete deck"
                    >
                      <Icon name="delete" size={16} />
                    </button>
                  </div>

                  <div className="mb-4 pr-16">
                    <h3 className="font-bold text-slate-800 line-clamp-1 mb-1 group-hover:text-red-600 transition-colors">
                      {deck.title}
                    </h3>
                    {deck.description && (
                      <p className="text-slate-500 text-xs line-clamp-2">
                        {deck.description}
                      </p>
                    )}
                  </div>

                  {editingFolderId === deck.id ? (
                    <div className="mt-4 pt-4 border-t border-slate-100" onClick={e => e.stopPropagation()}>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Move to Folder</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newFolderName}
                          onChange={e => setNewFolderName(e.target.value)}
                          placeholder="Folder name..."
                          className="flex-1 text-sm border-b border-slate-300 focus:border-indigo-500 bg-transparent py-1 outline-none"
                          autoFocus
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleFolderSave(deck.id);
                            if (e.key === 'Escape') setEditingFolderId(null);
                          }}
                        />
                        <button 
                          onClick={() => handleFolderSave(deck.id)}
                          className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-bold hover:bg-indigo-100"
                        >
                          Save
                        </button>
                        <button 
                          onClick={() => setEditingFolderId(null)}
                          className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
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
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
