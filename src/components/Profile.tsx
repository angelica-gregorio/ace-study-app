import React, { useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { Icon } from './Icon';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useDecks } from '../hooks/useDecks';

interface UserProfile {
  totalCardsStudied: number;
  studyStreakDays: number;
  lastStudyDate: string;
}

export function Profile({ onBack }: { onBack: () => void }) {
  const { user } = useAuth();
  const { decks } = useDecks();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users_stats', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          setProfile({ totalCardsStudied: 0, studyStreakDays: 0, lastStudyDate: '' });
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
        setProfile({ totalCardsStudied: 0, studyStreakDays: 0, lastStudyDate: '' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Icon name="progress_activity" size={32} className="text-slate-400 animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  const totalDecks = decks.length;
  const totalCards = decks.reduce((acc, deck) => acc + deck.cards.length, 0);

  return (
    <div className="max-w-3xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
        >
          <Icon name="arrow_back" size={24} />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Your Profile</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm mb-8 flex items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden shadow-inner">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <Icon name="person" size={40} />
          )}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{user?.displayName || 'Student'}</h2>
          <p className="text-slate-500 font-medium">{user?.email}</p>
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-800 mb-6">Study Stats</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm border-t-4 border-t-red-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="text-red-500 mb-2">
            <Icon name="local_fire_department" size={32} />
          </div>
          <p className="text-3xl font-black text-slate-800 mb-1">{profile.studyStreakDays} <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Days</span></p>
          <p className="text-sm text-slate-500 font-medium">Current Streak</p>
          <div className="absolute -right-4 -bottom-4 text-red-50 opacity-50 group-hover:scale-110 transition-transform">
            <Icon name="local_fire_department" size={100} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm border-t-4 border-t-indigo-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="text-indigo-500 mb-2">
            <Icon name="style" size={32} />
          </div>
          <p className="text-3xl font-black text-slate-800 mb-1">{profile.totalCardsStudied} <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Cards</span></p>
          <p className="text-sm text-slate-500 font-medium">Total Studied</p>
          <div className="absolute -right-4 -bottom-4 text-indigo-50 opacity-50 group-hover:scale-110 transition-transform">
            <Icon name="style" size={100} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm border-t-4 border-t-emerald-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="text-emerald-500 mb-2">
            <Icon name="library_books" size={32} />
          </div>
          <p className="text-3xl font-black text-slate-800 mb-1">{totalDecks} <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Decks</span></p>
          <p className="text-sm text-slate-500 font-medium">{totalCards} total cards created</p>
          <div className="absolute -right-4 -bottom-4 text-emerald-50 opacity-50 group-hover:scale-110 transition-transform">
            <Icon name="library_books" size={100} />
          </div>
        </div>

      </div>
    </div>
  );
}
