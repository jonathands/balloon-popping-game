import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as NavigationBar from 'expo-navigation-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { RootStackParamList } from '../App';
import Balloon, { BalloonData, getRandomBalloonColor, getRandomBalloonSVG } from '../components/game/Balloon';
import { useSettings } from '../contexts/SettingsContext';
import { LEVEL_CONFIGS } from '../utils/LevelConfig';
import SoundManager from '../utils/SoundManager';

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
  const [gameActive, setGameActive] = useState(false); // Start as false during countdown
  const [isPaused, setIsPaused] = useState(false);
  const [poppedCount, setPoppedCount] = useState(0); // Track popped balloons
  const [spawnedCount, setSpawnedCount] = useState(0); // Track total spawned balloons for debug
  const [countdown, setCountdown] = useState(3); // Countdown state
  const [showCountdown, setShowCountdown] = useState(true); // Show countdown overlay
  
  const spawnTimer = useRef<NodeJS.Timeout | null>(null);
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
    startCountdown();

    return () => {
      cleanup();
    };
  }, []);

  const startCountdown = () => {
    setCountdown(3);
    setShowCountdown(true);
    setGameActive(false);
    
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          setShowCountdown(false);
          startGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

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
      spawnTimer.current = null;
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
      if (!gameActive || isPaused) return; // Don't spawn when game is not active
      
      setBalloons(currentBalloons => {
        if (currentBalloons.length < levelConfig.maxBalloons) {
          const newBalloon = createNewBalloon();
          setSpawnedCount(prev => prev + 1); // Increment spawned counter
          return [...currentBalloons, newBalloon];
        }
        return currentBalloons;
      });
    };

    spawnTimer.current = setInterval(spawnBalloon, levelConfig.spawnInterval);
  };


  const createNewBalloon = useCallback((isBonus: boolean = false): BalloonData => {
    balloonIdCounter.current += 1;
    const minY = height * 0.1; // Avoid top 10% of screen
    const maxY = height - 50; // Keep small bottom margin
    
    let balloonSize;
    if (isBonus) {
      // Bonus balloons are significantly larger (50% bigger than base)
      balloonSize = 132; // 88 * 1.5 = 132 pixels
    } else {
      // Base balloon size with 10% variation (±5%) - 10% larger overall
      const baseSize = 88; // Increased from 80 to 88 (10% larger)
      const sizeVariation = baseSize * 0.1; // 10% of base size
      balloonSize = baseSize + (Math.random() - 0.5) * sizeVariation; // 83.6-92.4 pixels
    }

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
    
    // console.log('Creating new balloon:', newBalloon, isBonus ? '(BONUS!)' : '');
    return newBalloon;
  }, [levelConfig.balloonSpeed]);

  const spawnBonusBigBalloon = () => {
    if (!gameActive || isPaused) return; // Don't spawn bonus balloons when game is not active
    
    // Create a special big bonus balloon
    const bonusBalloon = createNewBalloon(true);
    
    // Position it in the middle height area for better visibility
    const midHeight = height / 2;
    bonusBalloon.y = midHeight + (Math.random() - 0.5) * 150; // ±75px from center
    
    // Make it move slightly slower than regular balloons for easier targeting
    bonusBalloon.speed = bonusBalloon.speed * 0.8;
    
    console.log('Spawning bonus big balloon:', bonusBalloon);
    
    // Add the bonus balloon to the existing balloons
    setBalloons(currentBalloons => {
      // Don't count against max balloon limit for bonus balloons
      return [...currentBalloons, bonusBalloon];
    });
    
    // Increment spawned count for debug tracking
    setSpawnedCount(prev => prev + 1);
  };

  const handleBalloonPop = useCallback(async (balloonId: string) => {
    if (!gameActive || isPaused) return;

    // Find the popped balloon to get its size for sound effect
    let poppedBalloonSize: number | undefined;
    
    // Remove the popped balloon and immediately replace it if needed
    setBalloons(currentBalloons => {
      const balloonIndex = currentBalloons.findIndex(balloon => balloon.id === balloonId);
      if (balloonIndex !== -1) {
        poppedBalloonSize = currentBalloons[balloonIndex].size;
        
        // Create new array without the popped balloon
        const updatedBalloons = [...currentBalloons.slice(0, balloonIndex), ...currentBalloons.slice(balloonIndex + 1)];
        
        // Immediately add a replacement balloon if we're below the max count
        if (updatedBalloons.length < levelConfig.maxBalloons) {
          const newBalloon = createNewBalloon();
          console.log('Spawned replacement balloon:', newBalloon.id);
          setSpawnedCount(prev => prev + 1);
          return [...updatedBalloons, newBalloon];
        }
        
        return updatedBalloons;
      }
      return currentBalloons;
    });
    
    // Only update count if we actually found and removed a balloon
    if (poppedBalloonSize !== undefined) {
      // Increment popped count
      setPoppedCount(prev => {
        const newCount = prev + 1;
        
        // Check if we've reached a milestone of 20 balloons
        if (newCount % 20 === 0) {
          console.log(`Milestone reached! ${newCount} balloons popped. Spawning bonus big balloon.`);
          // Use setTimeout to avoid blocking the main thread
          setTimeout(() => spawnBonusBigBalloon(), 0);
        }
        
        return newCount;
      });

      // Play pop sound based on balloon size and haptic feedback (non-blocking)
      try {
        SoundManager.playPopSound(poppedBalloonSize).catch(error => {
          console.log('Error with feedback:', error);
        });
      } catch (error) {
        console.log('Error with feedback:', error);
      }
    }
  }, [gameActive, isPaused, levelConfig.maxBalloons, createNewBalloon]);

  const restartGame = () => {
    setBalloons([]);
    balloonIdCounter.current = 0;
    setPoppedCount(0); // Reset popped count on restart
    setSpawnedCount(0); // Reset spawned count on restart
    cleanup(); // Clean up existing timers
    startCountdown(); // Start with countdown again
  };

  const spawnFiveBalloons = () => {
    if (!gameActive || isPaused) return; // Only spawn when game is active
    
    setBalloons(currentBalloons => {
      const newBalloons = [];
      
      // Create 5 new balloons
      for (let i = 0; i < 5; i++) {
        const newBalloon = createNewBalloon();
        // Space them out horizontally so they don't overlap
        newBalloon.x = width + 40 + (i * 100); // Each balloon 100px apart
        newBalloons.push(newBalloon);
      }
      
      console.log('Spawned 5 new balloons via counter tap');
      setSpawnedCount(prev => prev + 5); // Update spawned count
      
      // Add the new balloons to existing ones (don't enforce max limit for manual spawns)
      return [...currentBalloons, ...newBalloons];
    });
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
      if (gameActive && !isPaused) { // Only cleanup when game is active
        setBalloons(currentBalloons => {
          const now = Date.now();
          const filtered = currentBalloons.filter(balloon => {
            // Calculate how far left the balloon has moved based on its age and speed
            const balloonAge = now - balloon.createdAt;
            const distanceMoved = (balloonAge / 1000) * Math.abs(balloon.speed || 50); // pixels per second
            const currentX = balloon.x - distanceMoved;
            
            // Keep balloon if it's still visible (right edge is still on screen)
            const balloonRightEdge = currentX + balloon.size;
            const shouldKeep = balloonRightEdge > -50; // 50px margin to ensure it's completely gone
            
            return shouldKeep;
          });
          
          // Only update if there's actually a change to reduce unnecessary re-renders
          return filtered.length !== currentBalloons.length ? filtered : currentBalloons;
        });
      }
    }, 2000); // Reduced frequency to every 2 seconds to improve performance

    return () => clearInterval(cleanupTimer);
  }, [gameActive, isPaused]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getViewName = (level: number): string => {
    return levelConfig.difficulty || 'Relaxing';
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
      imageStyle={{ opacity: 1 }} // Ensure background is fully loaded
    >
      <StatusBar hidden />
      
      {/* Game area - balloons render here */}
      <View style={styles.gameArea}>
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
          <TouchableOpacity style={styles.balloonCountButton} onPress={spawnFiveBalloons}>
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

      {/* Countdown overlay */}
      {showCountdown && (
        <View style={styles.countdownOverlay}>
          <Text style={styles.countdownText}>{countdown}</Text>
          <Text style={styles.countdownLabelText}>Get Ready!</Text>
          <Text style={styles.countdownThemeText}>{levelConfig.theme}</Text>
        </View>
      )}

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
  countdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  countdownText: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#FFD700', // Gold color
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
  },
  countdownLabelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginTop: 10,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  countdownThemeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#BDC3C7',
    textAlign: 'center',
    marginTop: 10,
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
