import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { lightColors, darkColors, Colors } from './colors';
import { spacing, borderRadius } from './spacing';
import { fontSize, lineHeight, fontWeight, textStyles } from './typography';
import { shadows } from './shadows';

export type ColorScheme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  colors: Colors;
  colorScheme: 'light' | 'dark';
  userPreference: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  fontSize: typeof fontSize;
  lineHeight: typeof lineHeight;
  fontWeight: typeof fontWeight;
  textStyles: typeof textStyles;
  shadows: typeof shadows;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useSystemColorScheme();
  const [userPreference, setUserPreference] = useState<ColorScheme>('system');

  const effectiveScheme: 'light' | 'dark' =
    userPreference === 'system'
      ? systemColorScheme === 'dark'
        ? 'dark'
        : 'light'
      : userPreference;

  const colors = effectiveScheme === 'dark' ? darkColors : lightColors;

  const value: ThemeContextValue = {
    colors,
    colorScheme: effectiveScheme,
    userPreference,
    setColorScheme: setUserPreference,
    spacing,
    borderRadius,
    fontSize,
    lineHeight,
    fontWeight,
    textStyles,
    shadows,
  };

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Re-export theme values
export { lightColors, darkColors } from './colors';
export type { Colors } from './colors';
export { spacing, borderRadius } from './spacing';
export { fontSize, lineHeight, fontWeight, textStyles } from './typography';
export { shadows } from './shadows';
