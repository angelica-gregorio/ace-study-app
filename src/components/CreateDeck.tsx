import React, { useState } from 'react';
import { Deck } from '../types';
import { Icon } from './Icon';

interface CreateDeckProps {
  onComplete: (deck: Omit<Deck, 'id' | 'createdAt' | 'lastStudied' | 'userId'>) => Promise<void>;
  onCancel: () => void;
  existingFolders: string[];
}

export function CreateDeck({ onComplete, onCancel, existingFolders }: CreateDeckProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [folder, setFolder] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onComplete({
        title: title.trim(),
        description: description.trim(),
        folder: folder.trim() || undefined,
        cards: []
      });
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onCancel}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
        >
          <Icon name="arrow_back" size={24} />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Create New Deck</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
              Deck Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              autoFocus
              required
              disabled={isSubmitting}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Biology 101: Cell Structure"
              className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition disabled:opacity-50 text-slate-800 font-bold placeholder:text-slate-400 placeholder:font-medium"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
              Description (Optional)
            </label>
            <textarea
              id="description"
              disabled={isSubmitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a brief description or context for this deck..."
              rows={3}
              className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none transition disabled:opacity-50 text-slate-700 font-medium placeholder:text-slate-400"
            />
          </div>

          <div>
            <label htmlFor="folder" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
              Folder / Subject (Optional)
            </label>
            <div className="relative">
              <input
                id="folder"
                type="text"
                list="folder-list"
                disabled={isSubmitting}
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="e.g. Biology, Languages, Semester 1"
                className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition disabled:opacity-50 text-slate-800 font-medium placeholder:text-slate-400"
              />
              <datalist id="folder-list">
                {existingFolders.map(f => (
                  <option key={f} value={f} />
                ))}
              </datalist>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <Icon name="folder" size={20} />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="flex items-center justify-center gap-2 bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 transition shadow-sm active:scale-[0.98]"
            >
              {isSubmitting ? (
                <>
                  <Icon name="progress_activity" size={20} className="animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Deck'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
