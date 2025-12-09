import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  Hotel,
  Utensils,
  Camera,
  Landmark,
  Star,
  MapPin,
  Calendar,
  GripVertical,
  ChevronRight,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Card, CardType, CardLabel } from '../../types';
import { Badge } from '../common';

interface DraggableCardProps {
  card: Card;
  onPress?: () => void;
  onMoveToColumn?: (newLabel: CardLabel) => void;
  isDragging?: boolean;
}

const TYPE_ICONS: Record<CardType, typeof Hotel> = {
  hotel: Hotel,
  food: Utensils,
  activity: Camera,
  spot: Landmark,
  note: Landmark,
};

const TYPE_COLORS: Record<CardType, string> = {
  hotel: '#58A6C1',
  food: '#E8845E',
  activity: '#7C3AED',
  spot: '#10B981',
  note: '#71717A',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const DraggableCard = memo(function DraggableCard({
  card,
  onPress,
  onMoveToColumn,
  isDragging = false,
}: DraggableCardProps) {
  const { colors, borderRadius, shadows } = useTheme();

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);

  const Icon = TYPE_ICONS[card.type] || Landmark;
  const typeColor = TYPE_COLORS[card.type] || colors.primary;

  const payload = card.payload;

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  // Long press gesture for drag
  const longPressGesture = Gesture.LongPress()
    .minDuration(300)
    .onStart(() => {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      scale.value = withSpring(1.02);
    })
    .onEnd(() => {
      scale.value = withSpring(1);
    });

  // Tap gesture
  const tapGesture = Gesture.Tap().onEnd(() => {
    if (onPress) {
      runOnJS(onPress)();
    }
  });

  const composedGestures = Gesture.Exclusive(longPressGesture, tapGesture);

  return (
    <GestureDetector gesture={composedGestures}>
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            ...shadows.sm,
          },
          animatedStyle,
        ]}
      >
        {/* Card Header with Type Badge */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.typeIcon, { backgroundColor: typeColor }]}>
              <Icon size={14} color="#FFFFFF" />
            </View>
            <Text style={[styles.typeBadge, { color: typeColor }]}>
              {card.type.charAt(0).toUpperCase() + card.type.slice(1)}
            </Text>
          </View>
          <GripVertical size={16} color={colors.mutedForeground} />
        </View>

        {/* Card Image (if available) */}
        {payload.photos?.[0] && (
          <View style={[styles.imageContainer, { borderRadius: borderRadius.sm }]}>
            <Image
              source={{ uri: payload.photos[0] }}
              style={styles.image}
              contentFit="cover"
            />
          </View>
        )}

        {/* Card Content */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
            {payload.name}
          </Text>

          {payload.address && (
            <View style={styles.metaRow}>
              <MapPin size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                {payload.address}
              </Text>
            </View>
          )}

          {/* Rating */}
          {payload.rating && (
            <View style={styles.metaRow}>
              <Star size={12} color={colors.warning} fill={colors.warning} />
              <Text style={[styles.rating, { color: colors.foreground }]}>
                {payload.rating}
              </Text>
              {payload.review_count && (
                <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
                  ({payload.review_count.toLocaleString()})
                </Text>
              )}
            </View>
          )}

          {/* Day Assignment */}
          {card.day && (
            <View style={styles.dayBadge}>
              <Calendar size={12} color={colors.primary} />
              <Text style={[styles.dayText, { color: colors.primary }]}>
                Day {card.day}
              </Text>
            </View>
          )}
        </View>

        {/* Card Footer with Actions */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            View details
          </Text>
          <ChevronRight size={14} color={colors.mutedForeground} />
        </View>
      </AnimatedPressable>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    fontSize: 12,
    fontWeight: '500',
  },
  imageContainer: {
    height: 80,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    padding: 10,
    paddingTop: 8,
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    flex: 1,
  },
  rating: {
    fontSize: 12,
    fontWeight: '500',
  },
  reviewCount: {
    fontSize: 11,
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 12,
  },
});
