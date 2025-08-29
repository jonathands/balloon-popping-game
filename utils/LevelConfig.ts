// Themed view configurations - different scenic experiences
export const LEVEL_CONFIGS = {
  1: { 
    spawnInterval: 1800, 
    balloonSpeed: 1.0, 
    maxBalloons: 50,
    theme: 'Sky Paradise',
    background: require('../assets/images/backgrounds/white-fluffy-clouds.jpg'),
    description: 'Peaceful clouds above',
    difficulty: 'Relaxing',
    emoji: '☁️'
  },
  2: { 
    spawnInterval: 1600, 
    balloonSpeed: 1.1, 
    maxBalloons: 50,
    theme: 'Desert Adventure', 
    background: require('../assets/images/backgrounds/digital-art-southwest-landscape.jpg'),
    description: 'Southwest canyon views',
    difficulty: 'Scenic',
    emoji: '🏜️'
  },
  3: { 
    spawnInterval: 1700, 
    balloonSpeed: 1.0, 
    maxBalloons: 50,
    theme: 'Castle Lake',
    background: require('../assets/images/backgrounds/castle-by-lake.jpg'),
    description: 'Majestic castle by tranquil waters',
    difficulty: 'Peaceful',
    emoji: '🏰'
  },
  4: { 
    spawnInterval: 1500, 
    balloonSpeed: 1.2, 
    maxBalloons: 50,
    theme: 'Starry Night',
    background: require('../assets/images/backgrounds/starry.jpg'),
    description: 'Under the cosmic starlight',
    difficulty: 'Dreamy',
    emoji: '✨'
  },
};

export type LevelConfigType = typeof LEVEL_CONFIGS[keyof typeof LEVEL_CONFIGS];
