// Light mode colors (matching web OKLCH palette)
export const lightColors = {
  // Base
  background: '#FAFAFA',
  foreground: '#1A1A1A',

  // Card
  card: '#FFFFFF',
  cardForeground: '#1A1A1A',

  // Primary - Teal/Cyan (Ocean/Travel)
  primary: '#58A6C1',
  primaryForeground: '#FFFFFF',

  // Secondary - Coral/Orange (Warmth/Adventure)
  secondary: '#E8845E',
  secondaryForeground: '#FFFFFF',

  // Accent - Purple/Indigo (Premium)
  accent: '#F0F0F5',
  accentForeground: '#7C3AED',

  // Muted
  muted: '#F4F4F5',
  mutedForeground: '#71717A',

  // Success - Emerald
  success: '#10B981',
  successForeground: '#FFFFFF',

  // Warning - Amber
  warning: '#F59E0B',
  warningForeground: '#FFFFFF',

  // Destructive - Red
  destructive: '#EF4444',
  destructiveForeground: '#FFFFFF',

  // Border
  border: '#E4E4E7',
  input: '#E4E4E7',
  ring: '#58A6C1',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
};

// Dark mode colors
export const darkColors = {
  // Base
  background: '#18181B',
  foreground: '#FAFAFA',

  // Card
  card: '#27272A',
  cardForeground: '#FAFAFA',

  // Primary - Brighter teal for dark mode
  primary: '#67B7CC',
  primaryForeground: '#18181B',

  // Secondary - Brighter coral
  secondary: '#F08B62',
  secondaryForeground: '#18181B',

  // Accent
  accent: '#3F3F46',
  accentForeground: '#A78BFA',

  // Muted
  muted: '#3F3F46',
  mutedForeground: '#A1A1AA',

  // Success
  success: '#34D399',
  successForeground: '#18181B',

  // Warning
  warning: '#FBBF24',
  warningForeground: '#18181B',

  // Destructive
  destructive: '#F87171',
  destructiveForeground: '#18181B',

  // Border
  border: '#3F3F46',
  input: '#3F3F46',
  ring: '#67B7CC',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export type Colors = typeof lightColors;
