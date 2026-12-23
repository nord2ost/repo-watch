import React from 'react';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryPersister } from './src/shared/storage/mmkv';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from 'src/navigation/AppNavigator';
import { StatusBar } from 'react-native';
import { useAppTheme } from 'src/shared/theme/useAppTheme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60 * 24, // cache is saved for 24 hours
    },
  },
});

export function App() {
  const { isDark } = useAppTheme();
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: queryPersister }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
    </PersistQueryClientProvider>
  );
}

export default App;
