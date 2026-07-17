import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, FlatList } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { Pot, Participation } from '../../src/types';

export default function StakeScreen() {
  const { user, updateUser } = useAuthStore();
  const [pots, setPots] = useState<Pot[]>([]);
  const [stakes, setStakes] = useState<Participation[]>([]);
  const [selectedPot, setSelectedPot] = useState<Pot | null>(null);
  const [stakeAmount, setStakeAmount] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [potsData, stakesData] = await Promise.all([
        client.getPots(),
        client.getMyStakes(),
      ]);
      setPots(potsData);
      setStakes(stakesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceStake = async () => {
    if (!selectedPot || !user) return;

    const existingStake = stakes.find((s) => s.potId === selectedPot.id);
    if (existingStake) {
      Alert.alert('Error', 'You already have a stake on this pot');
      return;
    }

    if (user.tickets < stakeAmount) {
      Alert.alert('Error', 'Not enough tickets');
      return;
    }

    try {
      await client.placeStake(selectedPot.id, stakeAmount);
      updateUser({ ...user, tickets: user.tickets - stakeAmount });
      await loadData();
      setSelectedPot(null);
      setStakeAmount(1);
      Alert.alert('Success', 'Stake placed!');
    } catch (error) {
      Alert.alert('Error', 'Failed to place stake');
    }
  };

  const userStakesMap = new Map(stakes.map((s) => [s.potId, s.stake]));

  return (
    <ScrollView className="flex-1 bg-slate-900 p-4">
      <Text className="text-2xl font-bold text-white mb-4">📊 Place Stakes</Text>

      {/* Pot Selection */}
      <Text className="text-lg font-bold text-white mb-2">Available Pots</Text>
      <View className="space-y-2 mb-6">
        {pots.map((pot) => (
          <TouchableOpacity
            key={pot.id}
            onPress={() => setSelectedPot(pot)}
            className={`p-4 rounded-lg ${
              selectedPot?.id === pot.id ? 'bg-blue-600 border-2 border-blue-400' : 'bg-slate-700'
            }`}
          >
            <View className="flex-row justify-between">
              <View>
                <Text className="font-bold text-white">{pot.name}</Text>
                <Text className="text-sm text-slate-400">Prize: €{pot.prize.toFixed(2)}</Text>
                {userStakesMap.has(pot.id) && (
                  <Text className="text-xs text-yellow-400 mt-1">Your stake: {userStakesMap.get(pot.id)} 🎫</Text>
                )}
              </View>
              <View className="text-right">
                <Text className="text-xs text-slate-400">Payout</Text>
                <Text className="text-sm text-slate-300">{new Date(pot.payout).toLocaleDateString()}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stake Placement */}
      {selectedPot && (
        <View className="bg-slate-800 p-4 rounded-lg space-y-4">
          <Text className="text-lg font-bold text-white">{selectedPot.name}</Text>

          {/* Amount Selector */}
          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">Tickets to Stake</Text>
            <View className="flex-row gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <TouchableOpacity
                  key={num}
                  onPress={() => setStakeAmount(num)}
                  className={`flex-1 py-2 rounded font-bold ${
                    stakeAmount === num ? 'bg-green-600' : 'bg-slate-600'
                  }`}
                >
                  <Text className={stakeAmount === num ? 'text-white text-center' : 'text-slate-300 text-center'}>
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Summary */}
          <View className="bg-slate-700 p-3 rounded space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-slate-400">Your tickets</Text>
              <Text className="text-white font-bold">{user?.tickets.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-slate-400">Cost</Text>
              <Text className="text-white font-bold">-{stakeAmount}</Text>
            </View>
            <View className="border-t border-slate-600 pt-2 flex-row justify-between">
              <Text className="text-slate-300">After stake</Text>
              <Text className={(user?.tickets ?? 0) - stakeAmount < 0 ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>
                {((user?.tickets ?? 0) - stakeAmount).toFixed(2)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handlePlaceStake}
            disabled={(user?.tickets ?? 0) < stakeAmount}
            className={`p-4 rounded-lg ${
              (user?.tickets ?? 0) < stakeAmount ? 'bg-slate-600' : 'bg-green-600'
            }`}
          >
            <Text className="text-white font-bold text-center text-lg">Place Stake</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Active Stakes */}
      {stakes.length > 0 && (
        <View className="mt-8">
          <Text className="text-lg font-bold text-white mb-3">Your Active Stakes</Text>
          {stakes.map((stake) => (
            <View key={`${stake.userId}-${stake.potId}`} className="bg-slate-700 p-4 rounded-lg mb-2">
              <View className="flex-row justify-between">
                <View>
                  <Text className="font-bold text-white">{stake.pot?.name}</Text>
                  <Text className="text-sm text-slate-400">Stake: {stake.stake} 🎫</Text>
                </View>
                <View className="text-right">
                  <Text className="text-xs text-slate-500">Prize Pool</Text>
                  <Text className="text-lg font-bold text-green-400">€{stake.pot?.prize.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
