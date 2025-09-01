import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import PagerView from 'react-native-pager-view';
import { SvgXml } from 'react-native-svg';
import { RootStackParamList } from '../App';
import { LEVEL_CONFIGS, GAME_MODE_CONFIGS, GameMode } from '../utils/LevelConfig';
import SoundManager from '../utils/SoundManager';

type MenuScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Menu'
>;

type Props = {
  navigation: MenuScreenNavigationProp;
};

const { width, height } = Dimensions.get('window');

// Get all themed views from the shared configuration
const views = Object.entries(LEVEL_CONFIGS)
  .map(([key, config]) => ({
    id: parseInt(key),
    name: config.difficulty,
    theme: config.theme,
    description: config.description,
    emoji: config.emoji,
    background: config.background,
  }));

const ITEM_WIDTH = width * 0.8;
const ITEM_SPACING = 0; // No spacing for single card view

export default function MenuScreen({ navigation }: Props) {
  const [selectedViewIndex, setSelectedViewIndex] = useState(0);
  const [selectedMode, setSelectedMode] = useState<GameMode>('free');
  const [iconTapCount, setIconTapCount] = useState(0);
  const [iconVisible, setIconVisible] = useState(true);
  const pagerRef = useRef<PagerView>(null);
  const tapTimer = useRef<NodeJS.Timeout | null>(null);
  const iconFloatAnim = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(1)).current;
  const iconRotateAnim = useRef(new Animated.Value(0)).current;
  const iconPopAnim = useRef(new Animated.Value(1)).current;
  const titleShimmerAnim = useRef(new Animated.Value(0)).current;
  const titleScaleAnim = useRef(new Animated.Value(1)).current;

  // SVG Icons
  const cogIcon = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g>
        <path d="M12 14.93C11.4205 14.93 10.854 14.7582 10.3722 14.4362C9.89035 14.1143 9.51481 13.6567 9.29304 13.1213C9.07128 12.5859 9.01325 11.9968 9.12631 11.4284C9.23936 10.86 9.51842 10.338 9.92819 9.92819C10.338 9.51842 10.86 9.23936 11.4284 9.12631C11.9968 9.01325 12.5859 9.07128 13.1213 9.29304C13.6567 9.51481 14.1143 9.89035 14.4362 10.3722C14.7582 10.854 14.93 11.4205 14.93 12C14.93 12.7771 14.6213 13.5224 14.0718 14.0718C13.5224 14.6213 12.7771 14.93 12 14.93ZM12 10.57C11.7172 10.57 11.4407 10.6539 11.2055 10.811C10.9704 10.9681 10.7871 11.1915 10.6789 11.4528C10.5706 11.7141 10.5423 12.0016 10.5975 12.279C10.6527 12.5564 10.7889 12.8112 10.9888 13.0112C11.1888 13.2112 11.4436 13.3474 11.721 13.4025C11.9984 13.4577 12.2859 13.4294 12.5472 13.3212C12.8085 13.2129 13.0319 13.0296 13.189 12.7945C13.3461 12.5593 13.43 12.2828 13.43 12C13.43 11.6207 13.2793 11.257 13.0112 10.9888C12.743 10.7207 12.3793 10.57 12 10.57Z" fill="white"/>
        <path d="M12.06 20.75C11.7676 20.7487 11.4784 20.6896 11.2089 20.5762C10.9394 20.4628 10.6949 20.2973 10.4896 20.0892C10.2842 19.881 10.122 19.6344 10.0123 19.3634C9.90252 19.0924 9.84737 18.8024 9.85001 18.51C9.84606 18.4198 9.81676 18.3326 9.76546 18.2583C9.71416 18.184 9.64295 18.1257 9.56001 18.09C9.46824 18.0479 9.36604 18.034 9.26634 18.05C9.16665 18.066 9.07396 18.1112 9.00001 18.18C8.58482 18.592 8.02493 18.8253 7.44001 18.83C6.8514 18.8338 6.28454 18.6077 5.86001 18.2C5.6538 17.9938 5.49022 17.7491 5.37861 17.4797C5.26701 17.2103 5.20956 16.9216 5.20956 16.63C5.20956 16.3384 5.26701 16.0497 5.37861 15.7803C5.49022 15.5109 5.6538 15.2662 5.86001 15.06C5.93053 14.9957 5.98119 14.9126 6.006 14.8205C6.0308 14.7283 6.02873 14.631 6.00001 14.54C5.95128 14.4556 5.88137 14.3854 5.79719 14.3363C5.71301 14.2872 5.61747 14.2609 5.52001 14.26C4.93163 14.2577 4.36714 14.027 3.94554 13.6166C3.52393 13.2062 3.27815 12.6481 3.26001 12.06C3.26132 11.7685 3.32004 11.48 3.43282 11.2112C3.5456 10.9424 3.71022 10.6984 3.9173 10.4931C4.12437 10.2879 4.36984 10.1255 4.63969 10.0152C4.90953 9.9048 5.19847 9.84868 5.49001 9.85C5.5802 9.84605 5.66746 9.81675 5.74175 9.76545C5.81604 9.71415 5.87436 9.64294 5.91001 9.56C5.95213 9.46823 5.96606 9.36603 5.95004 9.26633C5.93402 9.16664 5.88876 9.07395 5.82001 9C5.40797 8.58481 5.17468 8.02492 5.17001 7.44C5.1649 7.14801 5.21797 6.85792 5.32613 6.58665C5.4343 6.31538 5.59539 6.06836 5.80001 5.86C6.00616 5.65379 6.25092 5.49021 6.52031 5.3786C6.78969 5.267 7.07842 5.20955 7.37001 5.20955C7.6616 5.20955 7.95033 5.267 8.21971 5.3786C8.4891 5.49021 8.73385 5.65379 8.94001 5.86C9.01201 5.9285 9.10041 5.97735 9.19672 6.00187C9.29303 6.02638 9.39402 6.02574 9.49001 6C9.57752 5.95207 9.65169 5.88308 9.70582 5.79927C9.75995 5.71546 9.79232 5.61947 9.80001 5.52C9.79973 4.92989 10.0293 4.36287 10.4399 3.93912C10.8506 3.51537 11.4102 3.2682 12 3.25C12.2915 3.25261 12.5797 3.31263 12.8481 3.42662C13.1164 3.5406 13.3597 3.70633 13.564 3.91434C13.7682 4.12234 13.9296 4.36855 14.0387 4.63891C14.1478 4.90926 14.2026 5.19846 14.2 5.49C14.2038 5.5815 14.2317 5.67038 14.2809 5.74764C14.33 5.8249 14.3987 5.88781 14.48 5.93C14.5683 5.96241 14.6639 5.96927 14.7558 5.94982C14.8478 5.93036 14.9324 5.88537 15 5.82C15.4152 5.40796 15.9751 5.17467 16.56 5.17C16.8525 5.16083 17.1438 5.21204 17.4156 5.32044C17.6875 5.42883 17.9341 5.59208 18.14 5.8C18.3462 6.00615 18.5098 6.25091 18.6214 6.5203C18.733 6.78968 18.7905 7.07841 18.7905 7.37C18.7905 7.66159 18.733 7.95032 18.6214 8.2197C18.5098 8.48909 18.3462 8.73385 18.14 8.94C18.0767 9.01489 18.0333 9.10463 18.0141 9.20082C17.9949 9.29701 18.0003 9.3965 18.03 9.49C18.0779 9.57751 18.1469 9.65168 18.2307 9.70581C18.3145 9.75994 18.4105 9.79231 18.51 9.8C19.0949 9.80745 19.6544 10.0404 20.0717 10.4503C20.489 10.8602 20.732 11.4153 20.75 12C20.7474 12.2915 20.6874 12.5797 20.5734 12.848C20.4594 13.1164 20.2937 13.3597 20.0857 13.5639C19.8777 13.7682 19.6315 13.9296 19.3611 14.0387C19.0907 14.1478 18.8015 14.2026 18.51 14.2C18.4185 14.2038 18.3296 14.2317 18.2524 14.2809C18.1751 14.33 18.1122 14.3987 18.07 14.48C18.0376 14.5683 18.0307 14.6638 18.0502 14.7558C18.0696 14.8478 18.1146 14.9324 18.18 15C18.5921 15.4152 18.8253 15.9751 18.83 16.56C18.8351 16.852 18.782 17.1421 18.6739 17.4133C18.5657 17.6846 18.4046 17.9316 18.2 18.14C17.9939 18.3462 17.7491 18.5098 17.4797 18.6214C17.2103 18.733 16.9216 18.7904 16.63 18.7904C16.3384 18.7904 16.0497 18.733 15.7803 18.6214C15.5109 18.5098 15.2662 18.3462 15.06 18.14C14.9924 18.0746 14.9078 18.0296 14.8158 18.0102C14.7239 17.9907 14.6283 17.9976 14.54 18.03C14.4556 18.0787 14.3854 18.1486 14.3363 18.2328C14.2872 18.317 14.2609 18.4125 14.26 18.51C14.2526 19.0949 14.0196 19.6544 13.6097 20.0717C13.1998 20.489 12.6447 20.732 12.06 20.75ZM9.35001 16.54C9.61524 16.5369 9.87797 16.5915 10.12 16.7C10.4772 16.8489 10.7835 17.0982 11.0018 17.4177C11.2202 17.7372 11.3411 18.1131 11.35 18.5C11.3472 18.6929 11.4199 18.8792 11.5525 19.0193C11.6852 19.1594 11.8673 19.2422 12.06 19.25C12.2527 19.2348 12.4324 19.1466 12.5625 19.0036C12.6925 18.8605 12.7632 18.6733 12.76 18.48C12.7624 18.0918 12.8744 17.7121 13.0832 17.3848C13.292 17.0575 13.589 16.7958 13.94 16.63C14.3052 16.4781 14.7072 16.4379 15.0952 16.5144C15.4832 16.5909 15.8399 16.7808 16.12 17.06C16.2526 17.1926 16.4325 17.2671 16.62 17.2671C16.8075 17.2671 16.9874 17.1926 17.12 17.06C17.2526 16.9274 17.3271 16.7475 17.3271 16.56C17.3271 16.3725 17.2526 16.1926 17.12 16.06C16.8425 15.7788 16.6545 15.4216 16.5798 15.0336C16.505 14.6456 16.5469 14.2442 16.7 13.88C16.8577 13.5291 17.1133 13.2311 17.4362 13.0218C17.759 12.8126 18.1353 12.7008 18.52 12.7C18.7103 12.7028 18.8941 12.6311 19.0323 12.5004C19.1705 12.3696 19.2522 12.1901 19.26 12C19.2472 11.8064 19.1597 11.6253 19.0162 11.4947C18.8726 11.3642 18.684 11.2944 18.49 11.3C18.0986 11.2894 17.7179 11.1695 17.391 10.9539C17.0641 10.7383 16.804 10.4356 16.64 10.08C16.4903 9.71114 16.4513 9.30669 16.5277 8.91602C16.604 8.52535 16.7925 8.16536 17.07 7.88C17.1357 7.81434 17.1878 7.73639 17.2233 7.6506C17.2588 7.56481 17.2771 7.47286 17.2771 7.38C17.2771 7.28714 17.2588 7.19519 17.2233 7.1094C17.1878 7.02361 17.1357 6.94566 17.07 6.88C17.0043 6.81434 16.9264 6.76225 16.8406 6.72672C16.7548 6.69118 16.6629 6.67289 16.57 6.67289C16.4772 6.67289 16.3852 6.69118 16.2994 6.72672C16.2136 6.76225 16.1357 6.81434 16.07 6.88C15.7889 7.14113 15.4385 7.31587 15.0608 7.38337C14.6831 7.45088 14.2939 7.4083 13.9397 7.26072C13.5855 7.11314 13.2812 6.86679 13.0632 6.55105C12.8452 6.2353 12.7226 5.86351 12.71 5.48C12.7128 5.28976 12.6412 5.10595 12.5104 4.96773C12.3797 4.82951 12.2001 4.7478 12.01 4.74C11.8164 4.75286 11.6353 4.84026 11.5047 4.98385C11.3742 5.12744 11.3044 5.31603 11.31 5.51C11.2994 5.90145 11.1795 6.28212 10.9639 6.60903C10.7483 6.93593 10.4456 7.19605 10.09 7.36C9.72115 7.50966 9.3167 7.54869 8.92603 7.47233C8.53536 7.39598 8.17537 7.20753 7.89001 6.93C7.82435 6.86434 7.7464 6.81225 7.66061 6.77672C7.57482 6.74118 7.48287 6.72289 7.39001 6.72289C7.29715 6.72289 7.2052 6.74118 7.11941 6.77672C7.03362 6.81225 6.95567 6.86434 6.89001 6.93C6.82435 6.99566 6.77226 7.07361 6.73673 7.1594C6.70119 7.24519 6.6829 7.33714 6.6829 7.43C6.6829 7.52286 6.70119 7.61481 6.73673 7.7006C6.77226 7.78639 6.82435 7.86434 6.89001 7.93C7.16585 8.21235 7.35197 8.57002 7.42493 8.95795C7.49789 9.34588 7.45443 9.74673 7.30001 10.11C7.15113 10.4672 6.90183 10.7735 6.58234 10.9918C6.26284 11.2101 5.88687 11.3311 5.50001 11.34C5.30712 11.3372 5.12077 11.4099 4.98067 11.5425C4.84058 11.6752 4.75781 11.8572 4.75001 12.05C4.76525 12.2427 4.85336 12.4224 4.99641 12.5525C5.13947 12.6825 5.3267 12.7531 5.52001 12.75C5.90823 12.7524 6.28788 12.8644 6.6152 13.0732C6.94251 13.282 7.20417 13.579 7.37001 13.93C7.52192 14.2952 7.56215 14.6972 7.48561 15.0852C7.40907 15.4732 7.2192 15.8299 6.94001 16.11C6.87435 16.1757 6.82226 16.2536 6.78673 16.3394C6.75119 16.4252 6.7329 16.5171 6.7329 16.61C6.7329 16.7029 6.75119 16.7948 6.78673 16.8806C6.82226 16.9664 6.87435 17.0443 6.94001 17.11C7.00567 17.1757 7.08362 17.2277 7.16941 17.2633C7.2552 17.2988 7.34715 17.3171 7.44001 17.3171C7.53287 17.3171 7.62482 17.2988 7.71061 17.2633C7.7964 17.2277 7.87435 17.1757 7.94001 17.11C8.3201 16.7471 8.82451 16.5432 9.35001 16.54Z" fill="white"/>
      </g>
    </svg>
  `;

  const leftArrow = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41Z" 
            fill="black" stroke="none"/>
    </svg>
  `;

  const rightArrow = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.59 16.59L13.17 12L8.59 7.41L10 6l6 6-6 6-1.41-1.41Z" 
            fill="black" stroke="none"/>
    </svg>
  `;

  const handleStartGame = (viewId: number, mode: 'free' | 'competitive' = 'free') => {
    navigation.navigate('Game', { level: viewId, mode });
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleViewPress = (index: number, viewId: number) => {
    // Just select the view, don't start game yet
    setSelectedViewIndex(index);
    if (pagerRef.current) {
      pagerRef.current.setPage(index);
    }
  };
  
  const handleStartButtonPress = () => {
    const selectedView = views[selectedViewIndex];
    handleStartGame(selectedView.id, selectedMode);
  };

  // Initialize SoundManager when component mounts
  useEffect(() => {
    SoundManager.initialize();
    
    return () => {
      if (tapTimer.current) {
        clearTimeout(tapTimer.current);
      }
    };
  }, []);

  // Triple-tap handler for app icon
  const handleIconTap = async () => {
    const newTapCount = iconTapCount + 1;
    setIconTapCount(newTapCount);
    
    // Clear existing timer
    if (tapTimer.current) {
      clearTimeout(tapTimer.current);
    }
    
    // If we've reached 3 taps, play sound and hide icon
    if (newTapCount === 3) {
      // Reset tap count immediately
      setIconTapCount(0);
      
      // Play random pop sound
      try {
        await SoundManager.playPopSound();
      } catch (error) {
        console.log('Error playing pop sound:', error);
      }
      
      // Start pop animation
      Animated.sequence([
        Animated.timing(iconPopAnim, {
          toValue: 1.5,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(iconPopAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Reset animation value and show icon again after 3 seconds
        setTimeout(() => {
          // Start the pop-in animation
          iconPopAnim.setValue(0);
          setIconVisible(true);
          
          // Animate the icon growing back from the middle
          Animated.sequence([
            Animated.timing(iconPopAnim, {
              toValue: 1.2,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(iconPopAnim, {
              toValue: 1,
              duration: 150,
              useNativeDriver: true,
            }),
          ]).start();
        }, 3000);
      });
    } else {
      // Set a timer to reset tap count after 1 second if no more taps
      tapTimer.current = setTimeout(() => {
        setIconTapCount(0);
      }, 1000);
    }
  };

  // App icon animation effect
  useEffect(() => {
    const startFloatingAnimation = () => {
      // Floating up and down animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconFloatAnim, {
            toValue: -10,
            duration: 2500,
            useNativeDriver: true,
          }),
          Animated.timing(iconFloatAnim, {
            toValue: 0,
            duration: 2500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Gentle scale pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconScaleAnim, {
            toValue: 1.08,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(iconScaleAnim, {
            toValue: 1,
            duration: 1800,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Gentle swivel rotation animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconRotateAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(iconRotateAnim, {
            toValue: -1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(iconRotateAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Title shimmer animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(titleShimmerAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(titleShimmerAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Title gentle scale animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(titleScaleAnim, {
            toValue: 1.02,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(titleScaleAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    // Start animation after a small delay
    const timer = setTimeout(startFloatingAnimation, 500);
    
    return () => clearTimeout(timer);
  }, [iconFloatAnim, iconScaleAnim, iconRotateAnim, titleShimmerAnim, titleScaleAnim]);

  const animateToIndex = (index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, views.length - 1));
    if (clampedIndex !== selectedViewIndex) {
      setSelectedViewIndex(clampedIndex);
      pagerRef.current?.setPage(clampedIndex);
    }
  };

  const onPageSelected = (event: any) => {
    setSelectedViewIndex(event.nativeEvent.position);
  };

  return (
    <ImageBackground
      source={require('../assets/images/appbg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar hidden />
      
      {/* Settings Button - Top Right */}
      <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
        <SvgXml xml={cogIcon} width={24} height={24} />
      </TouchableOpacity>
      
      {/* Title */}
      <View style={styles.titleContainer}>
        <View style={styles.iconContainerSpace}>
          {iconVisible && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleIconTap}
              style={styles.iconTouchableContainer}
            >
              <Animated.View
                style={[
                  styles.animatedIconContainer,
                  {
                    transform: [
                      { translateY: iconFloatAnim },
                      { scale: Animated.multiply(iconScaleAnim, iconPopAnim) },
                      { rotate: iconRotateAnim.interpolate({
                          inputRange: [-1, 0, 1],
                          outputRange: ['-8deg', '0deg', '8deg']
                        })
                      }
                    ]
                  }
                ]}
              >
                <Image 
                  source={require('../assets/images/icon.png')} 
                  style={styles.appIcon}
                  resizeMode="contain"
                />
              </Animated.View>
            </TouchableOpacity>
          )}
        </View>
        <Animated.View
          style={{
            transform: [{ scale: titleScaleAnim }],
            opacity: titleShimmerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.85, 1]
            })
          }}
        >
          <Text style={styles.subtitle}>Ballon Saloon</Text>
        </Animated.View>
        <Text style={styles.description}>Tap the balloons as they float by!</Text>
      </View>

      {/* Game Mode Selection */}
      <View style={styles.modeSelectionContainer}>
        <Text style={styles.modeTitle}>Game Mode:</Text>
        <View style={styles.modeButtons}>
          {Object.entries(GAME_MODE_CONFIGS).map(([key, config]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.modeButton,
                selectedMode === key && styles.selectedModeButton
              ]}
              onPress={() => setSelectedMode(key as GameMode)}
            >
              <Text style={styles.modeIcon}>{config.icon}</Text>
              <Text style={[
                styles.modeButtonText,
                selectedMode === key && styles.selectedModeButtonText
              ]}>
                {config.name}
              </Text>
              <Text style={[
                styles.modeDescription,
                selectedMode === key && styles.selectedModeDescription
              ]}>
                {config.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.carouselContainer}>
        <Text style={styles.levelsTitle}>Choose Your World:</Text>
        
        <View style={styles.navigationContainer}>
          {/* Left Arrow */}
          <TouchableOpacity 
            style={[styles.arrowButton, { opacity: selectedViewIndex === 0 ? 0.3 : 1 }]}
            onPress={() => selectedViewIndex > 0 && animateToIndex(selectedViewIndex - 1)}
            disabled={selectedViewIndex === 0}
          >
            <SvgXml xml={leftArrow} width={20} height={20} />
          </TouchableOpacity>
        
        {/* PagerView Carousel */}
        <PagerView
          ref={pagerRef}
          style={styles.carousel}
          initialPage={0}
          onPageSelected={onPageSelected}
          scrollEnabled={true}
        >
          {views.map((view, index) => (
            <View key={view.id} style={styles.carouselItem}>
              <TouchableOpacity
                style={[
                  styles.carouselItemContent,
                  selectedViewIndex === index && styles.selectedLevelCard
                ]}
                onPress={() => handleViewPress(index, view.id)}
                activeOpacity={0.8}
              >
                <ImageBackground
                  source={view.background}
                  style={styles.levelBackgroundImage}
                  resizeMode="cover"
                  imageStyle={styles.levelBackgroundImageStyle}
                >
                  <View style={styles.levelOverlay}>
                    <View style={styles.levelContent}>
                      <Text style={styles.levelEmoji}>{view.emoji}</Text>
                      <Text style={styles.levelName}>
                        {view.name}
                      </Text>
                      <Text style={[
                        styles.levelTheme
                      ]}>
                        {view.theme}
                      </Text>
                      <Text style={[
                        styles.levelDescription
                      ]}>
                        {view.description}
                      </Text>
                    </View>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            </View>
          ))}
        </PagerView>
        
        {/* Right Arrow */}
        <TouchableOpacity 
          style={[styles.arrowButton, { opacity: selectedViewIndex === views.length - 1 ? 0.3 : 1 }]}
          onPress={() => selectedViewIndex < views.length - 1 && animateToIndex(selectedViewIndex + 1)}
          disabled={selectedViewIndex === views.length - 1}
        >
          <SvgXml xml={rightArrow} width={20} height={20} />
        </TouchableOpacity>
        
        </View>
        
        {/* Start Button */}
        <TouchableOpacity style={styles.startButton} onPress={handleStartButtonPress}>
          <Text style={styles.startButtonText}>Start!</Text>
        </TouchableOpacity>


      </View>

    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB', // Sky blue background
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  animatedIconContainer: {
    marginBottom: 10,
  },
  iconTouchableContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerSpace: {
    height: 190, // 180px icon + 10px margin
    width: 180,
    position: 'relative',
    marginBottom: 10,
  },
  appIcon: {
    width: 180,
    height: 180,
  },
  subtitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: '#808080',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 10,
  },
  description: {
    fontSize: 18,
    color: '#2C3E50',
    textAlign: 'center',
  },
  levelsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    width: '100%',
    alignSelf: 'center',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  levelBackgroundImage: {
    width: '100%',
    minHeight: 96, 
    justifyContent: 'center',
  },
  levelBackgroundImageStyle: {
    borderRadius: 12,
  },
  levelOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 15,
    borderRadius: 12,
  },
  levelContent: {
    alignItems: 'center',
  },
  levelEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  levelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  levelTheme: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8E8E8',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    marginTop: 2,
  },
  levelDescription: {
    fontSize: 12,
    color: '#D5DBDB',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    marginTop: 2,
    fontStyle: 'italic',
  },
  levelSpeed: {
    fontSize: 12,
    color: '#95A5A6',
    fontStyle: 'italic',
    marginTop: 2,
  },
  selectedLevelSpeed: {
    color: '#FFE8E8',
  },
  settingsButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'transparent',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  settingsButtonText: {
    fontSize: 20,
    color: '#FFF',
    textAlign: 'center',
  },
  carouselContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  arrowButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 20,
  },
  carousel: {
    height: 144, // 20% taller than original 120
    width: width,
    flex: 1,
  },
  carouselItem: {
    width: width,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  carouselItemContent: {
    width: width/1.65,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
    alignItems: 'flex-start',

    shadowColor: '#aaa',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  modeSelectionContainer: {
    alignItems: 'center',
    marginBottom: 30,
    width: '100%',
  },
  modeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
    textShadowColor: '#FFF',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modeButtons: {
    flexDirection: 'row',
    gap: 15,
    justifyContent: 'center',
  },
  modeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    minWidth: 90,
  },
  selectedModeButton: {
    backgroundColor: 'rgba(135, 206, 235, 0.8)',
    borderColor: '#FFF',
  },
  modeIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  modeButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 2,
  },
  selectedModeButtonText: {
    color: '#FFF',
  },
  modeDescription: {
    fontSize: 8,
    color: '#666',
    textAlign: 'center',
    lineHeight: 10,
  },
  selectedModeDescription: {
    color: '#F0F8FF',
  },
  selectedLevelCard: {
    borderColor: '#FFD700',
    borderWidth: 4,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 12,
  },
  startButton: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
