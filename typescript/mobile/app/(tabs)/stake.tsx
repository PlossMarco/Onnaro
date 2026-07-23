import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { Pot, Participation } from '../../src/types';
import { formatTicketsAsEur } from '../../src/economy';

const POT_COLORS: Record<string, string> = {
  TAG: '#2FBF71',
  WOCHE: '#3B82F6',
  MONAT: '#8B5CF6',
  JAHR: '#E0A33E',
};

const POT_LABELS: Record<string, string> = {
  TAG: 'DAILY POT',
  WOCHE: 'WEEKLY POT',
  MONAT: 'MONTHLY POT',
  JAHR: 'YEARLY POT',
};

export default function StakeScreen() {
  const { user, updateUser } = useAuthStore();
  const [pots, setPots] = useState<Pot[]>([]);
  const [stakes, setStakes] = useState<Participation[]>([]);
  const [selectedPot, setSelectedPot] = useState<Pot | null>(null);
  const [stakeAmount, setStakeAmount] = useState(1);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [potsData, stakesData] = await Promise.all([
        client.getPots(),
        client.getMyStakes(),
      ]);
      setPots(potsData);
      setStakes(stakesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handlePlaceStake = async () => {
    if (!selectedPot || !user) return;

    if (user.tickets < stakeAmount) {
      Alert.alert('Hinweis', 'Nicht genug Tickets');
      return;
    }

    try {
      await client.placeStake(selectedPot.id, stakeAmount);
      updateUser({ ...user, tickets: user.tickets - stakeAmount });
      await loadData();
      setSelectedPot(null);
      setStakeAmount(1);
      Alert.alert('Erfolg', 'Einsatz platziert!');
    } catch (error) {
      Alert.alert('Fehler', 'Einsatz konnte nicht platziert werden');
    }
  };

  const userStakesMap = new Map(stakes.map((s) => [s.potId, s.stake]));
  const availableTickets = Math.floor(user?.tickets ?? 0);
  const remaining = (user?.tickets ?? 0) - stakeAmount;
  const canStake = (user?.tickets ?? 0) >= stakeAmount;

  // Schnellwahl: gaengige Betraege bis zum Bestand, plus der Bestand selbst
  const quickAmounts = Array.from(
    new Set([1, 5, 10, 25, availableTickets].filter((n) => n >= 1 && n <= availableTickets)),
  ).sort((a, b) => a - b);

  return (
    <LinearGradient colors={['#0A1020', '#0D1526']} style={{ flex: 1 }}>
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-white pt-14 pb-1">My Tickets</Text>
        <Text className="text-muted mb-6">Setze Tickets auf einen Pot</Text>

        {/* Pot-Auswahl */}
        <Text className="text-white font-bold mb-3">Available Pots</Text>
        {pots.map((pot) => {
          const color = POT_COLORS[pot.runtime] ?? '#8A93A6';
          const active = selectedPot?.id === pot.id;
          return (
            <TouchableOpacity
              key={pot.id}
              onPress={() => setSelectedPot(pot)}
              activeOpacity={0.8}
              className="bg-surface rounded-2xl p-4 mb-3"
              style={{ borderWidth: active ? 2 : 1, borderColor: active ? '#E0A33E' : '#1F2A3E' }}
            >
              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-9 h-9 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${color}26` }}
                  >
                    <Ionicons name="calendar" size={18} color={color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-xs font-bold">
                      {POT_LABELS[pot.runtime] ?? pot.name}
                    </Text>
                    <Text className="text-lg font-bold" style={{ color }}>
                      {formatTicketsAsEur(pot.prize)}
                    </Text>
                  </View>
                </View>
                {userStakesMap.has(pot.id) && (
                  <View className="flex-row items-center">
                    <Ionicons name="ticket" size={14} color="#E0A33E" />
                    <Text className="text-gold text-xs ml-1">{userStakesMap.get(pot.id)}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Einsatz festlegen */}
        {selectedPot && (
          <View className="bg-surface border border-surface-border rounded-2xl p-4 mt-4">
            <Text className="text-white font-bold mb-4">
              {POT_LABELS[selectedPot.runtime] ?? selectedPot.name}
            </Text>

            <Text className="text-muted text-xs mb-2">Tickets to Stake</Text>

            {/* Freie Eingabe — es gibt keine Obergrenze ausser dem eigenen
                Bestand. Die Schnellwahl deckt die haeufigen Faelle ab. */}
            <View className="flex-row items-center gap-2 mb-3">
              <TouchableOpacity
                onPress={() => setStakeAmount((n) => Math.max(1, n - 1))}
                className="w-12 h-12 rounded-xl items-center justify-center bg-navy-soft border border-surface-border"
              >
                <Ionicons name="remove" size={20} color="#8A93A6" />
              </TouchableOpacity>

              <TextInput
                value={String(stakeAmount)}
                onChangeText={(text) => {
                  const parsed = parseInt(text.replace(/[^0-9]/g, ''), 10);
                  setStakeAmount(Number.isNaN(parsed) ? 1 : Math.max(1, parsed));
                }}
                keyboardType="number-pad"
                selectTextOnFocus
                className="flex-1 h-12 rounded-xl bg-navy-soft border border-surface-border text-white text-center text-lg font-bold"
              />

              <TouchableOpacity
                onPress={() => setStakeAmount((n) => n + 1)}
                className="w-12 h-12 rounded-xl items-center justify-center bg-navy-soft border border-surface-border"
              >
                <Ionicons name="add" size={20} color="#8A93A6" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2 mb-4">
              {quickAmounts.map((num) => {
                const active = stakeAmount === num;
                return (
                  <TouchableOpacity
                    key={num}
                    onPress={() => setStakeAmount(num)}
                    className="flex-1 py-2.5 rounded-xl items-center"
                    style={{
                      backgroundColor: active ? '#E0A33E' : '#0D1526',
                      borderWidth: 1,
                      borderColor: active ? '#E0A33E' : '#1F2A3E',
                    }}
                  >
                    <Text
                      className="font-bold text-xs"
                      style={{ color: active ? '#0A1020' : '#8A93A6' }}
                    >
                      {num === availableTickets ? 'Alle' : num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="bg-navy-soft rounded-xl p-3 mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-muted text-sm">Your tickets</Text>
                <Text className="text-white font-bold">{user?.tickets.toFixed(2)}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-muted text-sm">Cost</Text>
                <Text className="text-white font-bold">−{stakeAmount}</Text>
              </View>
              <View className="border-t border-surface-border pt-2 flex-row justify-between">
                <Text className="text-muted text-sm">After stake</Text>
                <Text className="font-bold" style={{ color: remaining < 0 ? '#EF4444' : '#2FBF71' }}>
                  {remaining.toFixed(2)}
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={handlePlaceStake} disabled={!canStake} activeOpacity={0.85}>
              {canStake ? (
                <LinearGradient
                  colors={['#F5D07A', '#C9962F']}
                  style={{ borderRadius: 14, paddingVertical: 15, alignItems: 'center' }}
                >
                  <Text style={{ color: '#0A1020', fontWeight: 'bold', fontSize: 16 }}>
                    Place Stake
                  </Text>
                </LinearGradient>
              ) : (
                <View className="bg-surface-border rounded-xl py-4 items-center">
                  <Text className="text-muted font-bold">Nicht genug Tickets</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Laufende Einsätze */}
        {stakes.length > 0 && (
          <View className="mt-8">
            <Text className="text-white font-bold mb-3">Your Active Stakes</Text>
            {stakes.map((stake) => {
              const color = POT_COLORS[stake.pot?.runtime ?? ''] ?? '#8A93A6';
              return (
                <View
                  key={`${stake.userId}-${stake.potId}`}
                  className="bg-surface border border-surface-border rounded-2xl p-4 mb-3 flex-row justify-between items-center"
                >
                  <View>
                    <Text className="text-white font-bold">{stake.pot?.name}</Text>
                    <View className="flex-row items-center mt-1">
                      <Ionicons name="ticket-outline" size={13} color="#8A93A6" />
                      <Text className="text-muted text-xs ml-1">Stake: {stake.stake}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-muted text-[11px]">Prize Pool</Text>
                    <Text className="text-lg font-bold" style={{ color }}>
                      {formatTicketsAsEur(stake.pot?.prize ?? 0)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}
