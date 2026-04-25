import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../components/AuthProvider';
import { doc, getDoc, setDoc, increment, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function useStats() {
  const { user } = useAuth();
  
  const recordStudy = useCallback(async (cardsStudiedCount: number = 1) => {
    if (!user) return;
    const docRef = doc(db, 'users_stats', user.uid);
    const docSnap = await getDoc(docRef);
    
    const today = new Date().toISOString().split('T')[0];
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      const lastStudyDate = data.lastStudyDate || '';
      
      let newStreak = data.studyStreakDays || 0;
      if (lastStudyDate !== today) {
        // Did they study yesterday?
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (lastStudyDate === yesterdayStr) {
          newStreak++;
        } else {
          newStreak = 1;
        }
      }
      
      await updateDoc(docRef, {
        totalCardsStudied: increment(cardsStudiedCount),
        studyStreakDays: newStreak,
        lastStudyDate: today
      });
    } else {
      await setDoc(docRef, {
        userId: user.uid,
        totalCardsStudied: cardsStudiedCount,
        studyStreakDays: 1,
        lastStudyDate: today
      });
    }
  }, [user]);

  return { recordStudy };
}
