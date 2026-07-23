import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { Pot } from '../../src/types';
import PotCard from '../../src/components/PotCard';

const POT_ORDER = ['TAG', 'WOCHE', 'MONAT', 'JAHR'];

export default function HomeScreen() {
  const { user, updateUser } = useAuthStore();
  const [pots, setPots] = useState<Pot[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const potsData = await client.getPots();
      setPots(
        [...potsData].sort(
          (a, b) => POT_ORDER.indexOf(a.runtime) - POT_ORDER.indexOf(b.runtime),
        ),
      );
    } catch (error) {
      console.error('Failed to load pots:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleWatchAd = async () => {
    try {
      const updated = await client.addTicket();
      updateUser(updated);
    } catch (error) {
      console.error('Failed to add ticket:', error);
    }
  };

  return (
    <LinearGradient colors={['#0A1020', '#0D1526']} style={{ flex: 1 }}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E0A33E" />
        }
      >
        {/* Begrüßung */}
        <View className="flex-row justify-between items-center px-5 pt-14 pb-2">
          <Text className="text-muted text-sm">
            Welcome, <Text className="text-white font-semibold">{user?.name}</Text>
          </Text>
        </View>

        {/* Hero */}
        <View className="items-center pt-4 pb-8 px-5">
          <LinearGradient
            colors={['#F5D07A', '#C9962F']}
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 36 }}>🪙</Text>
          </LinearGradient>

          <Text
            className="text-5xl font-bold text-gold-light"
            style={{ letterSpacing: 8 }}
          >
            ALEA
          </Text>

          <View className="flex-row items-center my-3">
            <View className="h-px w-16 bg-gold-dark opacity-50" />
            <Ionicons name="star" size={12} color="#E0A33E" style={{ marginHorizontal: 10 }} />
            <View className="h-px w-16 bg-gold-dark opacity-50" />
          </View>

          <Text className="text-xl text-white">
            Watch. Collect. <Text className="text-gold font-bold">Win.</Text>
          </Text>
          <Text className="text-muted text-center mt-2 leading-5">
            Watch ads, collect tickets{'\n'}and win <Text className="text-gold">real cash prizes!</Text>
          </Text>
        </View>

        {/* Pot-Raster 2×2 */}
        <View className="px-5">
          <View className="flex-row gap-3 mb-3">
            {pots.slice(0, 2).map((pot) => (
              <PotCard key={pot.id} pot={pot} />
            ))}
          </View>
          <View className="flex-row gap-3">
            {pots.slice(2, 4).map((pot) => (
              <PotCard key={pot.id} pot={pot} />
            ))}
          </View>
        </View>

        {/* Haupt-Aktion */}
        <View className="items-center py-8">
          <TouchableOpacity onPress={handleWatchAd} activeOpacity={0.85}>
            <LinearGradient
              colors={['#F5D07A', '#C9962F']}
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#E0A33E',
                shadowOpacity: 0.6,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 0 },
                elevation: 12,
              }}
            >
              <Ionicons name="play" size={40} color="#0A1020" style={{ marginLeft: 4 }} />
            </LinearGradient>
          </TouchableOpacity>
          <Text className="text-gold mt-3 text-base">Watch Ad &amp; Earn Tickets</Text>
        </View>

        {/* Statistikleiste */}
        <View className="mx-5 bg-surface border border-surface-border rounded-2xl flex-row py-4">
          <StatItem
            icon="ticket-outline"
            color="#E0A33E"
            value={user?.tickets?.toFixed(0) ?? '0'}
            label="My Tickets"
          />
          <StatItem
            icon="trending-up"
            color="#2FBF71"
            value={String(user?.consecutiveLoginDays ?? 0)}
            label="Login Streak"
          />
          <StatItem
            icon="gift-outline"
            color="#8B5CF6"
            value={user?.ticketsEarnedToday?.toFixed(0) ?? '0'}
            label="Earned Today"
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function StatItem({
  icon,
  color,
  value,
  label,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  value: string;
  label: string;
}) {
  return (
    <View className="flex-1 flex-row items-center justify-center">
      <Ionicons name={icon} size={20} color={color} />
      <View className="ml-2">
        <Text className="text-white text-lg font-bold">{value}</Text>
        <Text className="text-muted text-[11px]">{label}</Text>
      </View>
    </View>
  );
}
