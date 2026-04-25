import React, { useState, FormEvent, useRef } from 'react';
import { generateFlashcards } from '../lib/gemini';
import { Deck, Flashcard } from '../types';
import { Icon } from './Icon';

interface AIGeneratorProps {
  onComplete: (deck: Omit<Deck, 'id' | 'createdAt'>) => void;
}

export function AIGenerator({ onComplete }: AIGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [count, setCount] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [mode, setMode] = useState<'topic' | 'document'>('topic');
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    
    // Read the text from the file
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setFileContent(text);
      if (!topic) {
        setTopic(file.name.replace(/\.[^/.]+$/, "")); // Set topic to filename without extension
      }
    };
    reader.onerror = () => {
      setError("Failed to read file contents.");
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'topic' && !topic.trim()) return;
    if (mode === 'document' && !fileContent) {
      setError("Please upload a document to generate from.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const targetTopic = mode === 'document' && !topic ? (fileName || 'Document text') : topic;
      const cards = await generateFlashcards(targetTopic, count, mode === 'document' ? fileContent || undefined : undefined);
      
      const cardsWithId: Flashcard[] = cards.map(c => ({
        ...c,
        id: crypto.randomUUID()
      }));
      
      onComplete({
        title: topic,
        description: description || `AI-generated flashcards for ${topic}`,
        cards: cardsWithId,
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong while generating cards.');
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-white shadow-xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 text-white">
          <Icon name="psychology" size={160} />
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded text-[10px] font-bold mb-4 uppercase tracking-widest text-slate-300">
            <Icon name="auto_awesome" size={14} /> Powered by Gemini
          </div>
          <h1 className="text-3xl font-bold mb-3">AI Deck Generator</h1>
          <p className="text-slate-400 text-lg max-w-md">
            Transform any topic or document into a complete set of study materials instantly.
          </p>
        </div>
      </div>

      <div className="flex bg-slate-100 p-1 rounded-xl mb-6 mx-auto w-fit">
        <button
          type="button"
          onClick={() => setMode('topic')}
          className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${mode === 'topic' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          From Topic
        </button>
        <button
          type="button"
          onClick={() => setMode('document')}
          className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${mode === 'document' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          From Document
        </button>
      </div>

      <div className="bg-white border text-left border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-rose-50 text-rose-700 p-4 rounded-xl text-sm border border-rose-200 font-bold">
              {error}
            </div>
          )}

          {mode === 'document' && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
                Upload Document (.txt, .md, .csv)
              </label>
              
              {!fileContent ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <Icon name="cloud_upload" size={40} className="mx-auto text-slate-400 mb-3" />
                  <p className="font-bold text-slate-700">Click to upload a document</p>
                  <p className="text-xs text-slate-500 mt-1">Plain text files work best</p>
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    accept=".txt,.md,.csv" 
                    onChange={handleFileUpload} 
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 p-4 rounded-xl">
                  <div className="flex items-center gap-3 text-emerald-700">
                    <Icon name="description" size={20} />
                    <div>
                      <p className="font-bold text-sm">{fileName}</p>
                      <p className="text-xs opacity-80">Document loaded</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setFileContent(null);
                      setFileName(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-2 hover:bg-emerald-100 rounded-lg text-emerald-700 transition"
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

          <div>
            <label htmlFor="topic" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
              {mode === 'document' ? 'Title for Deck (Optional)' : 'Topic or Subject'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Icon name="my_location" size={18} />
              </div>
              <input
                id="topic"
                type="text"
                autoFocus
                required
                disabled={isGenerating}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={mode === 'document' ? "Title of your deck" : "e.g., Cellular respiration, French irregular verbs, React Hooks..."}
                className="block w-full pl-10 pr-3 py-3 border-transparent rounded-lg bg-slate-100 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition disabled:opacity-50 text-slate-800 font-bold placeholder:text-slate-400 placeholder:font-medium"
              />
            </div>
            {mode === 'topic' && <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Provide a specific topic to get the best results.</p>}
          </div>

          {mode === 'topic' && (
            <div>
              <label htmlFor="description" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
                Optional Context / Description
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 pt-3 pointer-events-none text-slate-400">
                  <Icon name="match_case" size={18} />
                </div>
                <textarea
                  id="description"
                  disabled={isGenerating}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Any specific focus areas? e.g. Focus on the Krebs cycle and ATP generation."
                  rows={3}
                  className="block w-full pl-10 pr-3 py-3 border-transparent rounded-lg bg-slate-100 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none transition disabled:opacity-50 text-slate-700 font-medium placeholder:text-slate-400"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="count" className="block text-[10px] font-bold uppercase tracking-widest text-slate-800 mb-2">
              Number of Cards ({count})
            </label>
            <input
              id="count"
              type="range"
              min="5"
              max="30"
              step="5"
              disabled={isGenerating}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full accent-red-600 disabled:opacity-50"
            />
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
              <span>Short (5)</span>
              <span>Medium (15)</span>
              <span>Long (30)</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isGenerating || (mode === 'topic' ? !topic.trim() : !fileContent)}
              className="w-full flex items-center justify-center gap-2 bg-red-600 text-white p-4 rounded-lg font-bold text-lg hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 transition shadow-sm active:scale-[0.98]"
            >
              {isGenerating ? (
                <>
                  <Icon name="progress_activity" size={24} className="animate-spin" />
                  Generating Magic...
                </>
              ) : (
                <>
                  <Icon name="auto_awesome" size={24} />
                  Generate Flashcards
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
