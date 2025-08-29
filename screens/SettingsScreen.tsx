import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { RootStackParamList } from '../App';
import { useSettings } from '../contexts/SettingsContext';

const { width, height } = Dimensions.get('window');

type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;
type SettingsScreenRouteProp = RouteProp<RootStackParamList, 'Settings'>;

type Props = {
  navigation: SettingsScreenNavigationProp;
  route: SettingsScreenRouteProp;
};

type TabType = 'game' | 'debug' | 'about';

export default function SettingsScreen({ navigation }: Props) {
  const { 
    speedMultiplier, 
    setSpeedMultiplier, 
    getSpeedLabel, 
    debugMode, 
    setDebugMode,
  } = useSettings();

  const [activeTab, setActiveTab] = useState<TabType>('game');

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

  const tabs = [
    { id: 'game' as TabType, label: 'Game', icon: '🎮' },
    { id: 'debug' as TabType, label: 'Debug', icon: '🛠️' },
    { id: 'about' as TabType, label: 'About', icon: 'ℹ️' },
  ];

  const renderGameSettings = () => (
    <>
      {/* Balloon Speed Section */}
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

    </>
  );

  const renderDebugSettings = () => (
    <>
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

      {/* Debug Info */}
      <View style={styles.settingsCard}>
        <Text style={styles.settingTitle}>Debug Features</Text>
        <Text style={styles.debugDescription}>
          When enabled, you'll see:
        </Text>
        <Text style={styles.debugFeatureText}>📊 Total balloons spawned</Text>
        <Text style={styles.debugFeatureText}>🎯 Active/Max balloons count</Text>
        <Text style={styles.debugFeatureText}>⚡ Performance metrics</Text>
      </View>
    </>
  );

  const renderAbout = () => (
    <>
      {/* Game Info */}
      <View style={styles.settingsCard}>
        <Text style={styles.settingTitle}>Balloon Saloon</Text>
        <Text style={styles.aboutText}>
          A fun and challenging balloon popping game with multiple levels and customizable settings.
        </Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version:</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Levels:</Text>
          <Text style={styles.infoValue}>4 Different Themes</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Balloon Sets:</Text>
          <Text style={styles.infoValue}>Default + SVG Collection</Text>
        </View>
      </View>

      {/* How to Play */}
      <View style={styles.settingsCard}>
        <Text style={styles.settingTitle}>How to Play</Text>
        <Text style={styles.instructionText}>🎈 Tap balloons to pop them</Text>
        <Text style={styles.instructionText}>⚡ Faster speeds = more challenge</Text>
        <Text style={styles.instructionText}>🎯 Different themes & backgrounds</Text>
        <Text style={styles.instructionText}>🎨 Choose your balloon style</Text>
      </View>
    </>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'game':
        return renderGameSettings();
      case 'debug':
        return renderDebugSettings();
      case 'about':
        return renderAbout();
      default:
        return renderGameSettings();
    }
  };

  return (
    <ImageBackground
      source={require('../assets/images/appbg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar hidden />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <SvgXml xml={backArrowSvg} width={20} height={20} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabButton,
              activeTab === tab.id && styles.tabButtonActive
            ]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[
              styles.tabText,
              activeTab === tab.id && styles.tabTextActive
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Settings Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>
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
    paddingTop: 40,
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
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  tabButtonActive: {
    backgroundColor: '#4ECDC4',
    shadowColor: '#4ECDC4',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E50',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  debugFeatureText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'left',
    marginVertical: 2,
  },
  aboutText: {
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  infoValue: {
    fontSize: 16,
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  instructionText: {
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'left',
    marginVertical: 4,
    lineHeight: 22,
  },
});
