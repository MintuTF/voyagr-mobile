import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import {
  MapPin,
  Star,
  Heart,
  Plus,
  Hotel,
  Utensils,
  Camera,
  Landmark,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { PlaceCard as PlaceCardType, CardType } from '../../types';
import { Badge } from '../common';

interface PlaceCardProps {
  place: PlaceCardType;
  variant?: 'default' | 'compact' | 'horizontal';
  showAddButton?: boolean;
  onPress?: () => void;
  onAdd?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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

export function PlaceCard({
  place,
  variant = 'default',
  showAddButton = true,
  onPress,
  onAdd,
  onFavorite,
  isFavorite = false,
}: PlaceCardProps) {
  const { colors, borderRadius, shadows } = useTheme();
  const scale = useSharedValue(1);

  const Icon = TYPE_ICONS[place.type] || Landmark;
  const typeColor = TYPE_COLORS[place.type] || colors.primary;

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const handleAdd = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd?.();
  };

  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onFavorite?.();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getPriceDisplay = () => {
    if (place.price_range) return place.price_range;
    if (place.price) return `¥${place.price.toLocaleString()}`;
    if (place.price_level) return '$'.repeat(place.price_level);
    return null;
  };

  if (variant === 'compact') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.compactContainer,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            ...shadows.sm,
          },
          animatedStyle,
        ]}
      >
        <View style={[styles.compactIcon, { backgroundColor: typeColor }]}>
          <Icon size={16} color="#FFFFFF" />
        </View>
        <View style={styles.compactContent}>
          <Text
            style={[styles.compactName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {place.name}
          </Text>
          {place.rating && (
            <View style={styles.ratingRow}>
              <Star size={12} color={colors.warning} fill={colors.warning} />
              <Text style={[styles.compactRating, { color: colors.mutedForeground }]}>
                {place.rating}
              </Text>
            </View>
          )}
        </View>
        {showAddButton && onAdd && (
          <Pressable onPress={handleAdd} style={styles.addButton}>
            <Plus size={18} color={colors.primary} />
          </Pressable>
        )}
      </AnimatedPressable>
    );
  }

  if (variant === 'horizontal') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.horizontalContainer,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.lg,
            ...shadows.sm,
          },
          animatedStyle,
        ]}
      >
        <View style={[styles.horizontalImage, { backgroundColor: typeColor }]}>
          {place.photos?.[0] ? (
            <Image
              source={{ uri: place.photos[0] }}
              style={styles.image}
              contentFit="cover"
            />
          ) : (
            <Icon size={24} color="#FFFFFF" />
          )}
        </View>
        <View style={styles.horizontalContent}>
          <Text
            style={[styles.name, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {place.name}
          </Text>
          {place.address && (
            <View style={styles.addressRow}>
              <MapPin size={12} color={colors.mutedForeground} />
              <Text
                style={[styles.address, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {place.address}
              </Text>
            </View>
          )}
          <View style={styles.metaRow}>
            {place.rating && (
              <View style={styles.ratingRow}>
                <Star size={12} color={colors.warning} fill={colors.warning} />
                <Text style={[styles.rating, { color: colors.foreground }]}>
                  {place.rating}
                </Text>
                {place.review_count && (
                  <Text style={[styles.reviews, { color: colors.mutedForeground }]}>
                    ({place.review_count.toLocaleString()})
                  </Text>
                )}
              </View>
            )}
            {getPriceDisplay() && (
              <Text style={[styles.price, { color: colors.primary }]}>
                {getPriceDisplay()}
              </Text>
            )}
          </View>
        </View>
        {showAddButton && onAdd && (
          <Pressable
            onPress={handleAdd}
            style={[styles.horizontalAddButton, { backgroundColor: colors.primary }]}
          >
            <Plus size={18} color="#FFFFFF" />
          </Pressable>
        )}
      </AnimatedPressable>
    );
  }

  // Default variant
  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          ...shadows.md,
        },
        animatedStyle,
      ]}
    >
      {/* Image */}
      <View style={[styles.imageContainer, { backgroundColor: typeColor }]}>
        {place.photos?.[0] ? (
          <Image
            source={{ uri: place.photos[0] }}
            style={styles.image}
            contentFit="cover"
          />
        ) : (
          <Icon size={32} color="#FFFFFF" />
        )}
        <Badge
          variant="default"
          size="sm"
          style={[styles.typeBadge, { backgroundColor: 'rgba(0,0,0,0.6)' }]}
        >
          {place.type.charAt(0).toUpperCase() + place.type.slice(1)}
        </Badge>
        {onFavorite && (
          <Pressable onPress={handleFavorite} style={styles.favoriteButton}>
            <Heart
              size={20}
              color={isFavorite ? colors.destructive : '#FFFFFF'}
              fill={isFavorite ? colors.destructive : 'transparent'}
            />
          </Pressable>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {place.name}
        </Text>

        {place.address && (
          <View style={styles.addressRow}>
            <MapPin size={12} color={colors.mutedForeground} />
            <Text
              style={[styles.address, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {place.address}
            </Text>
          </View>
        )}

        <View style={styles.metaRow}>
          {place.rating && (
            <View style={styles.ratingRow}>
              <Star size={14} color={colors.warning} fill={colors.warning} />
              <Text style={[styles.rating, { color: colors.foreground }]}>
                {place.rating}
              </Text>
              {place.review_count && (
                <Text style={[styles.reviews, { color: colors.mutedForeground }]}>
                  ({place.review_count.toLocaleString()})
                </Text>
              )}
            </View>
          )}
          {getPriceDisplay() && (
            <Text style={[styles.price, { color: colors.primary }]}>
              {getPriceDisplay()}
            </Text>
          )}
        </View>

        {showAddButton && onAdd && (
          <Pressable
            onPress={handleAdd}
            style={[styles.addToTripButton, { backgroundColor: colors.primary }]}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text style={styles.addToTripText}>Add to Trip</Text>
          </Pressable>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 200,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  address: {
    fontSize: 12,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '500',
  },
  reviews: {
    fontSize: 12,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
  },
  addToTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addToTripText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 10,
  },
  compactIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactContent: {
    flex: 1,
  },
  compactName: {
    fontSize: 14,
    fontWeight: '500',
  },
  compactRating: {
    fontSize: 12,
  },
  addButton: {
    padding: 8,
  },
  // Horizontal styles
  horizontalContainer: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  horizontalImage: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  horizontalAddButton: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
