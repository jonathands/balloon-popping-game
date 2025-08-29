// Shared level configurations with themes
export const LEVEL_CONFIGS = {
  1: { 
    spawnInterval: 2000, 
    balloonSpeed: 0.8, 
    maxBalloons: 50,
    theme: 'Sky Paradise',
    background: require('../assets/images/backgrounds/white-fluffy-clouds.jpg'),
    description: 'Peaceful clouds above',
    difficulty: 'Easy',
    emoji: '☁️'
  },
  2: { 
    spawnInterval: 1500, 
    balloonSpeed: 1.2, 
    maxBalloons: 50,
    theme: 'Desert Adventure', 
    background: require('../assets/images/backgrounds/digital-art-southwest-landscape.jpg'),
    description: 'Southwest canyon views',
    difficulty: 'Medium',
    emoji: '🏜️'
  },
  3: { 
    spawnInterval: 1000, 
    balloonSpeed: 1.6, 
    maxBalloons: 50,
    theme: 'Cosmic Journey',
    background: require('../assets/images/backgrounds/9470363_4161612.jpg'),
    description: 'Mystical space adventure',
    difficulty: 'Hard',
    emoji: '🌌'
  },
  4: { 
    spawnInterval: 700, 
    balloonSpeed: 2.2, 
    maxBalloons: 50,
    theme: 'Sky Paradise Pro',
    background: require('../assets/images/backgrounds/white-fluffy-clouds.jpg'),
    description: 'Ultimate cloud challenge',
    difficulty: 'Expert',
    emoji: '⚡'
  },
};

export type LevelConfigType = typeof LEVEL_CONFIGS[keyof typeof LEVEL_CONFIGS];
