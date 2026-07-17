import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [email, setEmail] = useState(user?.email || '');
  const [name, setName] = useState(user?.name || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      const updated = await client.updateProfile({ name, email });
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
      await client.changePassword(oldPassword, newPassword);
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
        <TouchableOpacity
          onPress={() => setActiveTab('profile')}
          className={`flex-1 pb-3 ${activeTab === 'profile' ? 'border-b-2 border-blue-500' : ''}`}
        >
          <Text className={activeTab === 'profile' ? 'text-white font-bold text-center' : 'text-slate-400 text-center'}>
            Profile
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('password')}
          className={`flex-1 pb-3 ${activeTab === 'password' ? 'border-b-2 border-blue-500' : ''}`}
        >
          <Text className={activeTab === 'password' ? 'text-white font-bold text-center' : 'text-slate-400 text-center'}>
            Password
          </Text>
        </TouchableOpacity>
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
