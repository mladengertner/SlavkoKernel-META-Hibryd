import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

export enum ThemeName {
  DARK = 'dark',
}

export interface ThemeConfig {
  name: ThemeName;
  colors: {
    'bg': string;
    'surface': string;
    'border': string;
    'text': string;
    'text-muted': string;
    'primary': string;
    'primary-hover': string;
    'danger': string;
    'accent-green': string;
    'accent-orange': string;
    'accent-purple': string;
    'accent-yellow': string;
    'slider-track': string;
    'slider-thumb': string;
  };
}

export const THEMES: Record<ThemeName, ThemeConfig> = {
  [ThemeName.DARK]: {
    name: ThemeName.DARK,
    colors: {
      'bg': '#0A071B',
      'surface': 'rgba(26, 23, 42, 0.6)',
      'border': 'rgba(127, 90, 240, 0.25)',
      'text': '#F0F0F0',
      'text-muted': '#A0A0B8',
      'primary': '#7F5AF0',
      'primary-hover': '#9877F2',
      'danger': '#E45B7A',
      'accent-green': '#42f1a4',
      'accent-orange': '#ffb86c',
      'accent-purple': '#bd93f9',
      'accent-yellow': '#FFC94A',
      'slider-track': 'rgba(127, 90, 240, 0.2)',
      'slider-thumb': '#FFC94A',
    },
  },
};

interface ThemeContextState {
  currentThemeName: ThemeName;
  currentTheme: ThemeConfig;
  setTheme: (themeName: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextState | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeName, setCurrentThemeName] = useState<ThemeName>(ThemeName.DARK);

  useEffect(() => {
    try {
      localStorage.setItem('chatTheme', currentThemeName);
    } catch (e) {
      console.error("Failed to save theme to localStorage:", e);
    }
  }, [currentThemeName]);

  const currentTheme = useMemo(() => THEMES[currentThemeName], [currentThemeName]);

  const setTheme = (themeName: ThemeName) => {
    setCurrentThemeName(themeName);
  };

  const value = useMemo(() => ({
    currentThemeName,
    currentTheme,
    setTheme,
  }), [currentThemeName, currentTheme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};