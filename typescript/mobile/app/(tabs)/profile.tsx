import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { useRouter } from 'expo-router';
import { Friend, NotificationPreference } from '../../src/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'payments' | 'friends' | 'notifications'>('profile');
  const [email, setEmail] = useState(user?.email || '');
  const [name, setName] = useState(user?.name || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Friends
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendUserId, setFriendUserId] = useState('');
  const [friendsLoading, setFriendsLoading] = useState(false);

  // Notifications
  const [preferences, setPreferences] = useState<NotificationPreference | null>(null);
  const [prefsLoading, setPrefsLoading] = useState(false);

  // Payments
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'friends') {
      loadFriends();
    } else if (activeTab === 'notifications') {
      loadPreferences();
    } else if (activeTab === 'payments') {
      loadPaymentMethods();
    }
  }, [activeTab]);

  const loadPaymentMethods = async () => {
    try {
      setPaymentsLoading(true);
      const data = await client.getPaymentMethods();
      setPaymentMethods(data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load payment methods');
    } finally {
      setPaymentsLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      setFriendsLoading(true);
      const data = await client.get('/api/friends');
      setFriends(data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load friends');
    } finally {
      setFriendsLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      setPrefsLoading(true);
      const data = await client.get('/api/notifications/preferences');
      setPreferences(data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load notification preferences');
    } finally {
      setPrefsLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      const updated = await client.patch('/api/users/profile', { name, email });
      updateUser(updated);
      Alert.alert('Success', 'Profile updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await client.post('/api/users/change-password', { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Success', 'Password changed!');
    } catch (error) {
      Alert.alert('Error', 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async () => {
    if (!friendUserId) {
      Alert.alert('Error', 'Please enter a user ID');
      return;
    }

    try {
      setLoading(true);
      await client.post(`/api/friends/${friendUserId}/follow`);
      Alert.alert('Success', 'Friend added!');
      setFriendUserId('');
      loadFriends();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to add friend');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFriend = async (friendId: number) => {
    Alert.alert('Remove Friend', 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Remove',
        onPress: async () => {
          try {
            setLoading(true);
            await client.delete(`/api/friends/${friendId}/unfollow`);
            loadFriends();
          } catch (err) {
            Alert.alert('Error', 'Failed to remove friend');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleUpdatePreferences = async (updatedPrefs: Partial<NotificationPreference>) => {
    try {
      setPrefsLoading(true);
      const updated = await client.patch('/api/notifications/preferences', updatedPrefs);
      setPreferences(updated);
    } catch (err) {
      Alert.alert('Error', 'Failed to update preferences');
    } finally {
      setPrefsLoading(false);
    }
  };

  const handleConnectPayPal = async () => {
    try {
      const { authUrl } = await client.getPayPalAuthUrl();
      // On mobile, we'd open this in a browser
      Alert.alert('Open Browser', 'PayPal connection will open in your browser', [
        {
          text: 'Open',
          onPress: async () => {
            // Note: requires react-native-url-handler or similar
            // For now, we'll just show the URL
            Alert.alert('PayPal Auth URL', authUrl);
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Error', 'Failed to connect PayPal');
    }
  };

  const handleConnectStripe = async () => {
    try {
      const { authUrl } = await client.getStripeAuthUrl();
      Alert.alert('Open Browser', 'Stripe connection will open in your browser', [
        {
          text: 'Open',
          onPress: async () => {
            Alert.alert('Stripe Auth URL', authUrl);
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Error', 'Failed to connect Stripe');
    }
  };

  const handleDisconnect = async (methodId: number) => {
    Alert.alert('Disconnect', 'Remove this payment method?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Disconnect',
        onPress: async () => {
          try {
            setLoading(true);
            await client.disconnectPaymentMethod(methodId);
            loadPaymentMethods();
          } catch (err: any) {
            Alert.alert('Error', 'Failed to disconnect');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    logout();
    router.replace('/auth');
  };

  if (!user) {
    return (
      <View className="flex-1 bg-slate-900 items-center justify-center">
        <Text className="text-slate-400">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-900 p-4">
      <Text className="text-2xl font-bold text-white mb-4">👤 My Profile</Text>

      {/* Stats */}
      <View className="flex-row gap-2 mb-6">
        <View className="flex-1 bg-green-900 p-3 rounded-lg">
          <Text className="text-white text-xs">Tickets</Text>
          <Text className="text-2xl font-bold text-green-400 mt-1">💰 {user.tickets.toFixed(2)}</Text>
        </View>
        <View className="flex-1 bg-blue-900 p-3 rounded-lg">
          <Text className="text-white text-xs">Streak</Text>
          <Text className="text-2xl font-bold text-blue-400 mt-1">🔥 {user.consecutiveLoginDays}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View className="flex-row border-b border-slate-700 mb-6">
        {['profile', 'password', 'payments', 'friends', 'notifications'].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab as any)}
            className={`flex-1 pb-3 ${activeTab === tab ? 'border-b-2 border-blue-500' : ''}`}
          >
            <Text className={`text-center text-sm ${activeTab === tab ? 'text-white font-bold' : 'text-slate-400'}`}>
              {tab === 'profile' && '👤'}
              {tab === 'password' && '🔐'}
              {tab === 'payments' && '💳'}
              {tab === 'friends' && '👥'}
              {tab === 'notifications' && '🔔'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <View className="space-y-4 mb-6">
          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="#94a3b8"
              className="bg-slate-700 text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="your@email.com"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              className="bg-slate-700 text-white p-3 rounded text-base"
            />
          </View>

          <TouchableOpacity
            onPress={handleUpdateProfile}
            disabled={loading}
            className={`p-3 rounded-lg ${loading ? 'bg-slate-600' : 'bg-blue-600'}`}
          >
            <Text className="text-white font-bold text-center">{loading ? 'Updating...' : 'Update Profile'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <View className="space-y-4 mb-6">
          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">Current Password</Text>
            <TextInput
              value={oldPassword}
              onChangeText={setOldPassword}
              placeholder="Current password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-slate-700 text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">New Password</Text>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-slate-700 text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-300 mb-2">Confirm Password</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-slate-700 text-white p-3 rounded text-base"
            />
          </View>

          <TouchableOpacity
            onPress={handleChangePassword}
            disabled={loading}
            className={`p-3 rounded-lg ${loading ? 'bg-slate-600' : 'bg-blue-600'}`}
          >
            <Text className="text-white font-bold text-center">{loading ? 'Updating...' : 'Change Password'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <View className="mb-6">
          <View className="bg-slate-700 p-4 rounded-lg mb-4">
            <Text className="text-white font-bold mb-4">Add Friend</Text>
            <TextInput
              value={friendUserId}
              onChangeText={setFriendUserId}
              placeholder="Enter friend's user ID"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              className="bg-slate-600 text-white p-3 rounded mb-3"
            />
            <TouchableOpacity
              onPress={handleAddFriend}
              disabled={loading}
              className={`p-3 rounded-lg ${loading ? 'bg-slate-500' : 'bg-blue-600'}`}
            >
              <Text className="text-white font-bold text-center">{loading ? 'Adding...' : '➕ Add Friend'}</Text>
            </TouchableOpacity>
          </View>

          {friendsLoading ? (
            <Text className="text-slate-400 text-center">Loading...</Text>
          ) : friends.length === 0 ? (
            <Text className="text-slate-400 text-center">No friends yet. Add your first! 👆</Text>
          ) : (
            friends.map((friend) => (
              <View key={friend.id} className="bg-slate-700 p-3 rounded-lg mb-2 flex-row justify-between items-center">
                <View>
                  <Text className="text-white font-bold">{friend.friend?.name || 'Unknown'}</Text>
                  <Text className="text-xs text-slate-400">ID: {friend.friendId}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemoveFriend(friend.id)}
                  className="bg-red-600 p-2 rounded"
                >
                  <Text className="text-white text-sm">❌</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && preferences && (
        <View className="mb-6">
          {prefsLoading ? (
            <Text className="text-slate-400 text-center">Loading...</Text>
          ) : (
            <>
              <View className="bg-slate-700 p-4 rounded-lg mb-3">
                <Text className="text-white font-bold mb-3">🎰 Lottery</Text>
                <TouchableOpacity
                  onPress={() =>
                    handleUpdatePreferences({ lotteryDrawStarting: !preferences.lotteryDrawStarting })
                  }
                  className="flex-row items-center mb-2"
                >
                  <View
                    className={`w-6 h-6 rounded ${preferences.lotteryDrawStarting ? 'bg-blue-600' : 'bg-slate-600'}`}
                  />
                  <Text className="text-slate-300 ml-3">Draw starting (5 min before)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleUpdatePreferences({ lotteryWinner: !preferences.lotteryWinner })}
                  className="flex-row items-center"
                >
                  <View className={`w-6 h-6 rounded ${preferences.lotteryWinner ? 'bg-blue-600' : 'bg-slate-600'}`} />
                  <Text className="text-slate-300 ml-3">Winner announcement</Text>
                </TouchableOpacity>
              </View>

              <View className="bg-slate-700 p-4 rounded-lg mb-3">
                <Text className="text-white font-bold mb-3">💳 Account</Text>
                <TouchableOpacity
                  onPress={() =>
                    handleUpdatePreferences({ accountWithdrawalApproved: !preferences.accountWithdrawalApproved })
                  }
                  className="flex-row items-center mb-2"
                >
                  <View
                    className={`w-6 h-6 rounded ${preferences.accountWithdrawalApproved ? 'bg-blue-600' : 'bg-slate-600'}`}
                  />
                  <Text className="text-slate-300 ml-3">Withdrawal approved</Text>
                </TouchableOpacity>
              </View>

              <View className="bg-slate-700 p-4 rounded-lg">
                <Text className="text-white font-bold mb-3">📢 Other</Text>
                <TouchableOpacity
                  onPress={() => handleUpdatePreferences({ promotions: !preferences.promotions })}
                  className="flex-row items-center"
                >
                  <View className={`w-6 h-6 rounded ${preferences.promotions ? 'bg-blue-600' : 'bg-slate-600'}`} />
                  <Text className="text-slate-300 ml-3">Promotions & offers</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <View className="mb-6">
          <Text className="text-white font-bold text-lg mb-4">💳 Payment Methods</Text>

          {paymentsLoading ? (
            <Text className="text-slate-400 text-center">Loading...</Text>
          ) : (
            <>
              {/* PayPal */}
              <View className="bg-slate-700 p-4 rounded-lg mb-3">
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="text-white font-bold">PayPal</Text>
                    <Text className="text-xs text-slate-400">Fee: 2.5%</Text>
                  </View>
                  {paymentMethods.some((m) => m.type === 'PAYPAL') ? (
                    <TouchableOpacity
                      onPress={() => {
                        const pm = paymentMethods.find((m) => m.type === 'PAYPAL');
                        if (pm) handleDisconnect(pm.id);
                      }}
                      className="bg-red-600 px-3 py-1 rounded"
                    >
                      <Text className="text-white text-xs font-bold">Remove</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity onPress={handleConnectPayPal} className="bg-blue-600 px-3 py-1 rounded">
                      <Text className="text-white text-xs font-bold">Connect</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {paymentMethods.find((m) => m.type === 'PAYPAL') && (
                  <>
                    <Text className="text-green-400 text-xs font-bold mb-1">✅ Connected</Text>
                    <Text className="text-xs text-slate-400">
                      {paymentMethods.find((m) => m.type === 'PAYPAL')?.displayName}
                    </Text>
                  </>
                )}
              </View>

              {/* Stripe */}
              <View className="bg-slate-700 p-4 rounded-lg mb-4">
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="text-white font-bold">Stripe</Text>
                    <Text className="text-xs text-slate-400">Fee: 1.5%</Text>
                  </View>
                  {paymentMethods.some((m) => m.type === 'STRIPE') ? (
                    <TouchableOpacity
                      onPress={() => {
                        const pm = paymentMethods.find((m) => m.type === 'STRIPE');
                        if (pm) handleDisconnect(pm.id);
                      }}
                      className="bg-red-600 px-3 py-1 rounded"
                    >
                      <Text className="text-white text-xs font-bold">Remove</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity onPress={handleConnectStripe} className="bg-blue-600 px-3 py-1 rounded">
                      <Text className="text-white text-xs font-bold">Connect</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {paymentMethods.find((m) => m.type === 'STRIPE') && (
                  <>
                    <Text className="text-green-400 text-xs font-bold mb-1">✅ Connected</Text>
                    <Text className="text-xs text-slate-400">
                      {paymentMethods.find((m) => m.type === 'STRIPE')?.displayName}
                    </Text>
                  </>
                )}
              </View>

              <View className="bg-blue-900 p-3 rounded-lg">
                <Text className="text-blue-100 text-xs">
                  💡 <Text className="font-bold">Auto-Approval:</Text> Withdrawals werden sofort genehmigt!
                </Text>
              </View>
            </>
          )}
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity onPress={handleLogout} className="bg-red-600 p-3 rounded-lg mb-6">
        <Text className="text-white font-bold text-center">🚪 Logout</Text>
      </TouchableOpacity>

      {/* Account Info */}
      <View className="bg-slate-700 p-4 rounded-lg space-y-1">
        <Text className="text-sm text-slate-400">Joined: {new Date(user.createdAt).toLocaleDateString()}</Text>
        <Text className="text-sm text-slate-400">
          Last Login: {user.lastLoginDate ? new Date(user.lastLoginDate).toLocaleString() : 'Never'}
        </Text>
        <Text className="text-sm text-slate-400">Status: {user.active ? '✅ Active' : '❌ Inactive'}</Text>
      </View>
    </ScrollView>
  );
}
