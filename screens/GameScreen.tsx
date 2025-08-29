import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
  Alert,
  ImageBackground,
} from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '../App';
import Balloon, { BalloonData, getRandomBalloonColor, getRandomBalloonSVG } from '../components/game/Balloon';
import SoundManager from '../utils/SoundManager';
import { LEVEL_CONFIGS } from '../utils/LevelConfig';
import { SvgXml } from 'react-native-svg';
import { useSettings } from '../contexts/SettingsContext';

const { width, height } = Dimensions.get('window');

type GameScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Game'>;
type GameScreenRouteProp = RouteProp<RootStackParamList, 'Game'>;

type Props = {
  navigation: GameScreenNavigationProp;
  route: GameScreenRouteProp;
};


export default function GameScreen({ navigation, route }: Props) {
  const { level } = route.params;
  const { debugMode } = useSettings();
  const [balloons, setBalloons] = useState<BalloonData[]>([]);
  const [gameActive, setGameActive] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [poppedCount, setPoppedCount] = useState(0); // Track popped balloons
  const [spawnedCount, setSpawnedCount] = useState(0); // Track total spawned balloons for debug
  
  const spawnTimer = useRef<NodeJS.Timeout>();
  const balloonIdCounter = useRef(0);

  const levelConfig = LEVEL_CONFIGS[level as keyof typeof LEVEL_CONFIGS] || LEVEL_CONFIGS[1];

  // Hide OS UI when screen is focused
  useFocusEffect(
    useCallback(() => {
      // Hide navigation bar and make it immersive
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('inset-swipe');
      
      return () => {
        // Restore navigation bar when leaving
        NavigationBar.setVisibilityAsync('visible');
      };
    }, [])
  );

  useEffect(() => {
    // Initialize sound manager
    SoundManager.initialize();
    startGame();

    return () => {
      cleanup();
    };
  }, []);

  const startGame = () => {
    setGameActive(true);
    setIsPaused(false);
    
    // Spawn 5 initial balloons immediately
    const initialBalloons: BalloonData[] = [];
    for (let i = 0; i < 5; i++) {
      const balloon = createNewBalloon();
      // Spread initial balloons across different starting positions
      balloon.x = width + balloon.size + (i * 120); // Space them out horizontally
      initialBalloons.push(balloon);
    }
    setBalloons(initialBalloons);
    
    startSpawning();
  };

  const cleanup = () => {
    if (spawnTimer.current) {
      clearInterval(spawnTimer.current);
    }
    SoundManager.cleanup();
  };

  const startSpawning = () => {
    console.log('Starting balloon spawning with config:', {
      spawnInterval: levelConfig.spawnInterval,
      maxBalloons: levelConfig.maxBalloons,
      balloonSpeed: levelConfig.balloonSpeed
    });
    
    const spawnBalloon = () => {
      setBalloons(currentBalloons => {
        console.log('Spawn check - Current balloons:', currentBalloons.length, 'Max:', levelConfig.maxBalloons);
        if (currentBalloons.length < levelConfig.maxBalloons) {
          const newBalloon = createNewBalloon();
          console.log('Adding new balloon:', newBalloon);
          setSpawnedCount(prev => prev + 1); // Increment spawned counter
          return [...currentBalloons, newBalloon];
        }
        console.log('Max balloons reached, not spawning');
        return currentBalloons;
      });
    };

    spawnTimer.current = setInterval(spawnBalloon, levelConfig.spawnInterval);
  };


  const createNewBalloon = (): BalloonData => {
    balloonIdCounter.current += 1;
    const minY = 100;
    const maxY = height - 200;
    
    // Base balloon size with 10% variation (±5%) - 10% larger overall
    const baseSize = 88; // Increased from 80 to 88 (10% larger)
    const sizeVariation = baseSize * 0.1; // 10% of base size
    const balloonSize = baseSize + (Math.random() - 0.5) * sizeVariation; // 83.6-92.4 pixels

    const newBalloon = {
      id: `balloon_${balloonIdCounter.current}`,
      x: width + 40, // Start 40px outside the right edge of the screen
      y: minY + Math.random() * (maxY - minY),
      color: getRandomBalloonColor(),
      speed: -(levelConfig.balloonSpeed + Math.random() * 0.5), // Negative speed to move left
      size: balloonSize,
      svgIndex: getRandomBalloonSVG(), // Random SVG balloon design
      createdAt: Date.now(), // Add timestamp
    };
    
    console.log('Creating new balloon:', newBalloon);
    return newBalloon;
  };

  const handleBalloonPop = useCallback(async (balloonId: string) => {
    if (!gameActive || isPaused) return;

    // Find the popped balloon to get its size for sound effect
    const poppedBalloon = balloons.find(balloon => balloon.id === balloonId);

    // Increment popped count
    setPoppedCount(prev => prev + 1);

    // Remove the popped balloon
    setBalloons(currentBalloons => 
      currentBalloons.filter(balloon => balloon.id !== balloonId)
    );

    // Play pop sound based on balloon size and haptic feedback
    try {
      await SoundManager.playPopSound(poppedBalloon?.size);
    } catch (error) {
      console.log('Error with feedback:', error);
    }
  }, [gameActive, isPaused, balloons]);

  const restartGame = () => {
    setBalloons([]);
    balloonIdCounter.current = 0;
    setPoppedCount(0); // Reset popped count on restart
    setSpawnedCount(0); // Reset spawned count on restart
    startGame();
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const handleBackToMenu = () => {
    Alert.alert(
      'Leave Game?',
      'Are you sure you want to go back to the menu? Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', onPress: () => navigation.navigate('Menu') },
      ]
    );
  };

  // Clean up balloons that have moved completely off-screen on the left side
  useEffect(() => {
    const cleanupTimer = setInterval(() => {
      setBalloons(currentBalloons => 
        currentBalloons.filter(balloon => {
          // Calculate how far left the balloon has moved based on its age and speed
          const balloonAge = Date.now() - balloon.createdAt;
          const distanceMoved = (balloonAge / 1000) * Math.abs(balloon.speed || 50); // pixels per second
          const currentX = balloon.x - distanceMoved;
          
          // Keep balloon if it's still visible (right edge is still on screen)
          const balloonRightEdge = currentX + balloon.size;
          const shouldKeep = balloonRightEdge > -50; // 50px margin to ensure it's completely gone
          
          if (!shouldKeep) {
            console.log(`Cleaning up balloon ${balloon.id}, moved to x: ${currentX}, right edge: ${balloonRightEdge}`);
          }
          
          return shouldKeep;
        })
      );
    }, 1000); // Check every second for more responsive cleanup

    return () => clearInterval(cleanupTimer);
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyName = (level: number): string => {
    const names = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Expert' };
    return names[level as keyof typeof names] || 'Easy';
  };

  // Back arrow SVG
  const backArrowSvg = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.42-1.41L7.83 13H20v-2z" 
            fill="white" stroke="none"/>
    </svg>
  `;

  return (
    <ImageBackground 
      source={levelConfig.background} 
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar hidden />
      
      {/* Game area - balloons render here */}
      <View style={styles.gameArea}>
        {console.log(`GameScreen rendering ${balloons.length} balloons:`, balloons.map(b => ({id: b.id, x: b.x, y: b.y})))}
        {balloons.map((balloon) => (
          <Balloon
            key={balloon.id}
            balloon={balloon}
            onPop={handleBalloonPop}
          />
        ))}
      </View>

      {/* Simple UI - Back button and balloon count - rendered on top */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <SvgXml xml={backArrowSvg} width={20} height={20} />
        </TouchableOpacity>
        
        <View style={styles.countersContainer}>
          <TouchableOpacity style={styles.balloonCountButton} onPress={restartGame}>
            <Text style={styles.balloonCountText}>🎈 {poppedCount}</Text>
          </TouchableOpacity>
          
          {/* Debug: Show spawned balloons count - only if debug mode is enabled */}
          {debugMode && (
            <TouchableOpacity style={styles.debugCountButton}>
              <Text style={styles.debugCountText}>📊 {spawnedCount}</Text>
            </TouchableOpacity>
          )}
          
          {/* Debug: Show max balloons limit - only if debug mode is enabled */}
          {debugMode && (
            <TouchableOpacity style={styles.debugCountButton}>
              <Text style={styles.debugCountText}>🎯 {balloons.length}/{levelConfig.maxBalloons}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Pause overlay */}
      {isPaused && (
        <View style={styles.pauseOverlay}>
          <Text style={styles.pauseText}>PAUSED</Text>
          <Text style={styles.pauseThemeText}>{levelConfig.theme}</Text>
          <TouchableOpacity style={styles.resumeButton} onPress={togglePause}>
            <Text style={styles.resumeButtonText}>Resume</Text>
          </TouchableOpacity>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB', // Sky blue
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 100,
  },
  backButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  balloonCountButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balloonCountText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  countersContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
  },
  debugCountButton: {
    backgroundColor: 'rgba(255, 140, 0, 0.8)', // Orange background for debug
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  debugCountText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  pauseText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  pauseThemeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#BDC3C7',
    marginBottom: 20,
  },
  resumeButton: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  resumeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
