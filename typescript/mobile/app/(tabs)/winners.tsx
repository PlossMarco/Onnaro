import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { client } from '../../src/api/client';
import { Draw } from '../../src/types';

const POT_STYLES: Record<string, { color: string; icon: 'calendar' | 'calendar-outline' | 'calendar-number' | 'gift'; label: string }> = {
  TAG: { color: '#2FBF71', icon: 'calendar', label: 'DAILY POT' },
  WOCHE: { color: '#3B82F6', icon: 'calendar-outline', label: 'WEEKLY POT' },
  MONAT: { color: '#8B5CF6', icon: 'calendar-number', label: 'MONTHLY POT' },
  JAHR: { color: '#E0A33E', icon: 'gift', label: 'YEARLY POT' },
};

export default function WinnersScreen() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDraws();
  }, []);

  const loadDraws = async () => {
    try {
      setDraws(await client.getLatestDraws(50));
    } catch (error) {
      console.error('Failed to load draws:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDraws();
    setRefreshing(false);
  };

  return (
    <LinearGradient colors={['#0A1020', '#0D1526']} style={{ flex: 1 }}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E0A33E" />
        }
      >
        <Text className="text-2xl font-bold text-white pt-14 pb-1">Winners</Text>
        <Text className="text-muted mb-6">Vergangene Ziehungen</Text>

        {draws.length === 0 ? (
          <View className="items-center justify-center py-20">
            <Ionicons name="trophy-outline" size={48} color="#1F2A3E" />
            <Text className="text-muted mt-4">Noch keine Ziehungen</Text>
            <Text className="text-muted text-xs mt-1">
              Die erste Ziehung läuft, sobald ein Pot fällig wird
            </Text>
          </View>
        ) : (
          draws.map((draw, idx) => {
            const style = POT_STYLES[draw.pot?.runtime ?? ''] ?? POT_STYLES.TAG;
            return (
              <View
                key={draw.id}
                className="bg-surface border border-surface-border rounded-2xl p-4 mb-3"
              >
                <View className="flex-row items-center mb-4">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${style.color}26` }}
                  >
                    <Ionicons name={style.icon} size={20} color={style.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-xs font-bold">{style.label}</Text>
                    <Text className="text-muted text-[11px]">Draw #{draws.length - idx}</Text>
                  </View>
                  <Text className="text-2xl font-bold text-gold">€{draw.payout.toFixed(2)}</Text>
                </View>

                <View className="bg-navy-soft rounded-xl p-3">
                  <View className="flex-row justify-between mb-2">
                    <View className="flex-row items-center">
                      <Ionicons name="person-outline" size={13} color="#8A93A6" />
                      <Text className="text-muted text-sm ml-1.5">Winner</Text>
                    </View>
                    <Text className="text-white font-bold">{draw.winner?.name ?? '—'}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <View className="flex-row items-center">
                      <Ionicons name="time-outline" size={13} color="#8A93A6" />
                      <Text className="text-muted text-sm ml-1.5">Drawn</Text>
                    </View>
                    <Text className="text-white">
                      {new Date(draw.drawing).toLocaleDateString('de-DE')}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </LinearGradient>
  );
}
