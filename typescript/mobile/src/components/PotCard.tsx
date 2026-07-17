import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Pot } from '../types';

interface PotCardProps {
  pot: Pot;
}

export default function PotCard({ pot }: PotCardProps) {
  const router = useRouter();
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
    <TouchableOpacity
      onPress={() => router.push({ pathname: '/stake', params: { potId: pot.id } })}
      className={`bg-gradient-to-br ${potColors[pot.runtime as keyof typeof potColors]} p-6 rounded-lg`}
    >
      <View className="flex-row justify-between items-start">
        <View>
          <Text className="text-3xl mb-2">{potEmojis[pot.runtime as keyof typeof potEmojis]}</Text>
          <Text className="text-lg font-bold text-white mb-2">{pot.name}</Text>
          <Text className="text-2xl font-bold text-white">€{pot.prize.toFixed(2)}</Text>
        </View>
        <View className="text-right">
          <Text className="text-sm text-slate-200">{countdown}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
