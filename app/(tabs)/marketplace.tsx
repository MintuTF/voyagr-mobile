import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Linking,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import {
  Search,
  ShoppingBag,
  Headphones,
  Shirt,
  Pill,
  Briefcase,
  Sparkles,
  ExternalLink,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../src/theme';
import { Badge, Input, SkeletonCard } from '../../src/components/common';
import { ProductCard, Product } from '../../src/components/marketplace';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all', label: 'All', icon: ShoppingBag },
  { id: 'electronics', label: 'Electronics', icon: Headphones },
  { id: 'clothing', label: 'Clothing', icon: Shirt },
  { id: 'health', label: 'Health', icon: Pill },
  { id: 'travel', label: 'Travel Gear', icon: Briefcase },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise canceling',
    price: 299.99,
    originalPrice: 399.99,
    rating: 4.8,
    reviewCount: 12500,
    category: 'electronics',
    inStock: true,
    badge: 'Best Seller',
  },
  {
    id: '2',
    name: 'TRTL Travel Pillow',
    description: 'Scientifically proven neck support',
    price: 39.99,
    rating: 4.5,
    reviewCount: 8200,
    category: 'travel',
    inStock: true,
  },
  {
    id: '3',
    name: 'Compression Socks (3 Pack)',
    description: 'Medical grade for long flights',
    price: 24.99,
    originalPrice: 34.99,
    rating: 4.6,
    reviewCount: 5600,
    category: 'health',
    inStock: true,
  },
  {
    id: '4',
    name: 'Eagle Creek Pack-It Cubes',
    description: 'Organize your luggage perfectly',
    price: 28.99,
    rating: 4.7,
    reviewCount: 15000,
    category: 'travel',
    inStock: true,
    badge: 'Top Rated',
  },
  {
    id: '5',
    name: 'Anker PowerCore 26800mAh',
    description: 'Charge your devices 7+ times',
    price: 49.99,
    rating: 4.9,
    reviewCount: 42000,
    category: 'electronics',
    inStock: true,
  },
  {
    id: '6',
    name: 'Uniqlo Ultra Light Down Jacket',
    description: 'Packs into its own pouch',
    price: 79.99,
    originalPrice: 129.99,
    rating: 4.4,
    reviewCount: 9800,
    category: 'clothing',
    inStock: true,
  },
  {
    id: '7',
    name: 'Away Bigger Carry-On',
    description: 'Premium luggage with USB charger',
    price: 295.00,
    rating: 4.7,
    reviewCount: 7500,
    category: 'travel',
    inStock: true,
  },
  {
    id: '8',
    name: 'Melatonin Sleep Gummies',
    description: 'Beat jet lag naturally',
    price: 12.99,
    rating: 4.3,
    reviewCount: 3200,
    category: 'health',
    inStock: true,
  },
];

export default function MarketplaceScreen() {
  const { colors, borderRadius, shadows } = useTheme();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleCategoryPress = (categoryId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveCategory(categoryId);
  };

  const handleProductPress = (product: Product) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // In production, this would open a product detail sheet or external link
    if (product.affiliateUrl) {
      Linking.openURL(product.affiliateUrl);
    }
  };

  const handleWishlistToggle = (productId: string) => {
    setWishlist((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const filteredProducts = MOCK_PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const recommendedProducts = filteredProducts.filter((p) => p.badge);
  const allProducts = filteredProducts;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeInUp.delay(100)} style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Travel Essentials
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Curated products for your journey
          </Text>
        </Animated.View>

        {/* Search */}
        <Animated.View entering={FadeInUp.delay(150)} style={styles.searchContainer}>
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Search size={20} color={colors.mutedForeground} />}
          />
        </Animated.View>

        {/* Categories */}
        <Animated.View entering={FadeIn.delay(200)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {CATEGORIES.map(({ id, label, icon: Icon }) => (
              <Pressable
                key={id}
                onPress={() => handleCategoryPress(id)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: activeCategory === id ? colors.primary : colors.card,
                    borderRadius: borderRadius.lg,
                    ...shadows.sm,
                  },
                ]}
              >
                <Icon
                  size={18}
                  color={activeCategory === id ? '#FFFFFF' : colors.foreground}
                />
                <Text
                  style={[
                    styles.categoryLabel,
                    {
                      color: activeCategory === id ? '#FFFFFF' : colors.foreground,
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Recommended Section */}
        {recommendedProducts.length > 0 && (
          <Animated.View entering={FadeInUp.delay(250)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Recommended for You
              </Text>
              <Badge variant="secondary" size="sm">
                <Sparkles size={12} color={colors.secondary} style={{ marginRight: 4 }} />
                AI Picks
              </Badge>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsRow}
            >
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                recommendedProducts.map((product, index) => (
                  <Animated.View key={product.id} entering={FadeInUp.delay(300 + index * 50)}>
                    <ProductCard
                      product={product}
                      onPress={() => handleProductPress(product)}
                      onAddToWishlist={() => handleWishlistToggle(product.id)}
                      isWishlisted={wishlist.has(product.id)}
                    />
                  </Animated.View>
                ))
              )}
            </ScrollView>
          </Animated.View>
        )}

        {/* All Products */}
        <Animated.View entering={FadeInUp.delay(350)} style={styles.section}>
          <View style={styles.sectionHeaderAll}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              All Products
            </Text>
            <Text style={[styles.productCount, { color: colors.mutedForeground }]}>
              {allProducts.length} items
            </Text>
          </View>

          <View style={styles.productsGrid}>
            {isLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              allProducts.map((product, index) => (
                <Animated.View
                  key={product.id}
                  entering={FadeInUp.delay(400 + index * 30)}
                  style={styles.gridItem}
                >
                  <ProductCard
                    product={product}
                    onPress={() => handleProductPress(product)}
                    onAddToWishlist={() => handleWishlistToggle(product.id)}
                    isWishlisted={wishlist.has(product.id)}
                  />
                </Animated.View>
              ))
            )}
          </View>
        </Animated.View>

        {/* Affiliate Disclosure */}
        <View style={[styles.disclosure, { backgroundColor: colors.muted }]}>
          <ExternalLink size={16} color={colors.mutedForeground} />
          <Text style={[styles.disclosureText, { color: colors.mutedForeground }]}>
            Products are curated by our team. We may earn a commission on purchases.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  categories: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionHeaderAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  productCount: {
    fontSize: 14,
  },
  productsRow: {
    paddingHorizontal: 20,
    gap: 12,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 44) / 2,
  },
  disclosure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 32,
    padding: 12,
    borderRadius: 8,
  },
  disclosureText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
