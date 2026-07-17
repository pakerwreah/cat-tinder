import '@/theme/css-interop';

import { Stack } from 'expo-router';

import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { queryClient } from '@/lib/query/client';
import { useUserStore } from '@/lib/user/store';

export function Application() {
  const isLoggedIn = useUserStore((store) => !!store.userId);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView>
        <SafeAreaView className="flex-1 bg-[#FBFAFF]">
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
            }}
          >
            <Stack.Screen name="index" redirect />

            <Stack.Protected guard={!isLoggedIn}>
              <Stack.Screen name="(auth)/login" />
            </Stack.Protected>

            <Stack.Protected guard={isLoggedIn}>
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>
          </Stack>
        </SafeAreaView>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
