const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add resolver for React Native Web compatibility and React hooks
config.resolver.alias = {
  ...config.resolver.alias,
  // Fix for useInsertionEffect compatibility
  'react/jsx-runtime': 'react/jsx-runtime',
  'react/jsx-dev-runtime': 'react/jsx-dev-runtime',
};

// Add platform extensions for better compatibility
config.resolver.platforms = ['native', 'android', 'ios', 'web'];

// Transformer configuration
config.transformer = {
  ...config.transformer,
  assetPlugins: ['expo-asset/tools/hashAssetFiles'],
};


module.exports = config;
