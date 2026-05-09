import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 40) / 4;

const cardColors: Record<number, string> = {
  1: '#ef4444',
  2: '#22c55e',
  3: '#f59e0b',
  4: '#a855f7',
  5: '#3b82f6',
  6: '#ec4899',
  7: '#14b8a6',
  8: '#d97706',
};

interface Card {
  id: string;
  value: number;
  matched: boolean;
}

const createDeck = (): Card[] => {
  let deck: Card[] = [];
  for (let i = 1; i <= 8; i++) {
    deck.push({ id: `${i}a`, value: i, matched: false });
    deck.push({ id: `${i}b`, value: i, matched: false });
  }
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

export default function App() {
  const [cards, setCards] = useState<Card[]>(createDeck());
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [score, setScore] = useState<number>(0);
  const [moves, setMoves] = useState<number>(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [gameWon, setGameWon] = useState<boolean>(false);

  useEffect(() => {
    if (cards.every((card) => card.matched) && cards.length > 0) {
      setGameWon(true);
    }
  }, [cards]);

  const handleCardPress = (id: string) => {
    if (isProcessing || flippedCards.length >= 2 || gameWon) return;

    const card = cards.find((c) => c.id === id);
    if (!card || card.matched || flippedCards.includes(id)) return;

    // Penalty for re-revealing a previously seen card
    if (seen.has(id)) {
      setScore((prev) => prev - 1);
    }

    // Mark as seen
    setSeen((prev) => {
      const newSeen = new Set(prev);
      newSeen.add(id);
      return newSeen;
    });

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setMoves((prev) => prev + 1);

      const [id1, id2] = newFlipped;
      const card1 = cards.find((c) => c.id === id1);
      const card2 = cards.find((c) => c.id === id2);

      if (card1 && card2 && card1.value === card2.value) {
        // Match!
        setTimeout(() => {
          setCards((prevCards) =>
            prevCards.map((c) =>
              c.id === id1 || c.id === id2 ? { ...c, matched: true } : c
            )
          );
          setScore((prev) => prev + 20);
          setFlippedCards([]);
          setIsProcessing(false);
        }, 600);
      } else {
        // No match → flip back
        setTimeout(() => {
          setFlippedCards([]);
          setIsProcessing(false);
        }, 1200);
      }
    }
  };

  const resetGame = () => {
    setCards(createDeck());
    setFlippedCards([]);
    setScore(0);
    setMoves(0);
    setSeen(new Set());
    setIsProcessing(false);
    setGameWon(false);
  };

  const isFaceUp = (card: Card) => flippedCards.includes(card.id) || card.matched;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Memory Card Game</Text>

      {/* Score & Moves */}
      <View style={styles.header}>
        <View style={styles.scoreBox}>
          <Text style={styles.label}>⭐ Score</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
        <View style={styles.scoreBox}>
          <Text style={styles.label}>🔄 Moves</Text>
          <Text style={styles.movesValue}>{moves}</Text>
        </View>
      </View>

      {/* 4x4 Grid */}
      <View style={styles.grid}>
        {cards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={styles.cardContainer}
            onPress={() => handleCardPress(card.id)}
            disabled={isProcessing || gameWon || card.matched}
          >
            <View
              style={[
                styles.card,
                isFaceUp(card) ? styles.cardFace : styles.cardBack,
              ]}
            >
              <Text
                style={[
                  styles.cardText,
                  { color: isFaceUp(card) ? cardColors[card.value] : '#ffffff' },
                ]}
              >
                {isFaceUp(card) ? card.value : '?'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Win Screen */}
      {gameWon && (
        <View style={styles.winContainer}>
          <View style={styles.congratsBox}>
            <Text style={styles.congratsEmoji}>🎉</Text>
            <Text style={styles.congratsText}>Congratulations!</Text>
            <Text style={styles.congratsSubtext}>
              You matched all the cards!
            </Text>
          </View>

          <TouchableOpacity style={styles.restartButton} onPress={resetGame}>
            <Text style={styles.restartButtonText}>🔄 Restart Game</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1e2937',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '90%',
    marginBottom: 30,
  },
  scoreBox: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 120,
  },
  label: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#eab308',
  },
  movesValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  cardContainer: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    margin: 5,
  },
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#e2e8f0',
  },
  cardBack: {
    backgroundColor: '#3b82f6',
  },
  cardFace: {
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
  },
  cardText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  winContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  congratsBox: {
    backgroundColor: '#f0fdf4',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  congratsEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  congratsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 4,
  },
  congratsSubtext: {
    fontSize: 16,
    color: '#166534',
    textAlign: 'center',
  },
  restartButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 999,
    width: '90%',
    alignItems: 'center',
  },
  restartButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});