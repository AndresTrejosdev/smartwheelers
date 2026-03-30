import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { ScooterProvider } from '../contexts/ScooterContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import LoadingOverlay from '../components/LoadingOverlay';
function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === 'auth';
    if (!user && !inAuth) router.replace('/auth/login');
    else if (user && inAuth) router.replace('/(tabs)/map');
  }, [user, loading, segments]);
  if (loading) return <LoadingOverlay message='Initializing...' />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name='auth' />
      <Stack.Screen name='(tabs)' />
      <Stack.Screen name='notifications' />
      <Stack.Screen name='settings' />
      <Stack.Screen name='route-detail' />
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <PaperProvider>
      <AuthProvider>
        <ScooterProvider>
          <NotificationProvider>
            <RootLayoutNav />
          </NotificationProvider>
        </ScooterProvider>
      </AuthProvider>
    </PaperProvider>
  );
}
