import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../../theme';
import { getInitials } from '../../lib/utils';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  source?: string | null;
  name?: string;
  size?: AvatarSize;
  style?: ViewStyle;
}

export function Avatar({ source, name, size = 'md', style }: AvatarProps) {
  const { colors, borderRadius } = useTheme();

  const sizeMap: Record<AvatarSize, { container: number; text: number }> = {
    sm: { container: 32, text: 12 },
    md: { container: 40, text: 14 },
    lg: { container: 56, text: 18 },
    xl: { container: 80, text: 24 },
  };

  const { container: containerSize, text: textSize } = sizeMap[size];

  const containerStyle: ViewStyle = {
    width: containerSize,
    height: containerSize,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    ...style,
  };

  if (source) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            {
              width: containerSize,
              height: containerSize,
              borderRadius: borderRadius.full,
            },
          ]}
          contentFit="cover"
          transition={200}
        />
      </View>
    );
  }

  const initials = name ? getInitials(name) : '?';

  return (
    <View style={[styles.container, styles.fallback, containerStyle]}>
      <Text
        style={[
          styles.text,
          {
            fontSize: textSize,
            color: colors.primaryForeground,
          },
        ]}
      >
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
  },
});
