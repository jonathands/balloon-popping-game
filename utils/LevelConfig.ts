// Game mode types
export type GameMode = 'free' | 'competitive';

// Themed view configurations - different scenic experiences
export const LEVEL_CONFIGS = {
  1: { 
    spawnInterval: 1800, 
    balloonSpeed: 1.0, 
    maxBalloons: 10,
    minBalloons: 5,
    theme: 'Sky Paradise',
    background: require('../assets/images/backgrounds/white-fluffy-clouds.jpg'),
    description: 'Peaceful clouds above',
    difficulty: 'Relaxing',
    emoji: '☁️'
  },
  2: { 
    spawnInterval: 1600, 
    balloonSpeed: 1.1, 
    maxBalloons: 10,
    minBalloons: 5,
    theme: 'Desert Adventure', 
    background: require('../assets/images/backgrounds/digital-art-southwest-landscape.jpg'),
    description: 'Southwest canyon views',
    difficulty: 'Scenic',
    emoji: '🏜️'
  },
  3: { 
    spawnInterval: 1700, 
    balloonSpeed: 1.0, 
    maxBalloons: 10,
    minBalloons: 5,
    theme: 'Castle Lake',
    background: require('../assets/images/backgrounds/castle-by-lake.jpg'),
    description: 'Majestic castle by tranquil waters',
    difficulty: 'Peaceful',
    emoji: '🏰'
  },
  4: { 
    spawnInterval: 1500, 
    balloonSpeed: 1.2, 
    maxBalloons: 10,
    minBalloons: 5,
    theme: 'Starry Night',
    background: require('../assets/images/backgrounds/starry.jpg'),
    description: 'Under the cosmic starlight',
    difficulty: 'Dreamy',
    emoji: '✨'
  },
};

export type LevelConfigType = typeof LEVEL_CONFIGS[keyof typeof LEVEL_CONFIGS];

// Game mode configurations
export const GAME_MODE_CONFIGS = {
  free: {
    name: 'Free Mode',
    description: 'Relaxing endless gameplay with bonus balloons',
    icon: '🎈',
    hasTimer: false,
    bonusBalloonMilestones: [25, 50, 75, 100], // Every 25 balloons
    bonusBalloonSizes: {
      25: 2, // 2x larger
      50: 2, // 2x larger  
      75: 2, // 2x larger
      100: 4, // 4x larger
    }
  },
  competitive: {
    name: 'Competitive Mode', 
    description: 'Timed challenge with leaderboards',
    icon: '⏱️',
    hasTimer: true,
    gameDuration: 60, // 60 seconds
    bonusBalloonMilestones: [], // No bonus balloons in competitive
    bonusBalloonSizes: {}
  }
};

export type GameModeConfigType = typeof GAME_MODE_CONFIGS[keyof typeof GAME_MODE_CONFIGS];
