import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { NetworkProvider } from './src/context/NetworkContext';
import { SearchProvider } from './src/context/SearchContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <NetworkProvider>
        <AuthProvider>
          <SearchProvider>
            <RootNavigator />
            <StatusBar style="auto" />
          </SearchProvider>
        </AuthProvider>
      </NetworkProvider>
    </SafeAreaProvider>
  );
}
