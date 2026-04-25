import React, { useState, useRef, useEffect } from 'react';
import { Deck } from '../types';
import { Icon } from './Icon';
import { ai } from '../lib/gemini';

interface ChatModeProps {
  deck: Deck;
  onBack: () => void;
}

interface Message {
  role: 'user' | 'model';
  content: string;
}

export function ChatMode({ deck, onBack }: ChatModeProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: `Hi! I'm your AI study assistant for the **${deck.title}** deck. Ask me anything about the terms, ask for more examples, or ask me to quiz you on this material!` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      // Build context from the deck
      const contextStr = deck.cards.map(c => `Term: ${c.term}\nDefinition: ${c.definition}`).join('\n\n');
      const systemInstruction = `You are a helpful AI study assistant. Your job is to help the user master their flashcard deck titled "${deck.title}".\n\nHere is the content of the deck:\n${contextStr}\n\nAnswer questions accurately based mostly on the provided deck content. If the user asks for examples, explanations, or quizzes, provide them thoughtfully in a friendly tone. Use markdown formatting to make your responses easy to read.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
            { role: "user", parts: [{ text: systemInstruction }] },
            { role: "model", parts: [{ text: "Understood. I will act as the study assistant based on this deck." }] },
            ...messages.slice(1).map(m => ({
                role: m.role,
                parts: [{ text: m.content }]
            })),
            { role: "user", parts: [{ text: userMsg }] }
        ],
      });

      const modelText = response.text || "I'm not sure how to respond to that.";
      setMessages(prev => [...prev, { role: 'model', content: modelText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: 'Oops! Something went wrong communicating with the AI. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-[85vh] flex flex-col pt-4">
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-2"
        >
          <Icon name="arrow_back" size={20} />
          <span className="font-bold text-sm">Back to Deck</span>
        </button>
        
        <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-1.5 rounded-full">
          <Icon name="psychology" size={18} />
          <span className="text-xs font-bold uppercase tracking-widest">NotebookLM Chat</span>
        </div>
        <div className="w-20"></div>
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Icon name="psychology" size={18} />
                </div>
              )}
              
              <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 ${msg.role === 'user' ? 'bg-red-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
                {/* Basic markdown rendering workaround by splitting newlines. Best practice would use react-markdown, but we will use pre-wrap for now */}
                <div className="whitespace-pre-wrap font-medium">{msg.content}</div>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon name="person" size={18} />
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Icon name="psychology" size={18} />
              </div>
              <div className="bg-slate-100 text-slate-400 rounded-2xl rounded-bl-none px-5 py-3.5 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <form onSubmit={handleSend} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your cards..."
              className="w-full bg-white border border-slate-300 focus:border-red-500 rounded-xl pl-4 pr-12 py-3.5 outline-none font-medium shadow-sm transition-all focus:ring-2 focus:ring-red-100"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:hover:bg-red-600 transition"
            >
              <Icon name="send" size={18} />
            </button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">AI can make mistakes. Verify important info.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
