import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../theme';

type BadgeVariant = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  style,
}: BadgeProps) {
  const { colors, borderRadius } = useTheme();

  const variantStyles: Record<BadgeVariant, { container: ViewStyle; text: TextStyle }> = {
    default: {
      container: {
        backgroundColor: colors.muted,
      },
      text: {
        color: colors.mutedForeground,
      },
    },
    primary: {
      container: {
        backgroundColor: colors.primary,
      },
      text: {
        color: colors.primaryForeground,
      },
    },
    secondary: {
      container: {
        backgroundColor: colors.secondary,
      },
      text: {
        color: colors.secondaryForeground,
      },
    },
    success: {
      container: {
        backgroundColor: colors.success,
      },
      text: {
        color: colors.successForeground,
      },
    },
    warning: {
      container: {
        backgroundColor: colors.warning,
      },
      text: {
        color: colors.warningForeground,
      },
    },
    destructive: {
      container: {
        backgroundColor: colors.destructive,
      },
      text: {
        color: colors.destructiveForeground,
      },
    },
    outline: {
      container: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      },
      text: {
        color: colors.foreground,
      },
    },
  };

  const sizeStyles: Record<BadgeSize, { container: ViewStyle; text: TextStyle }> = {
    sm: {
      container: {
        paddingHorizontal: 6,
        paddingVertical: 2,
      },
      text: {
        fontSize: 10,
      },
    },
    md: {
      container: {
        paddingHorizontal: 8,
        paddingVertical: 4,
      },
      text: {
        fontSize: 12,
      },
    },
  };

  return (
    <View
      style={[
        styles.container,
        { borderRadius: borderRadius.full },
        variantStyles[variant].container,
        sizeStyles[size].container,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          variantStyles[variant].text,
          sizeStyles[size].text,
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
