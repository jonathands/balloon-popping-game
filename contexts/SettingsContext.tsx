import React, { createContext, useContext, useState, ReactNode } from 'react';

export type BalloonSet = 'default' | 'svg';

export interface SettingsContextType {
  speedMultiplier: number;
  setSpeedMultiplier: (multiplier: number) => void;
  getSpeedLabel: (multiplier: number) => string;
  debugMode: boolean;
  setDebugMode: (enabled: boolean) => void;
  balloonSet: BalloonSet;
  setBalloonSet: (set: BalloonSet) => void;
  getBalloonSetLabel: (set: BalloonSet) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0); // Default normal speed
  const [debugMode, setDebugMode] = useState(false); // Default debug mode off
  const [balloonSet, setBalloonSet] = useState<BalloonSet>('default'); // Default balloon set

  const getSpeedLabel = (multiplier: number): string => {
    if (multiplier <= 0.5) return 'Very Slow';
    if (multiplier <= 0.75) return 'Slow';
    if (multiplier <= 1.0) return 'Normal';
    if (multiplier <= 1.25) return 'Fast';
    if (multiplier <= 1.5) return 'Very Fast';
    return 'Ultra Fast';
  };

  const getBalloonSetLabel = (set: BalloonSet): string => {
    switch (set) {
      case 'default':
        return 'Default Balloons';
      case 'svg':
        return 'SVG Collection';
      default:
        return 'Default Balloons';
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        speedMultiplier,
        setSpeedMultiplier,
        getSpeedLabel,
        debugMode,
        setDebugMode,
        balloonSet,
        setBalloonSet,
        getBalloonSetLabel,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
