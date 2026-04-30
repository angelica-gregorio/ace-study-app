export interface Flashcard {
  id: string;
  term: string;
  definition: string;
  easeFactor?: number;
  interval?: number;
  repetitions?: number;
  nextReview?: number; // timestamp
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  createdAt: number;
  lastStudied?: number;
  folder?: string;
}
