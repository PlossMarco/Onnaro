import React, { useEffect, useState } from 'react';
import { Pot } from '../types';

interface PotCardProps {
  pot: Pot;
  onClick: () => void;
}

export function PotCard({ pot, onClick }: PotCardProps) {
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(pot.payout);
      const diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        setCountdown('Drawing soon!');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setCountdown(`${days}d ${hours}h`);
      } else {
        setCountdown(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [pot]);

  const potColors = {
    TAG: 'from-green-600 to-green-700',
    WOCHE: 'from-blue-600 to-blue-700',
    MONAT: 'from-purple-600 to-purple-700',
    JAHR: 'from-amber-600 to-amber-700',
  };

  const potEmojis = {
    TAG: '⚡',
    WOCHE: '📅',
    MONAT: '📆',
    JAHR: '🎊',
  };

  return (
    <button
      onClick={onClick}
      className={`bg-gradient-to-br ${potColors[pot.runtime]} p-6 rounded-lg text-white shadow-lg hover:shadow-2xl transition transform hover:scale-105 cursor-pointer`}
    >
      <div className="text-3xl mb-2">{potEmojis[pot.runtime]}</div>
      <h3 className="text-lg font-bold mb-2">{pot.name}</h3>
      <div className="text-2xl font-bold mb-2">€{pot.prize.toFixed(2)}</div>
      <div className="text-sm text-slate-200">{countdown}</div>
    </button>
  );
}
