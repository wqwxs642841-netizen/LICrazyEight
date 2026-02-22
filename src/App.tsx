/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, Suit, Rank, GameState, GameStatus } from './types';
import { createDeck, shuffle, INITIAL_HAND_SIZE } from './constants';
import { canPlayCard, getAIMove, chooseBestSuit } from './utils/gameLogic';
import { CardComponent } from './components/Card';
import { SuitPicker } from './components/SuitPicker';
import { Trophy, RotateCcw, Play, Info, Layers, ChevronRight, AlertCircle, Heart, Diamond, Club, Spade } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    deck: [],
    playerHand: [],
    aiHand: [],
    discardPile: [],
    currentSuit: null,
    turn: 'PLAYER',
    status: 'START',
    winner: null,
    lastAction: '欢迎来到 larui 的疯狂 8 点！',
  });

  const [showSuitPicker, setShowSuitPicker] = useState(false);
  const [pendingCard, setPendingCard] = useState<Card | null>(null);
  const aiThinkingRef = useRef(false);

  const initGame = () => {
    const fullDeck = shuffle(createDeck());
    const playerHand = fullDeck.splice(0, INITIAL_HAND_SIZE);
    const aiHand = fullDeck.splice(0, INITIAL_HAND_SIZE);
    
    // First card can't be an 8 for simplicity in starting
    let firstCardIndex = 0;
    while (fullDeck[firstCardIndex].rank === Rank.EIGHT) {
      firstCardIndex++;
    }
    const discardPile = [fullDeck.splice(firstCardIndex, 1)[0]];

    setGameState({
      deck: fullDeck,
      playerHand,
      aiHand,
      discardPile,
      currentSuit: null,
      turn: 'PLAYER',
      status: 'PLAYING',
      winner: null,
      lastAction: '游戏开始！轮到你了。',
    });
    setShowSuitPicker(false);
    setPendingCard(null);
  };

  const checkWinner = (state: GameState) => {
    if (state.playerHand.length === 0) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      return 'PLAYER';
    }
    if (state.aiHand.length === 0) {
      return 'AI';
    }
    return null;
  };

  const handleDraw = () => {
    if (gameState.turn !== 'PLAYER' || gameState.status !== 'PLAYING') return;

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    const hasPlayable = gameState.playerHand.some(c => canPlayCard(c, topCard, gameState.currentSuit));

    if (hasPlayable) {
      setGameState(prev => ({ ...prev, lastAction: '你有可以出的牌！' }));
      return;
    }

    if (gameState.deck.length === 0) {
      setGameState(prev => ({
        ...prev,
        turn: 'AI',
        lastAction: '牌堆已空！跳过本回合。',
      }));
      return;
    }

    const newDeck = [...gameState.deck];
    const drawnCard = newDeck.pop()!;
    
    const suitNames: Record<Suit, string> = {
      [Suit.HEARTS]: '红心',
      [Suit.DIAMONDS]: '方块',
      [Suit.CLUBS]: '梅花',
      [Suit.SPADES]: '黑桃',
    };

    setGameState(prev => ({
      ...prev,
      deck: newDeck,
      playerHand: [...prev.playerHand, drawnCard],
      lastAction: `你摸到了 ${suitNames[drawnCard.suit]}${drawnCard.rank}。`,
      // If the drawn card is playable, we could let them play it immediately or just end turn.
      // Standard rules: draw until playable or just draw one. Let's do draw one.
      turn: canPlayCard(drawnCard, topCard, gameState.currentSuit) ? 'PLAYER' : 'AI'
    }));
  };

  const playCard = (card: Card, isPlayer: boolean, chosenSuit?: Suit) => {
    const suitNames: Record<Suit, string> = {
      [Suit.HEARTS]: '红心',
      [Suit.DIAMONDS]: '方块',
      [Suit.CLUBS]: '梅花',
      [Suit.SPADES]: '黑桃',
    };

    setGameState(prev => {
      const hand = isPlayer ? prev.playerHand : prev.aiHand;
      const newHand = hand.filter(c => c.id !== card.id);
      const newDiscard = [...prev.discardPile, card];
      const nextTurn = isPlayer ? 'AI' : 'PLAYER';
      
      const newState = {
        ...prev,
        playerHand: isPlayer ? newHand : prev.playerHand,
        aiHand: isPlayer ? prev.aiHand : newHand,
        discardPile: newDiscard,
        currentSuit: card.rank === Rank.EIGHT ? (chosenSuit || null) : null,
        turn: nextTurn as 'PLAYER' | 'AI',
        lastAction: `${isPlayer ? '你' : 'AI'} 打出了 ${suitNames[card.suit]}${card.rank}${chosenSuit ? ` 并选择了 ${suitNames[chosenSuit]}` : ''}。`,
      };

      const winner = checkWinner(newState);
      if (winner) {
        newState.status = 'GAME_OVER';
        newState.winner = winner;
      }

      return newState;
    });
  };

  const handlePlayerCardClick = (card: Card) => {
    if (gameState.turn !== 'PLAYER' || gameState.status !== 'PLAYING') return;
    
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    if (!canPlayCard(card, topCard, gameState.currentSuit)) return;

    if (card.rank === Rank.EIGHT) {
      setPendingCard(card);
      setShowSuitPicker(true);
    } else {
      playCard(card, true);
    }
  };

  const handleSuitSelect = (suit: Suit) => {
    if (pendingCard) {
      playCard(pendingCard, true, suit);
      setPendingCard(null);
      setShowSuitPicker(false);
    }
  };

  // AI Logic
  useEffect(() => {
    if (gameState.turn === 'AI' && gameState.status === 'PLAYING' && !aiThinkingRef.current) {
      aiThinkingRef.current = true;
      
      const timer = setTimeout(() => {
        const topCard = gameState.discardPile[gameState.discardPile.length - 1];
        const move = getAIMove(gameState.aiHand, topCard, gameState.currentSuit);

        if (move) {
          if (move.rank === Rank.EIGHT) {
            const bestSuit = chooseBestSuit(gameState.aiHand.filter(c => c.id !== move.id));
            playCard(move, false, bestSuit);
          } else {
            playCard(move, false);
          }
        } else {
          // AI must draw
          if (gameState.deck.length > 0) {
            const newDeck = [...gameState.deck];
            const drawnCard = newDeck.pop()!;
            const canPlayDrawn = canPlayCard(drawnCard, topCard, gameState.currentSuit);
            
            setGameState(prev => ({
              ...prev,
              deck: newDeck,
              aiHand: [...prev.aiHand, drawnCard],
              lastAction: 'AI 摸了一张牌。',
              turn: canPlayDrawn ? 'AI' : 'PLAYER'
            }));

            // If AI can play the drawn card, it will trigger this effect again
          } else {
            setGameState(prev => ({
              ...prev,
              turn: 'PLAYER',
              lastAction: 'AI 跳过回合（牌堆已空）。',
            }));
          }
        }
        aiThinkingRef.current = false;
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [gameState.turn, gameState.status, gameState.discardPile, gameState.aiHand, gameState.deck, gameState.currentSuit]);

  const getSuitIcon = (suit: Suit) => {
    switch (suit) {
      case Suit.HEARTS: return <Heart className="text-rose-500 inline" size={20} fill="currentColor" />;
      case Suit.DIAMONDS: return <Diamond className="text-rose-500 inline" size={20} fill="currentColor" />;
      case Suit.CLUBS: return <Club className="text-slate-700 inline" size={20} fill="currentColor" />;
      case Suit.SPADES: return <Spade className="text-slate-700 inline" size={20} fill="currentColor" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-slate-900 font-sans selection:bg-emerald-100 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Layers size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">larui 的疯狂 8 点</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">当前动态</span>
            <span className="text-sm font-medium text-slate-600">{gameState.lastAction}</span>
          </div>
          <button 
            onClick={initGame}
            className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400 hover:text-emerald-500"
            title="重新开始"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 relative flex flex-col p-4 sm:p-8 gap-8 max-w-7xl mx-auto w-full">
        
        {gameState.status === 'START' ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-md"
            >
              <div className="mb-8 flex justify-center gap-4">
                <div className="w-16 h-24 bg-rose-500 rounded-lg rotate-[-15deg] shadow-xl flex items-center justify-center text-white font-bold text-2xl">8</div>
                <div className="w-16 h-24 bg-emerald-500 rounded-lg rotate-[5deg] shadow-xl flex items-center justify-center text-white font-bold text-2xl">8</div>
                <div className="w-16 h-24 bg-indigo-500 rounded-lg rotate-[20deg] shadow-xl flex items-center justify-center text-white font-bold text-2xl">8</div>
              </div>
              <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter">疯狂 8 点</h2>
              <p className="text-slate-500 mb-8 text-lg">匹配花色或点数。使用 8 作为万能牌。第一个清空手牌的人获胜！</p>
              <button
                onClick={initGame}
                className="group relative px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-xl shadow-2xl shadow-slate-200 hover:scale-105 transition-all flex items-center gap-3 mx-auto"
              >
                <Play fill="currentColor" />
                开始游戏
              </button>
            </motion.div>
          </div>
        ) : (
          <>
            {/* AI Hand */}
            <div className="flex flex-col items-center">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">对手的手牌</span>
                <span className="px-2 py-0.5 bg-slate-100 rounded-full text-xs font-bold text-slate-600">{gameState.aiHand.length} 张牌</span>
              </div>
              <div className="flex justify-center -space-x-12 sm:-space-x-16 h-40 sm:h-52 items-center">
                {gameState.aiHand.map((card, i) => (
                  <CardComponent 
                    key={card.id} 
                    card={card} 
                    isFaceDown 
                    className="hover:z-10 transition-all"
                    style={{ 
                      rotate: `${(i - (gameState.aiHand.length - 1) / 2) * 5}deg`,
                      y: Math.abs(i - (gameState.aiHand.length - 1) / 2) * 4
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Center Area: Deck and Discard */}
            <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-12 sm:gap-24">
              {/* Draw Pile */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-emerald-400 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-500"></div>
                  <button 
                    onClick={handleDraw}
                    disabled={gameState.turn !== 'PLAYER' || gameState.deck.length === 0}
                    className="relative"
                  >
                    {gameState.deck.length > 0 ? (
                      <div className="relative">
                        {/* Stack effect */}
                        <div className="absolute top-1 left-1 w-24 h-36 sm:w-32 sm:h-48 bg-slate-200 rounded-xl border-2 border-slate-300"></div>
                        <div className="absolute top-2 left-2 w-24 h-36 sm:w-32 sm:h-48 bg-slate-100 rounded-xl border-2 border-slate-200"></div>
                        <CardComponent card={gameState.deck[0]} isFaceDown className="relative z-10" />
                        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                          <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm border border-slate-100">
                            <span className="text-xs font-black text-slate-900">{gameState.deck.length}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                        <Layers size={32} />
                      </div>
                    )}
                  </button>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">摸牌堆</span>
              </div>

              {/* Discard Pile */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <AnimatePresence mode="popLayout">
                    {gameState.discardPile.slice(-1).map((card) => (
                      <motion.div
                        key={card.id}
                        initial={{ scale: 1.5, rotate: 45, opacity: 0, x: -100 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1, x: 0 }}
                        transition={{ type: 'spring', damping: 15 }}
                      >
                        <CardComponent card={card} disabled />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {gameState.currentSuit && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-full shadow-xl border-2 border-emerald-100 flex items-center justify-center z-30"
                    >
                      {getSuitIcon(gameState.currentSuit)}
                    </motion.div>
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">弃牌堆</span>
              </div>
            </div>

            {/* Player Hand */}
            <div className="flex flex-col items-center">
              <div className="mb-4 flex items-center gap-4">
                <div className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${gameState.turn === 'PLAYER' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-slate-100 text-slate-400'}`}>
                  {gameState.turn === 'PLAYER' ? (
                    <>
                      <ChevronRight size={16} />
                      你的回合
                    </>
                  ) : (
                    'AI 正在思考...'
                  )}
                </div>
              </div>
              
              <div className="flex justify-center -space-x-8 sm:-space-x-12 h-48 sm:h-64 items-end pb-8">
                {gameState.playerHand.map((card, i) => {
                  const topCard = gameState.discardPile[gameState.discardPile.length - 1];
                  const playable = canPlayCard(card, topCard, gameState.currentSuit) && gameState.turn === 'PLAYER';
                  
                  return (
                    <CardComponent 
                      key={card.id} 
                      card={card} 
                      isPlayable={playable}
                      onClick={() => handlePlayerCardClick(card)}
                      className="hover:z-30 transition-all"
                      style={{ 
                        rotate: `${(i - (gameState.playerHand.length - 1) / 2) * 3}deg`,
                        y: Math.abs(i - (gameState.playerHand.length - 1) / 2) * 2
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Modals & Overlays */}
      <SuitPicker isOpen={showSuitPicker} onSelect={handleSuitSelect} />

      <AnimatePresence>
        {gameState.status === 'GAME_OVER' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] shadow-2xl p-12 max-w-md w-full text-center border border-slate-100"
            >
              <div className={`w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center ${gameState.winner === 'PLAYER' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                {gameState.winner === 'PLAYER' ? <Trophy size={48} /> : <AlertCircle size={48} />}
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">
                {gameState.winner === 'PLAYER' ? '胜利！' : '游戏结束'}
              </h2>
              <p className="text-slate-500 mb-10 text-lg">
                {gameState.winner === 'PLAYER' 
                  ? '太棒了！你清空了所有手牌。' 
                  : 'AI 这次更快。想再来一局吗？'}
              </p>
              <button
                onClick={initGame}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                <RotateCcw size={24} />
                再来一局
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Action Bar */}
      {gameState.status === 'PLAYING' && gameState.turn === 'PLAYER' && (
        <div className="sm:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
          <button 
            onClick={handleDraw}
            className="px-6 py-3 bg-white border-2 border-emerald-500 text-emerald-600 rounded-full font-bold shadow-xl flex items-center gap-2"
          >
            <Layers size={18} />
            摸一张牌
          </button>
        </div>
      )}

      {/* Footer Info */}
      <footer className="px-6 py-3 border-t border-slate-100 bg-white/50 text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span>标准 52 张牌组</span>
          <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
          <span>8 是万能牌</span>
        </div>
        <div className="flex items-center gap-1">
          <Info size={12} />
          <span>规则：匹配花色或点数</span>
        </div>
      </footer>
    </div>
  );
}
