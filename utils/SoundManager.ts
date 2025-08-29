import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

// Import all pop sound files
const POP_SOUNDS = [
  require('../assets/sounds/pop1.mp3'),
  require('../assets/sounds/pop2.mp3'),
  require('../assets/sounds/pop3.mp3'),
  require('../assets/sounds/pop4.mp3'),
  require('../assets/sounds/pop5.mp3'),
  require('../assets/sounds/pop6.mp3'),
  require('../assets/sounds/pop7.mp3'),
  require('../assets/sounds/pop8.mp3'),
  require('../assets/sounds/pop9.mp3'),
  require('../assets/sounds/pop10.mp3'),
];

class SoundManager {
  private initialized = false;
  private soundObjects: Audio.Sound[] = [];
  private currentSoundIndex = 0;

  async initialize() {
    if (this.initialized) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Pre-load all pop sounds for better performance
      for (let i = 0; i < POP_SOUNDS.length; i++) {
        try {
          const { sound } = await Audio.Sound.createAsync(POP_SOUNDS[i], {
            shouldPlay: false,
            volume: 0.7,
            rate: 1.0,
          });
          this.soundObjects.push(sound);
        } catch (error) {
          console.log(`Error loading pop sound ${i + 1}:`, error);
        }
      }

      this.initialized = true;
      console.log(`SoundManager initialized with ${this.soundObjects.length} pop sounds`);
    } catch (error) {
      console.log('Error initializing sound:', error);
    }
  }

  async playPopSound(balloonSize?: number) {
    try {
      // Use haptic feedback for tactile response
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Play a sound based on balloon size if provided, otherwise random
      if (this.initialized && this.soundObjects.length > 0) {
        if (balloonSize) {
          await this.playSizeBasedPopSound(balloonSize);
        } else {
          await this.playRandomPopSound();
        }
      }
    } catch (error) {
      console.log('Error playing pop sound:', error);
    }
  }

  private async playRandomPopSound() {
    try {
      // Select a random pop sound
      const randomIndex = Math.floor(Math.random() * this.soundObjects.length);
      const selectedSound = this.soundObjects[randomIndex];
      
      if (selectedSound) {
        await this.playSound(selectedSound);
      }
    } catch (error) {
      console.log('Error playing random pop sound:', error);
    }
  }

  private async playSizeBasedPopSound(balloonSize: number) {
    try {
      // Map balloon size to sound index
      // Smaller balloons (60-70) -> higher pitched sounds (pop1-pop4)
      // Medium balloons (70-85) -> medium pitched sounds (pop4-pop7)
      // Larger balloons (85-100) -> deeper sounds (pop7-pop10)
      
      let soundIndex: number;
      
      if (balloonSize <= 70) {
        // Small balloons: pop1-pop4 (indices 0-3)
        soundIndex = Math.floor(Math.random() * 4);
      } else if (balloonSize <= 85) {
        // Medium balloons: pop4-pop7 (indices 3-6)
        soundIndex = 3 + Math.floor(Math.random() * 4);
      } else {
        // Large balloons: pop7-pop10 (indices 6-9)
        soundIndex = 6 + Math.floor(Math.random() * 4);
      }
      
      // Ensure we don't go out of bounds
      soundIndex = Math.min(soundIndex, this.soundObjects.length - 1);
      
      const selectedSound = this.soundObjects[soundIndex];
      if (selectedSound) {
        await this.playSound(selectedSound);
      }
    } catch (error) {
      console.log('Error playing size-based pop sound:', error);
    }
  }

  private async playSound(sound: Audio.Sound) {
    try {
      // Check if the sound is currently playing
      const status = await sound.getStatusAsync();
      
      if (status.isLoaded) {
        // Stop the sound if it's currently playing (for rapid taps)
        if (status.isPlaying) {
          await sound.stopAsync();
        }
        
        // Reset position and play
        await sound.setPositionAsync(0);
        await sound.playAsync();
      }
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  }

  // Method to play a specific pop sound (1-10)
  async playSpecificPopSound(soundNumber: number) {
    try {
      if (!this.initialized || soundNumber < 1 || soundNumber > 10) {
        return;
      }
      
      const soundIndex = soundNumber - 1;
      if (this.soundObjects[soundIndex]) {
        const sound = this.soundObjects[soundIndex];
        const status = await sound.getStatusAsync();
        
        if (status.isLoaded) {
          if (status.isPlaying) {
            await sound.stopAsync();
          }
          await sound.setPositionAsync(0);
          await sound.playAsync();
        }
      }
    } catch (error) {
      console.log(`Error playing pop sound ${soundNumber}:`, error);
    }
  }

  async cleanup() {
    try {
      // Unload all sound objects
      for (const sound of this.soundObjects) {
        try {
          await sound.unloadAsync();
        } catch (error) {
          console.log('Error unloading sound:', error);
        }
      }
      
      this.soundObjects = [];
      this.initialized = false;
      this.currentSoundIndex = 0;
    } catch (error) {
      console.log('Error during cleanup:', error);
    }
  }
}

export default new SoundManager();
