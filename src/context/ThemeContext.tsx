import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ACCENT_COLORS: Record<string, string> = {
  teal: '#0d9488',
  blue: '#2563eb',
  purple: '#7c3aed',
  red: '#dc2626',
  amber: '#d97706',
};

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentLight: string;
  tabBar: string;
  inputBackground: string;
  shadowColor: string;
  statusPendingBg: string;
  statusPendingText: string;
  statusApprovedBg: string;
  statusApprovedText: string;
  statusRejectedBg: string;
  statusRejectedText: string;
}

const makeLight = (accent: string): ThemeColors => ({
  background: '#f1f5f9',
  card: '#ffffff',
  text: '#0f172a',
  textSecondary: '#64748b',
  border: '#e2e8f0',
  accent,
  accentLight: accent + '1A',
  tabBar: '#ffffff',
  inputBackground: '#f8fafc',
  shadowColor: '#000000',
  statusPendingBg: '#fef3c7',
  statusPendingText: '#b45309',
  statusApprovedBg: '#d1fae5',
  statusApprovedText: '#065f46',
  statusRejectedBg: '#fee2e2',
  statusRejectedText: '#b91c1c',
});

const makeDark = (accent: string): ThemeColors => ({
  background: '#0f172a',
  card: '#1e293b',
  text: '#f1f5f9',
  textSecondary: '#94a3b8',
  border: '#334155',
  accent,
  accentLight: accent + '33',
  tabBar: '#1e293b',
  inputBackground: '#0f172a',
  shadowColor: '#000000',
  statusPendingBg: '#451a03',
  statusPendingText: '#fbbf24',
  statusApprovedBg: '#064e3b',
  statusApprovedText: '#34d399',
  statusRejectedBg: '#450a0a',
  statusRejectedText: '#f87171',
});

interface ThemeContextType {
  dark: boolean;
  colors: ThemeColors;
  accentKey: string;
  toggleDark: () => void;
  setAccent: (key: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const system = useColorScheme();
  const [dark, setDark] = useState(system === 'dark');
  const [accentKey, setAccentKey] = useState('teal');

  useEffect(() => {
    AsyncStorage.multiGet(['theme', 'accent']).then(pairs => {
      const themeVal = pairs[0][1];
      const accentVal = pairs[1][1];
      if (themeVal) setDark(themeVal === 'dark');
      if (accentVal && ACCENT_COLORS[accentVal]) setAccentKey(accentVal);
    });
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    AsyncStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const setAccent = (key: string) => {
    setAccentKey(key);
    AsyncStorage.setItem('accent', key);
  };

  const accent = ACCENT_COLORS[accentKey] ?? ACCENT_COLORS.teal;
  const colors = dark ? makeDark(accent) : makeLight(accent);

  return (
    <ThemeContext.Provider value={{ dark, colors, accentKey, toggleDark, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
