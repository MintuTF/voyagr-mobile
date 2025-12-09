import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}: SkeletonProps) {
  const { colors } = useTheme();
  const shimmerProgress = useSharedValue(0);

  useEffect(() => {
    shimmerProgress.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      shimmerProgress.value,
      [0, 1],
      [-200, 200]
    );

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View
      style={[
        styles.container,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.muted,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View style={[styles.shimmer, animatedStyle]}>
        <LinearGradient
          colors={[
            'transparent',
            `${colors.card}80`,
            'transparent',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradient}
        />
      </Animated.View>
    </View>
  );
}

// Preset skeleton components
export function SkeletonText({ lines = 1, lastLineWidth = '70%' }: { lines?: number; lastLineWidth?: string }) {
  return (
    <View style={styles.textContainer}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={14}
          width={index === lines - 1 ? lastLineWidth : '100%'}
          style={index > 0 ? { marginTop: 8 } : undefined}
        />
      ))}
    </View>
  );
}

export function SkeletonCard() {
  const { colors, borderRadius, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          ...shadows.sm,
        },
      ]}
    >
      <Skeleton height={120} borderRadius={0} />
      <View style={styles.cardContent}>
        <Skeleton height={18} width="80%" />
        <Skeleton height={14} width="60%" style={{ marginTop: 8 }} />
        <Skeleton height={14} width="40%" style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

export function SkeletonTripCard() {
  const { colors, borderRadius, shadows } = useTheme();

  return (
    <View
      style={[
        styles.tripCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          ...shadows.sm,
        },
      ]}
    >
      <Skeleton height={140} borderRadius={0} />
      <View style={styles.tripCardContent}>
        <Skeleton height={12} width={80} borderRadius={12} />
        <Skeleton height={20} width="70%" style={{ marginTop: 12 }} />
        <View style={styles.metaRow}>
          <Skeleton height={14} width={14} borderRadius={7} />
          <Skeleton height={14} width="50%" />
        </View>
        <View style={styles.metaRow}>
          <Skeleton height={14} width={14} borderRadius={7} />
          <Skeleton height={14} width="60%" />
        </View>
      </View>
    </View>
  );
}

export function SkeletonMessage({ isUser = false }: { isUser?: boolean }) {
  const { colors, shadows } = useTheme();

  return (
    <View
      style={[
        styles.messageContainer,
        isUser ? styles.userMessage : styles.aiMessage,
      ]}
    >
      {!isUser && <Skeleton width={28} height={28} borderRadius={14} />}
      <View
        style={[
          styles.messageBubble,
          {
            backgroundColor: isUser ? colors.primary : colors.card,
            ...(!isUser && shadows.sm),
          },
        ]}
      >
        <Skeleton height={14} width={150} />
        <Skeleton height={14} width={100} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function SkeletonPlaceCard() {
  const { colors, borderRadius, shadows } = useTheme();

  return (
    <View
      style={[
        styles.placeCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          ...shadows.md,
        },
      ]}
    >
      <Skeleton height={120} borderRadius={0} />
      <View style={styles.placeCardContent}>
        <Skeleton height={16} width="80%" />
        <View style={styles.metaRow}>
          <Skeleton height={12} width={12} borderRadius={6} />
          <Skeleton height={12} width="60%" />
        </View>
        <View style={styles.metaRow}>
          <Skeleton height={14} width={14} borderRadius={7} />
          <Skeleton height={14} width={30} />
          <Skeleton height={14} width={50} />
        </View>
        <Skeleton height={36} borderRadius={8} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  shimmer: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    flex: 1,
    width: 200,
  },
  textContainer: {},
  card: {
    width: 200,
    overflow: 'hidden',
  },
  cardContent: {
    padding: 12,
  },
  tripCard: {
    overflow: 'hidden',
  },
  tripCardContent: {
    padding: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  aiMessage: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  placeCard: {
    width: 200,
    overflow: 'hidden',
  },
  placeCardContent: {
    padding: 12,
  },
});
