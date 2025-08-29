import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { useSettings } from '../contexts/SettingsContext';

const { width, height } = Dimensions.get('window');

type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;
type SettingsScreenRouteProp = RouteProp<RootStackParamList, 'Settings'>;

type Props = {
  navigation: SettingsScreenNavigationProp;
  route: SettingsScreenRouteProp;
};

export default function SettingsScreen({ navigation }: Props) {
  const { 
    speedMultiplier, 
    setSpeedMultiplier, 
    getSpeedLabel, 
    debugMode, 
    setDebugMode,
    balloonSet,
    setBalloonSet,
    getBalloonSetLabel
  } = useSettings();

  // Back arrow SVG
  const backArrowSvg = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.42-1.41L7.83 13H20v-2z" 
            fill="white" stroke="none"/>
    </svg>
  `;

  const speedPresets = [
    { label: 'Very Slow', value: 0.5 },
    { label: 'Slow', value: 0.75 },
    { label: 'Normal', value: 1.0 },
    { label: 'Fast', value: 1.25 },
    { label: 'Very Fast', value: 1.5 },
    { label: 'Ultra Fast', value: 2.0 },
  ];

  const balloonSetOptions = [
    { label: 'Default', value: 'default' as const },
    { label: 'SVG Collection', value: 'svg' as const },
  ];

  return (
    <ImageBackground
      source={require('../assets/images/backgrounds/white-fluffy-clouds.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <SvgXml xml={backArrowSvg} width={20} height={20} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Settings Content */}
      <View style={styles.content}>
        <View style={styles.settingsCard}>
          <Text style={styles.settingTitle}>Balloon Speed</Text>
          <Text style={styles.currentSpeed}>{getSpeedLabel(speedMultiplier)}</Text>
          
          {/* Speed Presets */}
          <View style={styles.presetsContainer}>
            {speedPresets.map((preset) => (
              <TouchableOpacity
                key={preset.value}
                style={[
                  styles.presetButton,
                  speedMultiplier === preset.value && styles.presetButtonActive
                ]}
                onPress={() => setSpeedMultiplier(preset.value)}
              >
                <Text style={[
                  styles.presetButtonText,
                  speedMultiplier === preset.value && styles.presetButtonTextActive
                ]}>
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.multiplierDisplay}>
            Current: {speedMultiplier.toFixed(1)}x
          </Text>
        </View>

        {/* Balloon Set Section */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingTitle}>Balloon Set</Text>
          <Text style={styles.currentSpeed}>{getBalloonSetLabel(balloonSet)}</Text>
          
          <View style={styles.presetsContainer}>
            {balloonSetOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.presetButton,
                  balloonSet === option.value && styles.presetButtonActive
                ]}
                onPress={() => setBalloonSet(option.value)}
              >
                <Text style={[
                  styles.presetButtonText,
                  balloonSet === option.value && styles.presetButtonTextActive
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.balloonSetDescription}>
            {balloonSet === 'default' 
              ? 'Classic colored balloons with smooth animations' 
              : 'Beautiful SVG balloons loaded from asset files'
            }
          </Text>
        </View>

        {/* Debug Mode Section */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingTitle}>Debug Mode</Text>
          <Text style={styles.debugSubtitle}>Show development counters in game</Text>
          
          <TouchableOpacity 
            style={[styles.toggleButton, debugMode && styles.toggleButtonActive]} 
            onPress={() => setDebugMode(!debugMode)}
          >
            <View style={[styles.toggleIndicator, debugMode && styles.toggleIndicatorActive]} />
            <Text style={[styles.toggleText, debugMode && styles.toggleTextActive]}>
              {debugMode ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.debugDescription}>
            {debugMode ? 'Debug counters are visible' : 'Debug counters are hidden'}
          </Text>
        </View>

        <Text style={styles.description}>
          Adjust balloon speed to match your preference. Slower speeds give you more time to pop balloons, while faster speeds provide a greater challenge.
        </Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  settingsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 30,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  settingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 10,
  },
  currentSpeed: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4ECDC4',
    textAlign: 'center',
    marginBottom: 30,
  },
  presetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 30,
  },
  presetButton: {
    backgroundColor: 'rgba(189, 195, 199, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetButtonActive: {
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    borderColor: '#4ECDC4',
  },
  presetButtonText: {
    color: '#2C3E50',
    fontSize: 14,
    fontWeight: '600',
  },
  presetButtonTextActive: {
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  multiplierDisplay: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4ECDC4',
  },
  debugSubtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(189, 195, 199, 0.3)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  toggleButtonActive: {
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    borderColor: '#4ECDC4',
  },
  toggleIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#BDC3C7',
    marginRight: 10,
  },
  toggleIndicatorActive: {
    backgroundColor: '#4ECDC4',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  toggleTextActive: {
    color: '#4ECDC4',
  },
  debugDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  balloonSetDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 15,
  },
  description: {
    fontSize: 14,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 20,
    borderRadius: 15,
    fontStyle: 'italic',
  },
});
