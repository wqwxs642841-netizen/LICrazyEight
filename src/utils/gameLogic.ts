
import { Card, Suit, Rank, GameState } from '../types';

export function canPlayCard(card: Card, topCard: Card, currentSuit: Suit | null): boolean {
  // 8 is wild
  if (card.rank === Rank.EIGHT) return true;

  // If a suit was chosen by an 8
  if (currentSuit) {
    return card.suit === currentSuit;
  }

  // Normal matching
  return card.suit === topCard.suit || card.rank === topCard.rank;
}

export function getAIMove(hand: Card[], topCard: Card, currentSuit: Suit | null): Card | null {
  // Try to find a non-8 card first to save the wild card
  const normalMoves = hand.filter(c => c.rank !== Rank.EIGHT && canPlayCard(c, topCard, currentSuit));
  if (normalMoves.length > 0) {
    // Pick a random normal move or prioritize a suit they have more of
    return normalMoves[Math.floor(Math.random() * normalMoves.length)];
  }

  // Use an 8 if available
  const eight = hand.find(c => c.rank === Rank.EIGHT);
  if (eight) return eight;

  return null;
}

export function chooseBestSuit(hand: Card[]): Suit {
  const counts: Record<Suit, number> = {
    [Suit.HEARTS]: 0,
    [Suit.DIAMONDS]: 0,
    [Suit.CLUBS]: 0,
    [Suit.SPADES]: 0,
  };

  hand.forEach(c => {
    if (c.rank !== Rank.EIGHT) {
      counts[c.suit]++;
    }
  });

  let bestSuit = Suit.HEARTS;
  let maxCount = -1;

  (Object.keys(counts) as Suit[]).forEach(suit => {
    if (counts[suit] > maxCount) {
      maxCount = counts[suit];
      bestSuit = suit;
    }
  });

  return bestSuit;
}
