import { useState, useEffect } from 'react';
import { Deck, Flashcard } from '../types';
import { useAuth } from '../components/AuthProvider';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function useDecks() {
  const { user } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setDecks([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, "decks"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedDecks: Deck[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedDecks.push({
          id: doc.id,
          title: data.title,
          description: data.description,
          // Handle serverTimestamp which might be null locally before sync
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          lastStudied: data.lastStudied?.toMillis ? data.lastStudied.toMillis() : -1,
          folder: data.folder || undefined,
          cards: data.cards || [],
        });
      });
      // Sort by creation time descending (rough)
      fetchedDecks.sort((a, b) => b.createdAt - a.createdAt);
      setDecks(fetchedDecks);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching decks:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addDeck = async (deck: Omit<Deck, 'id' | 'createdAt' | 'lastStudied' | 'userId'>) => {
    if (!user) return "";
    const newId = crypto.randomUUID();
    const docRef = doc(db, "decks", newId);
    
    const deckData: any = {
      userId: user.uid,
      title: deck.title,
      description: deck.description,
      cards: deck.cards || [],
      lastStudied: -1,
      createdAt: serverTimestamp()
    };
    
    if (deck.folder) {
      deckData.folder = deck.folder;
    }
    
    await setDoc(docRef, deckData);
    return newId;
  };

  const updateDeck = async (id: string, updates: Partial<Deck>) => {
    if (!user) return;
    const docRef = doc(db, "decks", id);
    const validUpdates: any = {};
    if (updates.title !== undefined) validUpdates.title = updates.title;
    if (updates.description !== undefined) validUpdates.description = updates.description;
    if (updates.cards !== undefined) validUpdates.cards = updates.cards;
    if (updates.lastStudied !== undefined) {
       validUpdates.lastStudied = updates.lastStudied === -1 ? -1 : serverTimestamp();
    }
    if (updates.folder !== undefined) {
      validUpdates.folder = updates.folder;
    }
    
    await updateDoc(docRef, validUpdates);
  };

  const deleteDeck = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "decks", id));
    } catch (e: any) {
      console.error(e);
      alert('Failed to delete deck: ' + e.message);
    }
  };

  const addCardToDeck = async (deckId: string, card: Omit<Flashcard, 'id'>) => {
    if (!user) return;
    const currentDeck = decks.find(d => d.id === deckId);
    if (!currentDeck) return;
    
    const newCards = [...currentDeck.cards, { ...card, id: crypto.randomUUID() }];
    await updateDoc(doc(db, "decks", deckId), { cards: newCards });
  };

  const updateCardInDeck = async (deckId: string, cardId: string, updates: Partial<Flashcard>) => {
    if (!user) return;
    const currentDeck = decks.find(d => d.id === deckId);
    if (!currentDeck) return;
    
    const newCards = currentDeck.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c));
    await updateDoc(doc(db, "decks", deckId), { cards: newCards });
  };

  const removeCardFromDeck = async (deckId: string, cardId: string) => {
    if (!user) return;
    const currentDeck = decks.find(d => d.id === deckId);
    if (!currentDeck) return;
    
    try {
      const newCards = currentDeck.cards.filter((c) => c.id !== cardId);
      await updateDoc(doc(db, "decks", deckId), { cards: newCards });
    } catch (e: any) {
      console.error(e);
      alert('Failed to remove card: ' + e.message);
    }
  };

  return {
    decks,
    loading,
    addDeck,
    updateDeck,
    deleteDeck,
    addCardToDeck,
    updateCardInDeck,
    removeCardFromDeck,
  };
}
