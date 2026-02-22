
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
        className={`relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-4 border-yellow-500 bg-yellow-400 shadow-lg flex items-center justify-center overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle,_#facc15_20%,_transparent_20%)] bg-[length:20px_20px]" />
        
        <div className="absolute top-2 w-full text-center z-20">
          <span className="text-[12px] sm:text-sm font-black text-yellow-900 drop-shadow-sm bg-white/40 px-2 py-0.5 rounded-full backdrop-blur-[2px]">
            疯狂 8 点
          </span>
        </div>

        <img 
          src="https://images.unsplash.com/photo-1626544823113-3b12386ad990?auto=format&fit=crop&q=80&w=400" 
          alt="海绵宝宝"
          className="w-4/5 h-4/5 object-contain z-10 drop-shadow-md mt-2"
          referrerPolicy="no-referrer"
        />
        
        <div className="absolute bottom-1 w-full text-center z-20">
          <span className="text-[10px] font-black text-yellow-800 uppercase tracking-widest bg-yellow-200/80 px-2 py-0.5 rounded-full backdrop-blur-sm border border-yellow-300">
            SPONGEBOB
          </span>
        </div>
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
