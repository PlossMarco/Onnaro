import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { client } from '../../src/api/client';
import { Draw } from '../../src/types';

const getPotEmoji = (runtime: string) => {
  const emojis: Record<string, string> = {
    TAG: '⚡',
    WOCHE: '📅',
    MONAT: '📆',
    JAHR: '🎊',
  };
  return emojis[runtime] || '🎰';
};

const getPotGradient = (runtime: string) => {
  const gradients: Record<string, string> = {
    TAG: 'from-green-600 to-green-700',
    WOCHE: 'from-blue-600 to-blue-700',
    MONAT: 'from-purple-600 to-purple-700',
    JAHR: 'from-amber-600 to-amber-700',
  };
  return gradients[runtime] || 'from-slate-600 to-slate-700';
};

export default function WinnersScreen() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDraws();
  }, []);

  const loadDraws = async () => {
    try {
      setLoading(true);
      const data = await client.getLatestDraws(50);
      setDraws(data);
    } catch (error) {
      console.error('Failed to load draws:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDraws();
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-900 p-4"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text className="text-2xl font-bold text-white mb-4">🏆 Winners History</Text>

      {draws.length === 0 ? (
        <View className="items-center justify-center py-12">
          <Text className="text-slate-400">No draws yet</Text>
        </View>
      ) : (
        <View className="space-y-3">
          {draws.map((draw, idx) => (
            <View
              key={draw.id}
              className={`bg-gradient-to-r ${getPotGradient(draw.pot?.runtime || 'TAG')} p-4 rounded-lg`}
            >
              <View className="flex-row items-center gap-3 mb-3">
                <Text className="text-3xl">{getPotEmoji(draw.pot?.runtime || 'TAG')}</Text>
                <View className="flex-1">
                  <Text className="text-lg font-bold text-white">{draw.pot?.name}</Text>
                  <Text className="text-xs text-slate-200">Draw #{draws.length - idx}</Text>
                </View>
              </View>

              <View className="bg-black bg-opacity-30 p-3 rounded space-y-2">
                <View className="flex-row justify-between">
                  <Text className="text-slate-300 text-sm">Winner</Text>
                  <Text className="font-bold text-white">{draw.winner?.name || 'N/A'}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-slate-300 text-sm">Prize</Text>
                  <Text className="text-xl font-bold text-yellow-300">€{draw.payout.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-slate-300 text-sm">Drawn</Text>
                  <Text className="text-white font-bold">{new Date(draw.drawing).toLocaleDateString()}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
