
import React from 'react';
import { Card as CardType, Suit, Rank } from '../types';
import { Heart, Diamond, Club, Spade } from 'lucide-react';
import { motion } from 'motion/react';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isFaceDown?: boolean;
  isPlayable?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const CardComponent: React.FC<CardProps> = ({
  card,
  onClick,
  disabled,
  isFaceDown,
  isPlayable,
  className = '',
  style,
}) => {
  const isRed = card.suit === Suit.HEARTS || card.suit === Suit.DIAMONDS;

  const getSuitIcon = (suit: Suit, size = 24) => {
    switch (suit) {
      case Suit.HEARTS: return <Heart size={size} fill="currentColor" />;
      case Suit.DIAMONDS: return <Diamond size={size} fill="currentColor" />;
      case Suit.CLUBS: return <Club size={size} fill="currentColor" />;
      case Suit.SPADES: return <Spade size={size} fill="currentColor" />;
    }
  };

  if (isFaceDown) {
    return (
      <motion.div
        layout
        style={style}
        className={`relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-4 border-slate-800 bg-slate-950 shadow-lg flex items-center justify-center overflow-hidden ${className}`}
      >
        {/* Pattern: Black background with white dots */}
        <div 
          className="absolute inset-0 opacity-20" 
          style={{ 
            backgroundImage: 'radial-gradient(circle, white 1.5px, transparent 1.5px)', 
            backgroundSize: '16px 16px' 
          }} 
        />
        
        {/* Decorative inner border */}
        <div className="absolute inset-2 border border-white/10 rounded-lg pointer-events-none" />

        {/* Center Text */}
        <div className="z-10 flex flex-col items-center">
          <span className="text-4xl sm:text-5xl font-black text-white tracking-[0.1em] drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]">
            疯狂
          </span>
          <div className="mt-3 h-1 w-16 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
        </div>

        {/* Corner accents */}
        <div className="absolute top-3 left-3 text-[10px] font-bold text-white/30 font-mono">8</div>
        <div className="absolute bottom-3 right-3 text-[10px] font-bold text-white/30 font-mono rotate-180">8</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      style={style}
      whileHover={!disabled && isPlayable ? { y: -20, scale: 1.05 } : {}}
      whileTap={!disabled && isPlayable ? { scale: 0.95 } : {}}
      onClick={!disabled && isPlayable ? onClick : undefined}
      className={`
        relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-2 bg-white shadow-xl flex flex-col p-2 sm:p-3 cursor-pointer select-none
        ${isRed ? 'text-rose-600 border-rose-100' : 'text-slate-900 border-slate-100'}
        ${isPlayable ? 'ring-4 ring-emerald-400 shadow-emerald-200/50' : ''}
        ${disabled ? 'opacity-80 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      <div className="flex justify-between items-start">
        <div className="flex flex-col items-center">
          <span className="text-lg sm:text-2xl font-bold leading-none">{card.rank}</span>
          <div className="mt-1">{getSuitIcon(card.suit, 16)}</div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        {getSuitIcon(card.suit, 48)}
      </div>

      <div className="flex justify-end items-end rotate-180">
        <div className="flex flex-col items-center">
          <span className="text-lg sm:text-2xl font-bold leading-none">{card.rank}</span>
          <div className="mt-1">{getSuitIcon(card.suit, 16)}</div>
        </div>
      </div>
    </motion.div>
  );
};
