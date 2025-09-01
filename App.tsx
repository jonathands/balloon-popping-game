import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Image, View, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MenuScreen from './screens/MenuScreen';
import GameScreen from './screens/GameScreen';
import SettingsScreen from './screens/SettingsScreen';
import { SettingsProvider } from './contexts/SettingsContext';
import { LEVEL_CONFIGS } from './utils/LevelConfig';

export type RootStackParamList = {
  Menu: undefined;
  Game: { level: number; mode: 'free' | 'competitive' };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [backgroundsLoaded, setBackgroundsLoaded] = useState(false);

  // Preload all background images
  useEffect(() => {
    const preloadBackgrounds = async () => {
      try {
        // Get all unique background images from level configs
        const backgroundSources = Object.values(LEVEL_CONFIGS).map(config => config.background);
        const uniqueBackgrounds = [...new Set(backgroundSources)];

        // Preload each background image
        const preloadPromises = uniqueBackgrounds.map(source => {
          return Image.prefetch(Image.resolveAssetSource(source).uri);
        });

        await Promise.all(preloadPromises);
        setBackgroundsLoaded(true);
      } catch (error) {
        console.warn('Failed to preload some background images:', error);
        // Continue anyway to avoid blocking the app
        setBackgroundsLoaded(true);
      } finally {
        // Add small delay to ensure smooth transition
        setTimeout(() => setIsLoading(false), 500);
      }
    };

    preloadBackgrounds();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
        <Text style={styles.loadingSubtext}>
          {backgroundsLoaded ? 'Preparing game...' : 'Loading backgrounds...'}
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName="Menu"
            screenOptions={{ headerShown: false }}
          >
            <Stack.Screen name="Menu" component={MenuScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#87CEEB', // Sky blue background
  },
  loadingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
  },
  loadingSubtext: {
    fontSize: 16,
    color: '#7F8C8D',
  },
});
