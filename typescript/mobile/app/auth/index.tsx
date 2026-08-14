import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { client } from '../../src/api/client';

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();

  const handleLogin = async () => {
    try {
      setLoading(true);
      const result = await client.login(email, password);
      setAuth(result.user, result.accessToken);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setLoading(true);
      const result = await client.register(name, email, password);
      setAuth(result.user, result.accessToken);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-navy p-4">
      <View className="mt-20 mb-8 items-center">
        <View className="w-16 h-16 rounded-full bg-gold items-center justify-center mb-4">
          <Text className="text-3xl">🪙</Text>
        </View>
        <Text className="text-4xl font-bold text-gold-light" style={{ letterSpacing: 6 }}>
          ONNARO
        </Text>
        <Text className="text-muted text-center mt-3">
          Watch. Collect. <Text className="text-gold font-bold">Win.</Text>
        </Text>
      </View>

      <View className="bg-surface rounded-lg p-6 space-y-4">
        {mode === 'register' && (
          <TextInput
            placeholder="Name"
            placeholderTextColor="#94a3b8"
            value={name}
            onChangeText={setName}
            className="bg-surface text-white p-4 rounded text-base"
          />
        )}

        <TextInput
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          className="bg-surface text-white p-4 rounded text-base"
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="bg-surface text-white p-4 rounded text-base"
        />

        <TouchableOpacity
          onPress={mode === 'login' ? handleLogin : handleRegister}
          disabled={loading}
          className={`p-4 rounded ${loading ? 'bg-navy-soft' : 'bg-gold'}`}
        >
          <Text className="text-navy font-bold text-center text-lg">
            {loading ? 'Loading...' : mode === 'login' ? 'Login' : 'Register'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
          <Text className="text-gold text-center">
            {mode === 'login' ? "Don't have account? Register" : 'Already have account? Login'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
