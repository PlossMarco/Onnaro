import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { User, NotificationPreference } from '../../src/types';

const PROFILE_TABS = [
  { key: 'profile', icon: 'person' },
  { key: 'password', icon: 'lock-closed' },
  { key: 'payments', icon: 'card' },
  { key: 'friends', icon: 'people' },
  { key: 'notifications', icon: 'notifications' },
] as const satisfies ReadonlyArray<{
  key: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}>;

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
  // GET /api/friends maps the join rows to the befriended users themselves
  const [friends, setFriends] = useState<User[]>([]);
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
      const data = await client.get<User[]>('/api/friends');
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
      const updated = await client.patch('/api/users/me', { name, email });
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
      <View className="flex-1 bg-navy items-center justify-center">
        <Text className="text-muted">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-navy p-4">
      <Text className="text-2xl font-bold text-white pt-10 mb-4">My Profile</Text>

      {/* Kennzahlen */}
      <View className="flex-row gap-3 mb-6">
        <View className="flex-1 bg-surface border border-surface-border p-4 rounded-2xl">
          <Text className="text-muted text-xs mb-2">Tickets</Text>
          <View className="flex-row items-center">
            <Ionicons name="ticket" size={20} color="#E0A33E" />
            <Text className="text-2xl font-bold text-gold ml-2">{user.tickets.toFixed(2)}</Text>
          </View>
        </View>
        <View className="flex-1 bg-surface border border-surface-border p-4 rounded-2xl">
          <Text className="text-muted text-xs mb-2">Login Streak</Text>
          <View className="flex-row items-center">
            <Ionicons name="trending-up" size={20} color="#2FBF71" />
            <Text className="text-2xl font-bold text-white ml-2">{user.consecutiveLoginDays}</Text>
          </View>
        </View>
      </View>

      {/* Unterreiter */}
      <View className="flex-row border-b border-surface-border mb-6">
        {PROFILE_TABS.map(({ key, icon }) => {
          const active = activeTab === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setActiveTab(key as any)}
              className={`flex-1 pb-3 items-center ${active ? 'border-b-2 border-gold' : ''}`}
            >
              <Ionicons name={icon} size={20} color={active ? '#E0A33E' : '#8A93A6'} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <View className="space-y-4 mb-6">
          <View>
            <Text className="text-sm font-medium text-muted mb-2">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="#94a3b8"
              className="bg-surface text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-muted mb-2">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="your@email.com"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              className="bg-surface text-white p-3 rounded text-base"
            />
          </View>

          <TouchableOpacity
            onPress={handleUpdateProfile}
            disabled={loading}
            className={`p-3 rounded-lg ${loading ? 'bg-navy-soft' : 'bg-gold'}`}
          >
            <Text className="text-navy font-bold text-center">{loading ? 'Updating...' : 'Update Profile'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <View className="space-y-4 mb-6">
          <View>
            <Text className="text-sm font-medium text-muted mb-2">Current Password</Text>
            <TextInput
              value={oldPassword}
              onChangeText={setOldPassword}
              placeholder="Current password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-surface text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-muted mb-2">New Password</Text>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-surface text-white p-3 rounded text-base"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-muted mb-2">Confirm Password</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              className="bg-surface text-white p-3 rounded text-base"
            />
          </View>

          <TouchableOpacity
            onPress={handleChangePassword}
            disabled={loading}
            className={`p-3 rounded-lg ${loading ? 'bg-navy-soft' : 'bg-gold'}`}
          >
            <Text className="text-navy font-bold text-center">{loading ? 'Updating...' : 'Change Password'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <View className="mb-6">
          <View className="bg-surface p-4 rounded-lg mb-4">
            <Text className="text-white font-bold mb-4">Add Friend</Text>
            <TextInput
              value={friendUserId}
              onChangeText={setFriendUserId}
              placeholder="Enter friend's user ID"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              className="bg-navy-soft text-white p-3 rounded mb-3"
            />
            <TouchableOpacity
              onPress={handleAddFriend}
              disabled={loading}
              className={`p-3 rounded-lg ${loading ? 'bg-surface-border' : 'bg-gold'}`}
            >
              <Text className="text-navy font-bold text-center">{loading ? 'Adding...' : '➕ Add Friend'}</Text>
            </TouchableOpacity>
          </View>

          {friendsLoading ? (
            <Text className="text-muted text-center">Loading...</Text>
          ) : friends.length === 0 ? (
            <Text className="text-muted text-center">No friends yet. Add your first! 👆</Text>
          ) : (
            friends.map((friend) => (
              <View key={friend.id} className="bg-surface p-3 rounded-lg mb-2 flex-row justify-between items-center">
                <View>
                  <Text className="text-white font-bold">{friend.name}</Text>
                  <Text className="text-xs text-muted">ID: {friend.id}</Text>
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
            <Text className="text-muted text-center">Loading...</Text>
          ) : (
            <>
              <View className="bg-surface p-4 rounded-lg mb-3">
                <Text className="text-white font-bold mb-3">🎰 Lottery</Text>
                <TouchableOpacity
                  onPress={() =>
                    handleUpdatePreferences({ lotteryDrawStarting: !preferences.lotteryDrawStarting })
                  }
                  className="flex-row items-center mb-2"
                >
                  <View
                    className={`w-6 h-6 rounded ${preferences.lotteryDrawStarting ? 'bg-gold' : 'bg-navy-soft'}`}
                  />
                  <Text className="text-muted ml-3">Draw starting (5 min before)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleUpdatePreferences({ lotteryWinner: !preferences.lotteryWinner })}
                  className="flex-row items-center"
                >
                  <View className={`w-6 h-6 rounded ${preferences.lotteryWinner ? 'bg-gold' : 'bg-navy-soft'}`} />
                  <Text className="text-muted ml-3">Winner announcement</Text>
                </TouchableOpacity>
              </View>

              <View className="bg-surface p-4 rounded-lg mb-3">
                <Text className="text-white font-bold mb-3">Account</Text>
                <TouchableOpacity
                  onPress={() =>
                    handleUpdatePreferences({ accountWithdrawalApproved: !preferences.accountWithdrawalApproved })
                  }
                  className="flex-row items-center mb-2"
                >
                  <View
                    className={`w-6 h-6 rounded ${preferences.accountWithdrawalApproved ? 'bg-gold' : 'bg-navy-soft'}`}
                  />
                  <Text className="text-muted ml-3">Withdrawal approved</Text>
                </TouchableOpacity>
              </View>

              <View className="bg-surface p-4 rounded-lg">
                <Text className="text-white font-bold mb-3">📢 Other</Text>
                <TouchableOpacity
                  onPress={() => handleUpdatePreferences({ promotions: !preferences.promotions })}
                  className="flex-row items-center"
                >
                  <View className={`w-6 h-6 rounded ${preferences.promotions ? 'bg-gold' : 'bg-navy-soft'}`} />
                  <Text className="text-muted ml-3">Promotions & offers</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <View className="mb-6">
          <Text className="text-white font-bold text-lg mb-4">Payment Methods</Text>

          {paymentsLoading ? (
            <Text className="text-muted text-center">Loading...</Text>
          ) : (
            <>
              {/* PayPal */}
              <View className="bg-surface p-4 rounded-lg mb-3">
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="text-white font-bold">PayPal</Text>
                    <Text className="text-xs text-muted">Fee: 2.5%</Text>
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
                    <TouchableOpacity onPress={handleConnectPayPal} className="bg-gold px-3 py-1 rounded">
                      <Text className="text-navy text-xs font-bold">Connect</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {paymentMethods.find((m) => m.type === 'PAYPAL') && (
                  <>
                    <Text className="text-green-400 text-xs font-bold mb-1">✅ Connected</Text>
                    <Text className="text-xs text-muted">
                      {paymentMethods.find((m) => m.type === 'PAYPAL')?.displayName}
                    </Text>
                  </>
                )}
              </View>

              {/* Stripe */}
              <View className="bg-surface p-4 rounded-lg mb-4">
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="text-white font-bold">Stripe</Text>
                    <Text className="text-xs text-muted">Fee: 1.5%</Text>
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
                    <TouchableOpacity onPress={handleConnectStripe} className="bg-gold px-3 py-1 rounded">
                      <Text className="text-navy text-xs font-bold">Connect</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {paymentMethods.find((m) => m.type === 'STRIPE') && (
                  <>
                    <Text className="text-green-400 text-xs font-bold mb-1">✅ Connected</Text>
                    <Text className="text-xs text-muted">
                      {paymentMethods.find((m) => m.type === 'STRIPE')?.displayName}
                    </Text>
                  </>
                )}
              </View>

              <View className="bg-surface p-3 rounded-lg">
                <Text className="text-muted text-xs">
                  💡 <Text className="font-bold">Auto-Approval:</Text> Withdrawals werden sofort genehmigt!
                </Text>
              </View>
            </>
          )}
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity
        onPress={handleLogout}
        className="border border-red-500/40 rounded-2xl py-4 mb-6 flex-row items-center justify-center"
      >
        <Ionicons name="log-out-outline" size={18} color="#EF4444" />
        <Text className="text-red-400 font-bold ml-2">Logout</Text>
      </TouchableOpacity>

      {/* Account Info */}
      <View className="bg-surface p-4 rounded-lg space-y-1">
        <Text className="text-sm text-muted">Joined: {new Date(user.createdAt).toLocaleDateString()}</Text>
        <Text className="text-sm text-muted">
          Last Login: {user.lastLoginDate ? new Date(user.lastLoginDate).toLocaleString() : 'Never'}
        </Text>
        <Text className="text-sm text-muted">Status: {user.active ? 'Aktiv' : 'Inaktiv'}</Text>
      </View>
    </ScrollView>
  );
}
