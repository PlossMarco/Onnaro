import '../global.css';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../src/store/auth.store';

export default function RootLayout() {
  const { isAuthenticated, loadAuth } = useAuthStore();
  const [authLoaded, setAuthLoaded] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    loadAuth().finally(() => setAuthLoaded(true));
  }, []);

  useEffect(() => {
    if (!authLoaded) return;

    const inAuthScreen = segments[0] === 'auth';
    if (!isAuthenticated && !inAuthScreen) {
      router.replace('/auth');
    } else if (isAuthenticated && inAuthScreen) {
      router.replace('/');
    }
  }, [authLoaded, isAuthenticated, segments]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
