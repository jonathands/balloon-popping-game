import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { LEVEL_CONFIGS } from '../utils/LevelConfig';

type MenuScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Menu'
>;

type Props = {
  navigation: MenuScreenNavigationProp;
};

const { width, height } = Dimensions.get('window');

// Get only 2 levels from the shared configuration
const levels = Object.entries(LEVEL_CONFIGS)
  .slice(0, 2) // Only show first 2 levels
  .map(([key, config]) => ({
    id: parseInt(key),
    name: config.difficulty,
    theme: config.theme,
    description: config.description,
    emoji: config.emoji,
    background: config.background,
  }));

export default function MenuScreen({ navigation }: Props) {
  const handleStartGame = (levelId: number) => {
    navigation.navigate('Game', { level: levelId });
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>🎈</Text>
        <Text style={styles.subtitle}>Balloon Pop!</Text>
        <Text style={styles.description}>Tap the balloons as they float by!</Text>
      </View>

      {/* Level Selection */}
      <View style={styles.levelsContainer}>
        <Text style={styles.levelsTitle}>Choose Difficulty:</Text>
        {levels.map((level) => (
          <TouchableOpacity
            key={level.id}
            style={styles.levelButton}
            onPress={() => handleStartGame(level.id)}
          >
            <ImageBackground
              source={level.background}
              style={styles.levelBackgroundImage}
              resizeMode="cover"
              imageStyle={styles.levelBackgroundImageStyle}
            >
              <View style={styles.levelOverlay}>
                <View style={styles.levelContent}>
                  <Text style={styles.levelEmoji}>{level.emoji}</Text>
                  <Text style={styles.levelName}>
                    {level.name}
                  </Text>
                  <Text style={styles.levelTheme}>
                    {level.theme}
                  </Text>
                  <Text style={styles.levelDescription}>
                    {level.description}
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </View>

      {/* Settings Button */}
      <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
        <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB', // Sky blue background
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 80,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FF6B6B', // Red color
    textShadowColor: '#FFF',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
    marginBottom: 10,
  },
  description: {
    fontSize: 18,
    color: '#2C3E50',
    textAlign: 'center',
  },
  levelsContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 40,
  },
  levelsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 20,
  },
  levelButton: {
    marginVertical: 5,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  selectedLevelButton: {
    borderColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  levelBackgroundImage: {
    width: '100%',
    minHeight: 80,
    justifyContent: 'center',
  },
  levelBackgroundImageStyle: {
    borderRadius: 12,
  },
  levelOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 15,
    borderRadius: 12,
  },
  levelContent: {
    alignItems: 'center',
  },
  levelEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  levelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  selectedLevelText: {
    color: '#FFD700', // Gold color for selected
  },
  levelTheme: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8E8E8',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    marginTop: 2,
  },
  selectedLevelTheme: {
    color: '#FFD700',
  },
  levelDescription: {
    fontSize: 12,
    color: '#D5DBDB',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    marginTop: 2,
    fontStyle: 'italic',
  },
  selectedLevelDescription: {
    color: '#FFD700',
  },
  levelSpeed: {
    fontSize: 12,
    color: '#95A5A6',
    fontStyle: 'italic',
    marginTop: 2,
  },
  selectedLevelSpeed: {
    color: '#FFE8E8',
  },
  startButton: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  settingsButton: {
    backgroundColor: 'rgba(52, 73, 94, 0.8)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
    marginTop: 20,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
  },
});
