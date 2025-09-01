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
import { LEVEL_CONFIGS, GAME_MODE_CONFIGS, GameMode } from '../utils/LevelConfig';
import SoundManager from '../utils/SoundManager';

const { width, height } = Dimensions.get('window');

type GameScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Game'>;
type GameScreenRouteProp = RouteProp<RootStackParamList, 'Game'>;

type Props = {
  navigation: GameScreenNavigationProp;
  route: GameScreenRouteProp;
};


export default function GameScreen({ navigation, route }: Props) {
  const { level, mode = 'free' } = route.params;
  const { debugMode } = useSettings();
  const [balloons, setBalloons] = useState<BalloonData[]>([]);
  const [gameActive, setGameActive] = useState(false); // Start as false during countdown
  const [isPaused, setIsPaused] = useState(false);
  const [poppedCount, setPoppedCount] = useState(0); // Track popped balloons
  const [spawnedCount, setSpawnedCount] = useState(0); // Track total spawned balloons for debug
  const [countdown, setCountdown] = useState(3); // Countdown state
  const [showCountdown, setShowCountdown] = useState(true); // Show countdown overlay
  const [gameTimer, setGameTimer] = useState(0); // Game timer for competitive mode
  const [gameEnded, setGameEnded] = useState(false); // Track if game has ended
  const [gameSpeedMultiplier, setGameSpeedMultiplier] = useState(1); // Game acceleration multiplier
  const [missedBalloons, setMissedBalloons] = useState(0); // Track missed balloons in competitive mode
  
  const spawnTimer = useRef<NodeJS.Timeout | null>(null);
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const balloonIdCounter = useRef(0);

  const levelConfig = LEVEL_CONFIGS[level as keyof typeof LEVEL_CONFIGS] || LEVEL_CONFIGS[1];
  const modeConfig = GAME_MODE_CONFIGS[mode as keyof typeof GAME_MODE_CONFIGS];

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
    setGameEnded(false);
    
    // Start timer for competitive mode
    if (mode === 'competitive') {
      setGameTimer(modeConfig.gameDuration || 60);
      startGameTimer();
    }
    
    // Spawn initial balloons immediately (maxBalloons from config)
    const initialBalloons: BalloonData[] = [];
    const startOffset = mode === 'competitive' ? 10 : 40; // Closer start in competitive mode
    
    for (let i = 0; i < levelConfig.maxBalloons; i++) {
      const balloon = createNewBalloon();
      // Spread initial balloons across different starting positions
      balloon.x = width + startOffset + balloon.size + (i * 120); // Space them out horizontally
      initialBalloons.push(balloon);
    }
    setBalloons(initialBalloons);
    
    startSpawning();
  };

  const startGameTimer = () => {
    gameTimerRef.current = setInterval(() => {
      setGameTimer(prevTime => {
        if (prevTime <= 1) {
          endGame();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  const endGame = () => {
    setGameActive(false);
    setGameEnded(true);
    cleanup();
  };

  const penalizeMissedBalloon = () => {
    if (mode === 'competitive' && gameActive) {
      setMissedBalloons(prev => prev + 1);
      // Reduce timer by 1 second for missed balloon
      setGameTimer(prevTimer => {
        const newTimer = Math.max(0, prevTimer - 1);
        if (newTimer === 0) {
          endGame();
        }
        return newTimer;
      });
      console.log('Balloon missed! Timer reduced by 1 second');
    }
  };

  const cleanup = () => {
    if (spawnTimer.current) {
      clearInterval(spawnTimer.current);
      spawnTimer.current = null;
    }
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }
    SoundManager.cleanup();
  };

  const startSpawning = () => {
    // Use faster spawn interval for competitive mode
    const spawnInterval = mode === 'competitive' 
      ? Math.floor(levelConfig.spawnInterval * 0.7) // 30% faster in competitive mode
      : levelConfig.spawnInterval;
    
    console.log('Starting balloon spawning with config:', {
      mode,
      spawnInterval,
      originalInterval: levelConfig.spawnInterval,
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

    spawnTimer.current = setInterval(spawnBalloon, spawnInterval);
  };


  const createNewBalloon = useCallback((bonusMultiplier: number = 1): BalloonData => {
    balloonIdCounter.current += 1;
    const minY = height * 0.1; // Avoid top 10% of screen
    const maxY = height - 50; // Keep small bottom margin
    
    let balloonSize;
    if (bonusMultiplier > 1) {
      // Bonus balloons based on multiplier
      balloonSize = 88 * bonusMultiplier;
    } else {
      // Base balloon size with 10% variation (±5%) - 10% larger overall
      const baseSize = 88; // Increased from 80 to 88 (10% larger)
      const sizeVariation = baseSize * 0.1; // 10% of base size
      balloonSize = baseSize + (Math.random() - 0.5) * sizeVariation; // 83.6-92.4 pixels
    }

    const baseSpeed = levelConfig.balloonSpeed + Math.random() * 0.5;
    const acceleratedSpeed = baseSpeed * gameSpeedMultiplier; // Apply acceleration multiplier
    
    // Start balloons closer to screen edge in competitive mode for more action
    const startX = mode === 'competitive' ? width + 10 : width + 40; // Closer in competitive mode
    
    const newBalloon = {
      id: `balloon_${balloonIdCounter.current}`,
      x: startX,
      y: minY + Math.random() * (maxY - minY),
      color: getRandomBalloonColor(),
      speed: -acceleratedSpeed, // Negative speed to move left, with acceleration
      size: balloonSize,
      svgIndex: getRandomBalloonSVG(), // Random SVG balloon design
      createdAt: Date.now(), // Add timestamp
    };
    
    // console.log('Creating new balloon:', newBalloon, bonusMultiplier > 1 ? `(BONUS ${bonusMultiplier}x!)` : '');
    return newBalloon;
  }, [levelConfig.balloonSpeed, gameSpeedMultiplier, mode]);

  const spawnBonusBalloon = (multiplier: number = 2) => {
    if (!gameActive || isPaused || mode !== 'free') return; // Only spawn bonus balloons in free mode
    
    // Create a special bonus balloon with size multiplier
    const bonusBalloon = createNewBalloon(multiplier);
    
    // Position it in the middle height area for better visibility
    const midHeight = height / 2;
    bonusBalloon.y = midHeight + (Math.random() - 0.5) * 150; // ±75px from center
    
    // Make it move slightly slower than regular balloons for easier targeting
    bonusBalloon.speed = bonusBalloon.speed * 0.8;
    
    console.log(`Spawning bonus balloon (${multiplier}x):`, bonusBalloon);
    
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
    
    // Remove the popped balloon and maintain minimum balloon count
    setBalloons(currentBalloons => {
      const balloonIndex = currentBalloons.findIndex(balloon => balloon.id === balloonId);
      if (balloonIndex !== -1) {
        poppedBalloonSize = currentBalloons[balloonIndex].size;
        
        // Create new array without the popped balloon
        const updatedBalloons = [...currentBalloons.slice(0, balloonIndex), ...currentBalloons.slice(balloonIndex + 1)];
        
        // Always add a replacement balloon if we're below the minimum of 5
        // or if we're below max and have room for more
        const minBalloons = levelConfig.minBalloons || 5;
        if (updatedBalloons.length < minBalloons || updatedBalloons.length < levelConfig.maxBalloons) {
          const newBalloon = createNewBalloon();
          console.log('Spawned replacement balloon:', newBalloon.id, `(${updatedBalloons.length + 1}/${levelConfig.maxBalloons} balloons)`);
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
        
        // Check for bonus balloon milestones in free mode
        if (mode === 'free' && modeConfig.bonusBalloonMilestones.includes(newCount)) {
          const multiplier = modeConfig.bonusBalloonSizes[newCount as keyof typeof modeConfig.bonusBalloonSizes] || 2;
          console.log(`Milestone reached! ${newCount} balloons popped. Spawning ${multiplier}x bonus balloon.`);
          // Use setTimeout to avoid blocking the main thread
          setTimeout(() => spawnBonusBalloon(multiplier), 0);
        }
        
        // Competitive mode bonuses and penalties
        if (mode === 'competitive') {
          // Increase game speed every 10 balloons
          if (newCount % 10 === 0) {
            setGameSpeedMultiplier(prevMultiplier => {
              const newMultiplier = prevMultiplier * 1.1; // 10% increase
              console.log(`Speed increased! ${newCount} balloons popped. Speed multiplier: ${newMultiplier.toFixed(2)}x`);
              return newMultiplier;
            });
          }
          
          // Add 10 seconds every 20 balloons
          if (newCount % 20 === 0) {
            setGameTimer(prevTimer => {
              const newTimer = prevTimer + 10;
              console.log(`Time bonus! ${newCount} balloons popped. Added 10 seconds. Timer: ${newTimer}s`);
              return newTimer;
            });
          }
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
    setGameTimer(modeConfig.gameDuration || 60); // Reset timer for competitive mode
    setGameEnded(false);
    setGameSpeedMultiplier(1); // Reset speed multiplier
    setMissedBalloons(0); // Reset missed balloons count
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
          let missedCount = 0;
          
          let filtered = currentBalloons.filter(balloon => {
            // Calculate how far left the balloon has moved based on its age and speed
            const balloonAge = now - balloon.createdAt;
            const distanceMoved = (balloonAge / 1000) * Math.abs(balloon.speed || 50); // pixels per second
            const currentX = balloon.x - distanceMoved;
            
            // Keep balloon if it's still visible (right edge is still on screen)
            const balloonRightEdge = currentX + balloon.size;
            const shouldKeep = balloonRightEdge > -50; // 50px margin to ensure it's completely gone
            
            // Count missed balloons in competitive mode
            if (!shouldKeep && mode === 'competitive') {
              missedCount++;
            }
            
            return shouldKeep;
          });
          
          // Apply penalty for each missed balloon in competitive mode
          if (missedCount > 0 && mode === 'competitive') {
            console.log(`${missedCount} balloon(s) missed! Reducing timer by ${missedCount} second(s)`);
            for (let i = 0; i < missedCount; i++) {
              setTimeout(() => penalizeMissedBalloon(), i * 50); // Stagger the penalties slightly
            }
          }
          
          // If balloons were removed and we're below minimum, add replacement balloons
          const minBalloons = levelConfig.minBalloons || 5;
          const balloonsRemoved = currentBalloons.length - filtered.length;
          
          if (balloonsRemoved > 0 && filtered.length < minBalloons) {
            const balloonsToAdd = Math.min(minBalloons - filtered.length, levelConfig.maxBalloons - filtered.length);
            
            for (let i = 0; i < balloonsToAdd; i++) {
              const newBalloon = createNewBalloon();
              filtered.push(newBalloon);
              setSpawnedCount(prev => prev + 1);
            }
            
            if (balloonsToAdd > 0) {
              console.log(`Added ${balloonsToAdd} balloons to maintain minimum (${filtered.length}/${levelConfig.maxBalloons} total)`);
            }
          }
          
          // Only update if there's actually a change to reduce unnecessary re-renders
          return filtered.length !== currentBalloons.length ? filtered : currentBalloons;
        });
      }
    }, 2000); // Reduced frequency to every 2 seconds to improve performance

    return () => clearInterval(cleanupTimer);
  }, [gameActive, isPaused, createNewBalloon, levelConfig.minBalloons, levelConfig.maxBalloons]);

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
          {/* Show timer in competitive mode */}
          {mode === 'competitive' && (
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>⏱️ {formatTime(gameTimer)}</Text>
            </View>
          )}
          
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
          
          {/* Debug: Show speed multiplier in competitive mode - only if debug mode is enabled */}
          {debugMode && mode === 'competitive' && (
            <TouchableOpacity style={styles.debugCountButton}>
              <Text style={styles.debugCountText}>⚡ {gameSpeedMultiplier.toFixed(2)}x</Text>
            </TouchableOpacity>
          )}
          
          {/* Debug: Show missed balloons in competitive mode - only if debug mode is enabled */}
          {debugMode && mode === 'competitive' && (
            <TouchableOpacity style={styles.debugCountButton}>
              <Text style={styles.debugCountText}>💔 {missedBalloons}</Text>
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

      {/* Game ended overlay for competitive mode */}
      {gameEnded && mode === 'competitive' && (
        <View style={styles.gameEndOverlay}>
          <Text style={styles.gameEndTitle}>Time's Up!</Text>
          <Text style={styles.gameEndScore}>Final Score: {poppedCount}</Text>
          <Text style={styles.gameEndStats}>Balloons Missed: {missedBalloons}</Text>
          <Text style={styles.gameEndStats}>Final Speed: {gameSpeedMultiplier.toFixed(2)}x</Text>
          <View style={styles.gameEndButtons}>
            <TouchableOpacity style={styles.playAgainButton} onPress={restartGame}>
              <Text style={styles.playAgainButtonText}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate('Menu')}>
              <Text style={styles.menuButtonText}>Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Pause overlay */}
      {isPaused && !gameEnded && (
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
  timerContainer: {
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameEndOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  gameEndTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  gameEndScore: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  gameEndStats: {
    fontSize: 16,
    color: '#BDC3C7',
    marginBottom: 8,
    textAlign: 'center',
  },
  gameEndButtons: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 20,
  },
  playAgainButton: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  playAgainButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  menuButton: {
    backgroundColor: '#34495E',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
