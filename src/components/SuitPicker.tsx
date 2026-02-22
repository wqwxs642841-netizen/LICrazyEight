
import React from 'react';
import { Suit } from '../types';
import { Heart, Diamond, Club, Spade, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SuitPickerProps {
  onSelect: (suit: Suit) => void;
  isOpen: boolean;
}

export const SuitPicker: React.FC<SuitPickerProps> = ({ onSelect, isOpen }) => {
  const suits = [
    { type: Suit.HEARTS, icon: Heart, color: 'text-rose-600', bg: 'bg-rose-50', hover: 'hover:bg-rose-100', label: '红心' },
    { type: Suit.DIAMONDS, icon: Diamond, color: 'text-rose-600', bg: 'bg-rose-50', hover: 'hover:bg-rose-100', label: '方块' },
    { type: Suit.CLUBS, icon: Club, color: 'text-slate-900', bg: 'bg-slate-50', hover: 'hover:bg-slate-100', label: '梅花' },
    { type: Suit.SPADES, icon: Spade, color: 'text-slate-900', bg: 'bg-slate-50', hover: 'hover:bg-slate-100', label: '黑桃' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center"
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-2">疯狂 8 点!</h2>
            <p className="text-slate-500 mb-8">选择接下来要出的花色</p>
            
            <div className="grid grid-cols-2 gap-4">
              {suits.map(({ type, icon: Icon, color, bg, hover, label }) => (
                <button
                  key={type}
                  onClick={() => onSelect(type)}
                  className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-all ${bg} ${hover} ${color} group`}
                >
                  <Icon size={48} className="group-hover:scale-110 transition-transform" fill="currentColor" />
                  <span className="mt-2 font-bold uppercase tracking-wider">{label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
