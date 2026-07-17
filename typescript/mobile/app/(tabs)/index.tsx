import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { Pot } from '../../src/types';
import PotCard from '../../src/components/PotCard';

export default function HomeScreen() {
  const { user, updateUser } = useAuthStore();
  const [pots, setPots] = useState<Pot[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const potsData = await client.getPots();
      setPots(potsData);
    } catch (error) {
      console.error('Failed to load pots:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleAddTicket = async () => {
    try {
      const updated = await client.addTicket();
      updateUser(updated);
    } catch (error) {
      console.error('Failed to add ticket:', error);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-900"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View className="bg-gradient-to-b from-slate-800 to-slate-900 p-4 pt-12">
        <Text className="text-3xl font-bold text-white">🎰 AppGlückspot</Text>
        <View className="flex-row justify-between items-center mt-4">
          <View>
            <Text className="text-slate-400 text-sm">Welcome</Text>
            <Text className="text-xl font-bold text-white">{user?.name}</Text>
          </View>
          <View className="bg-slate-700 px-4 py-2 rounded-lg">
            <Text className="text-slate-400 text-xs">Tickets</Text>
            <Text className="text-2xl font-bold text-green-400">{user?.tickets.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Stats */}
      <View className="flex-row gap-3 p-4">
        <View className="flex-1 bg-blue-900 p-3 rounded-lg">
          <Text className="text-white text-xs">Streak</Text>
          <Text className="text-2xl font-bold text-white mt-1">🔥 {user?.consecutiveLoginDays}</Text>
        </View>
        <View className="flex-1 bg-purple-900 p-3 rounded-lg">
          <Text className="text-white text-xs">Video</Text>
          <Text className="text-2xl font-bold text-white mt-1">📹 {user?.videoStreakCount}</Text>
        </View>
      </View>

      {/* Watch Ad Button */}
      <TouchableOpacity
        onPress={handleAddTicket}
        className="mx-4 mb-4 bg-gradient-to-r from-green-600 to-green-700 p-4 rounded-lg"
      >
        <Text className="text-white font-bold text-center text-lg">📺 Watch Ad & Earn Tickets</Text>
      </TouchableOpacity>

      {/* Pots Grid */}
      <View className="p-4 space-y-3">
        <Text className="text-lg font-bold text-white mb-2">Available Pots</Text>
        {pots.map((pot) => (
          <PotCard key={pot.id} pot={pot} />
        ))}
      </View>
    </ScrollView>
  );
}
