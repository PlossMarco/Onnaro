import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pot } from '../types';
import { formatTicketsAsEur } from '../economy';

interface PotCardProps {
  pot: Pot;
}

const POT_STYLES = {
  TAG: { color: '#2FBF71', badge: 'rgba(47,191,113,0.15)', icon: 'calendar' as const, label: 'DAILY POT' },
  WOCHE: { color: '#3B82F6', badge: 'rgba(59,130,246,0.15)', icon: 'calendar-outline' as const, label: 'WEEKLY POT' },
  MONAT: { color: '#8B5CF6', badge: 'rgba(139,92,246,0.15)', icon: 'calendar-number' as const, label: 'MONTHLY POT' },
  JAHR: { color: '#E0A33E', badge: 'rgba(224,163,62,0.15)', icon: 'gift' as const, label: 'YEARLY POT' },
};

/**
 * Formats remaining time as hh:mm:ss below 24h, otherwise "Xd Xh Xm".
 */
function formatRemaining(diffMs: number): string {
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');

  return days > 0 ? `${days}d ${hours}h ${minutes}m` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export default function PotCard({ pot }: PotCardProps) {
  const router = useRouter();
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const tick = () => {
      const diff = new Date(pot.payout).getTime() - Date.now();
      setCountdown(diff <= 0 ? 'Drawing soon!' : formatRemaining(diff));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [pot]);

  const style = POT_STYLES[pot.runtime as keyof typeof POT_STYLES] ?? POT_STYLES.TAG;

  return (
    <TouchableOpacity
      onPress={() => router.push({ pathname: '/stake', params: { potId: pot.id } })}
      activeOpacity={0.8}
      className="flex-1 bg-surface border border-surface-border rounded-2xl p-4"
    >
      <View className="flex-row items-center mb-3">
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: style.badge }}
        >
          <Ionicons name={style.icon} size={20} color={style.color} />
        </View>
        <Text className="text-white text-xs font-bold flex-1" numberOfLines={1}>
          {style.label}
        </Text>
      </View>

      <Text className="text-2xl font-bold mb-3" style={{ color: style.color }} numberOfLines={1}>
        {formatTicketsAsEur(pot.prize)}
      </Text>

      <View className="flex-row items-center">
        <Ionicons name="time-outline" size={13} color="#8A93A6" />
        <View className="ml-1.5 flex-1">
          <Text className="text-muted text-[11px]">Draw in</Text>
          <Text className="text-muted text-xs" numberOfLines={1}>
            {countdown}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
