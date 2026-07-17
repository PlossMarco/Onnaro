import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { client } from '../api/client';

interface Withdrawal {
  id: number;
  userId: number;
  amount: number;
  netAmount: number;
  feeAmount: number;
  status: string;
  paymentType: string;
  paymentMethod: {
    displayName: string;
  };
  user: {
    name: string;
    email: string;
  };
  requestedAt: string;
}

export default function AdminPaymentsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<string>('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWithdrawals();
  }, [filter]);

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      // TODO: Implement endpoint to get all withdrawals filtered by status
      // const data = await client.get(`/api/admin/withdrawals?status=${filter}`);
      // setWithdrawals(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (withdrawalId: number) => {
    Alert.alert(
      'Confirm',
      'Approve this withdrawal?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              // TODO: Implement approve endpoint
              // await client.post(`/api/admin/withdrawals/${withdrawalId}/approve`);
              Alert.alert('Success', 'Withdrawal approved!');
              await loadWithdrawals();
            } catch (error) {
              Alert.alert('Error', 'Failed to approve withdrawal');
            }
          },
        },
      ],
    );
  };

  const handleReject = async (withdrawalId: number) => {
    Alert.alert(
      'Confirm',
      'Reject this withdrawal?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Reject',
          onPress: async () => {
            try {
              // TODO: Implement reject endpoint
              // await client.post(`/api/admin/withdrawals/${withdrawalId}/reject`);
              Alert.alert('Success', 'Withdrawal rejected!');
              await loadWithdrawals();
            } catch (error) {
              Alert.alert('Error', 'Failed to reject withdrawal');
            }
          },
        },
      ],
    );
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-600',
      APPROVED: 'bg-blue-600',
      PROCESSING: 'bg-purple-600',
      COMPLETED: 'bg-green-600',
      FAILED: 'bg-red-600',
      CANCELLED: 'bg-slate-600',
    };
    return colors[status] || 'bg-slate-600';
  };

  return (
    <ScrollView className="flex-1 bg-slate-900 p-4">
      <Text className="text-2xl font-bold text-white mb-4">💳 Withdrawal Approvals</Text>

      {/* Filter Tabs */}
      <View className="flex-row gap-2 mb-4">
        {['PENDING', 'APPROVED', 'COMPLETED', 'FAILED'].map((status) => (
          <TouchableOpacity
            key={status}
            onPress={() => setFilter(status)}
            className={`px-3 py-2 rounded ${filter === status ? 'bg-blue-600' : 'bg-slate-700'}`}
          >
            <Text className="text-white text-sm font-bold">{status}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Withdrawals List */}
      <View className="space-y-3">
        {loading ? (
          <Text className="text-slate-400 text-center">Loading...</Text>
        ) : withdrawals.length === 0 ? (
          <Text className="text-slate-400 text-center">No withdrawals</Text>
        ) : (
          withdrawals.map((withdrawal) => (
            <View key={withdrawal.id} className="bg-slate-800 p-4 rounded-lg">
              <View className="flex-row justify-between items-start mb-3">
                <View>
                  <Text className="text-white font-bold">{withdrawal.user.name}</Text>
                  <Text className="text-sm text-slate-400">{withdrawal.user.email}</Text>
                </View>
                <View className={`px-3 py-1 rounded ${getStatusColor(withdrawal.status)}`}>
                  <Text className="text-white text-xs font-bold">{withdrawal.status}</Text>
                </View>
              </View>

              <View className="bg-slate-700 p-3 rounded space-y-2 mb-4">
                <View className="flex-row justify-between">
                  <Text className="text-slate-400">Amount</Text>
                  <Text className="text-white font-bold">€{withdrawal.amount.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-slate-400">Fee ({withdrawal.feeAmount}%)</Text>
                  <Text className="text-red-400">-€{withdrawal.feeAmount.toFixed(2)}</Text>
                </View>
                <View className="border-t border-slate-600 pt-2 flex-row justify-between">
                  <Text className="text-slate-300 font-bold">Net</Text>
                  <Text className="text-green-400 font-bold">€{withdrawal.netAmount.toFixed(2)}</Text>
                </View>
              </View>

              <View className="mb-3">
                <Text className="text-sm text-slate-400 mb-1">Payment Method</Text>
                <Text className="text-white">
                  {withdrawal.paymentType}: {withdrawal.paymentMethod.displayName}
                </Text>
              </View>

              <Text className="text-xs text-slate-500 mb-3">
                Requested: {new Date(withdrawal.requestedAt).toLocaleString()}
              </Text>

              {withdrawal.status === 'PENDING' && (
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => handleApprove(withdrawal.id)}
                    className="flex-1 bg-green-600 p-2 rounded"
                  >
                    <Text className="text-white font-bold text-center">✅ Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleReject(withdrawal.id)}
                    className="flex-1 bg-red-600 p-2 rounded"
                  >
                    <Text className="text-white font-bold text-center">❌ Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
