import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  Star,
  ShoppingCart,
  ExternalLink,
  Heart,
  ShoppingBag,
  Headphones,
  Shirt,
  Pill,
  Briefcase,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Badge } from '../common';

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  rating: number;
  reviewCount?: number;
  category: string;
  imageUrl?: string;
  affiliateUrl?: string;
  inStock?: boolean;
  badge?: string;
}

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact' | 'horizontal';
  onPress?: () => void;
  onAddToWishlist?: () => void;
  isWishlisted?: boolean;
}

const CATEGORY_ICONS: Record<string, typeof ShoppingBag> = {
  electronics: Headphones,
  clothing: Shirt,
  health: Pill,
  travel: Briefcase,
  default: ShoppingBag,
};

const CATEGORY_COLORS: Record<string, string> = {
  electronics: '#7C3AED',
  clothing: '#EC4899',
  health: '#10B981',
  travel: '#58A6C1',
  default: '#E8845E',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ProductCard = memo(function ProductCard({
  product,
  variant = 'default',
  onPress,
  onAddToWishlist,
  isWishlisted = false,
}: ProductCardProps) {
  const { colors, borderRadius, shadows } = useTheme();
  const scale = useSharedValue(1);

  const Icon = CATEGORY_ICONS[product.category] || CATEGORY_ICONS.default;
  const categoryColor = CATEGORY_COLORS[product.category] || CATEGORY_COLORS.default;

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const handleWishlist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAddToWishlist?.();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const formatPrice = (price: number, currency = '$') => {
    return `${currency}${price.toFixed(2)}`;
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  if (variant === 'compact') {
    return (
      <AnimatedPressable
        onPress={handlePress}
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
        <View style={[styles.compactIcon, { backgroundColor: categoryColor }]}>
          <Icon size={16} color="#FFFFFF" />
        </View>
        <View style={styles.compactContent}>
          <Text
            style={[styles.compactName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {product.name}
          </Text>
          <Text style={[styles.compactPrice, { color: colors.primary }]}>
            {formatPrice(product.price, product.currency)}
          </Text>
        </View>
        <ExternalLink size={16} color={colors.mutedForeground} />
      </AnimatedPressable>
    );
  }

  if (variant === 'horizontal') {
    return (
      <AnimatedPressable
        onPress={handlePress}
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
        <View style={[styles.horizontalImage, { backgroundColor: categoryColor }]}>
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.image}
              contentFit="cover"
            />
          ) : (
            <Icon size={28} color="#FFFFFF" />
          )}
          {product.badge && (
            <Badge
              variant="destructive"
              size="sm"
              style={styles.badge}
            >
              {product.badge}
            </Badge>
          )}
        </View>
        <View style={styles.horizontalContent}>
          <Text
            style={[styles.horizontalName, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {product.name}
          </Text>
          <View style={styles.ratingRow}>
            <Star size={14} color={colors.warning} fill={colors.warning} />
            <Text style={[styles.rating, { color: colors.foreground }]}>
              {product.rating}
            </Text>
            {product.reviewCount && (
              <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
                ({product.reviewCount})
              </Text>
            )}
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.horizontalPrice, { color: colors.primary }]}>
              {formatPrice(product.price, product.currency)}
            </Text>
            {product.originalPrice && (
              <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>
                {formatPrice(product.originalPrice, product.currency)}
              </Text>
            )}
          </View>
        </View>
        {onAddToWishlist && (
          <Pressable onPress={handleWishlist} style={styles.wishlistButton}>
            <Heart
              size={20}
              color={isWishlisted ? colors.destructive : colors.mutedForeground}
              fill={isWishlisted ? colors.destructive : 'transparent'}
            />
          </Pressable>
        )}
      </AnimatedPressable>
    );
  }

  // Default variant
  return (
    <AnimatedPressable
      onPress={handlePress}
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
      <View style={[styles.imageContainer, { backgroundColor: categoryColor }]}>
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            contentFit="cover"
          />
        ) : (
          <Icon size={36} color="#FFFFFF" />
        )}
        {discount && (
          <Badge
            variant="destructive"
            size="sm"
            style={styles.discountBadge}
          >
            -{discount}%
          </Badge>
        )}
        {onAddToWishlist && (
          <Pressable
            onPress={handleWishlist}
            style={[styles.heartButton, { backgroundColor: colors.card }]}
          >
            <Heart
              size={18}
              color={isWishlisted ? colors.destructive : colors.mutedForeground}
              fill={isWishlisted ? colors.destructive : 'transparent'}
            />
          </Pressable>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.ratingRow}>
          <Star size={14} color={colors.warning} fill={colors.warning} />
          <Text style={[styles.rating, { color: colors.foreground }]}>
            {product.rating}
          </Text>
          {product.reviewCount && (
            <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
              ({product.reviewCount.toLocaleString()})
            </Text>
          )}
        </View>

        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: colors.primary }]}>
            {formatPrice(product.price, product.currency)}
          </Text>
          {product.originalPrice && (
            <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>
              {formatPrice(product.originalPrice, product.currency)}
            </Text>
          )}
        </View>

        {!product.inStock && product.inStock !== undefined && (
          <Text style={[styles.outOfStock, { color: colors.destructive }]}>
            Out of Stock
          </Text>
        )}
      </View>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 170,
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
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
    minHeight: 36,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  rating: {
    fontSize: 13,
    fontWeight: '500',
  },
  reviewCount: {
    fontSize: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
  outOfStock: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  compactIcon: {
    width: 36,
    height: 36,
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
  compactPrice: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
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
    position: 'relative',
  },
  horizontalContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  horizontalName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  horizontalPrice: {
    fontSize: 15,
    fontWeight: '700',
  },
  wishlistButton: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
