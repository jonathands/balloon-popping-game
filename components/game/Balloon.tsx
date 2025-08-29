import React, { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity, StyleSheet, Dimensions, View, Easing } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSettings } from '../../contexts/SettingsContext';

const { width, height } = Dimensions.get('window');

// SVG balloon contents - these would normally be loaded from files
// For now, using a simplified balloon SVG as an example
const BALLOON_SVGS = [
  // Simplified balloon SVG - replace with actual file contents
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#FF6B6B" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#4ECDC4" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#45B7D1" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#96CEB4" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#FFEAA7" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#DDA0DD" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
  `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="40" ry="50" fill="#F0AD4E" stroke="#000" stroke-width="1"/>
    <path d="M50 100 Q52 110 50 120" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="35" cy="35" r="8" fill="rgba(255,255,255,0.6)"/>
  </svg>`,
];

export interface BalloonData {
  id: string;
  x: number;
  y: number;
  color: string;
  speed: number;
  size: number;
  svgIndex: number; // Index for which SVG balloon to use
  createdAt: number; // Timestamp when balloon was created
}

interface BalloonProps {
  balloon: BalloonData;
  onPop: (id: string) => void;
}

const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#F0AD4E'];

export default function Balloon({ balloon, onPop }: BalloonProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const floatAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const wobbleAnimation = useRef(new Animated.Value(0)).current;
  const { speedMultiplier } = useSettings();

  useEffect(() => {
    console.log(`Starting balloon animations with speed multiplier: ${speedMultiplier}x`);
    
    // Main movement animation (right to left) - affected by speed multiplier
    const baseDuration = 8800; // Base 8.8 seconds to cross screen
    const speedVariation = Math.random() * 4400; // Add 0-4.4 seconds variation
    const adjustedDuration = (baseDuration + speedVariation) / speedMultiplier; // Apply speed multiplier
    
    const moveAnimation = Animated.timing(animatedValue, {
      toValue: 1,
      duration: adjustedDuration,
      useNativeDriver: false,
    });

    // Floating animation for natural balloon movement - SMOOTHER
    const floatUp = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnimation, {
          toValue: -15,
          duration: 1500 + Math.random() * 500, // Slower, more natural
          easing: Easing.inOut(Easing.quad), // Smooth quadratic easing
          useNativeDriver: false,
        }),
        Animated.timing(floatAnimation, {
          toValue: 15,
          duration: 1500 + Math.random() * 500, // Slower, more natural
          easing: Easing.inOut(Easing.quad), // Smooth quadratic easing
          useNativeDriver: false,
        }),
      ]),
      { iterations: -1 }
    );

    // Wobble animation for side-to-side movement - MUCH SMOOTHER
    const wobble = Animated.loop(
      Animated.sequence([
        Animated.timing(wobbleAnimation, {
          toValue: -5,
          duration: 2000 + Math.random() * 1000, // Much slower for smoothness
          easing: Easing.inOut(Easing.ease), // Very smooth easing
          useNativeDriver: false,
        }),
        Animated.timing(wobbleAnimation, {
          toValue: 5,
          duration: 2000 + Math.random() * 1000, // Much slower for smoothness
          easing: Easing.inOut(Easing.ease), // Very smooth easing
          useNativeDriver: false,
        }),
      ]),
      { iterations: -1 }
    );

    // Slight scale animation for breathing effect - SMOOTHER
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnimation, {
          toValue: 1.05,
          duration: 2000 + Math.random() * 500, // Much slower, more natural
          easing: Easing.inOut(Easing.ease), // Natural easing
          useNativeDriver: false,
        }),
        Animated.timing(scaleAnimation, {
          toValue: 0.95,
          duration: 2000 + Math.random() * 500, // Much slower, more natural
          easing: Easing.inOut(Easing.ease), // Natural easing
          useNativeDriver: false,
        }),
      ]),
      { iterations: -1 }
    );

    moveAnimation.start();
    floatUp.start();
    wobble.start();
    breathe.start();

    return () => {
      moveAnimation.stop();
      floatUp.stop();
      wobble.stop();
      breathe.stop();
    };
  }, [animatedValue, floatAnimation, scaleAnimation, wobbleAnimation, balloon.speed]);

  const handlePress = () => {
    // Pop animation
    Animated.sequence([
      Animated.timing(scaleAnimation, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(scaleAnimation, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start(() => {
      onPop(balloon.id);
    });
  };

  console.log(`Rendering balloon ${balloon.id} at x:${balloon.x}, y:${balloon.y}`);

  // RELATIVE POSITIONING: Calculate positions relative to screen dimensions
  const startX = balloon.x; // Use the exact x position from balloon data
  const balloonY = balloon.y; // Use the exact y position from balloon data
  
  // Calculate the total distance to travel (from starting position to fully off-screen left)
  const totalDistance = balloon.x + balloon.size + 100; // Distance from start position to fully exit screen
  
  // Animation interpolations
  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -totalDistance], // Move from start position to fully off-screen left
  });
  
  const translateY = Animated.add(
    floatAnimation.interpolate({
      inputRange: [-15, 15],
      outputRange: [-15, 15], // Float up/down
    }),
    wobbleAnimation.interpolate({
      inputRange: [-5, 5], 
      outputRange: [-5, 5], // Wobble side to side - matches animation range
    })
  );
  
  console.log(`Positioning balloon ${balloon.id} at relative start x:${startX}, y:${balloonY} (screen: ${width}x${height})`);
  
  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: startX,
          top: balloonY,
          transform: [
            { translateX },
            { translateY },
            { scale: scaleAnimation },
          ],
        },
      ]}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <SvgXml
          xml={BALLOON_SVGS[balloon.svgIndex]}
          width={balloon.size}
          height={balloon.size * 1.4} // SVG balloons are taller (balloon + string)
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 10,
  },
  balloonImage: {
    // Additional styling if needed
  },
  balloonSimple: {
    borderRadius: 50, // Make it circular
    borderWidth: 2,
    borderColor: '#000',
  },
  highlight: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
});

// Helper function to get random balloon color
export const getRandomBalloonColor = (): string => {
  return colors[Math.floor(Math.random() * colors.length)];
};

// Helper function to get random SVG index
export const getRandomBalloonSVG = (): number => {
  return Math.floor(Math.random() * BALLOON_SVGS.length);
};
