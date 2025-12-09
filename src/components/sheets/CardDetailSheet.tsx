import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
} from 'react-native';
import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { Image } from 'expo-image';
import {
  X,
  MapPin,
  Star,
  Clock,
  Phone,
  Globe,
  Navigation,
  Heart,
  Plus,
  Share2,
  Hotel,
  Utensils,
  Camera,
  Landmark,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Button, IconButton, Badge } from '../common';
import { PlaceCard, Card, CardType } from '../../types';

interface CardDetailSheetProps {
  place: PlaceCard | Card['payload'] | null;
  type?: CardType;
  isVisible: boolean;
  onClose: () => void;
  onAddToTrip?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  isInTrip?: boolean;
}

const TYPE_ICONS: Record<CardType, typeof Hotel> = {
  hotel: Hotel,
  food: Utensils,
  activity: Camera,
  spot: Landmark,
  note: Landmark,
};

export function CardDetailSheet({
  place,
  type = 'spot',
  isVisible,
  onClose,
  onAddToTrip,
  onFavorite,
  isFavorite = false,
  isInTrip = false,
}: CardDetailSheetProps) {
  const { colors, borderRadius, shadows } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%', '90%'], []);

  const handleClose = useCallback(() => {
    bottomSheetRef.current?.close();
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const handleOpenMaps = () => {
    if (!place) return;
    const coords = 'coordinates' in place ? place.coordinates : null;
    if (coords) {
      const url = `https://maps.google.com/?q=${coords.lat},${coords.lng}`;
      Linking.openURL(url);
    } else if (place.address) {
      const url = `https://maps.google.com/?q=${encodeURIComponent(place.address)}`;
      Linking.openURL(url);
    }
  };

  const handleAddToTrip = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAddToTrip?.();
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Implement share functionality
  };

  if (!isVisible || !place) return null;

  const Icon = TYPE_ICONS[type] || Landmark;
  const photos = 'photos' in place ? place.photos : [];
  const rating = 'rating' in place ? place.rating : undefined;
  const reviewCount = 'review_count' in place ? place.review_count : undefined;
  const openingHours = 'opening_hours' in place ? place.opening_hours : undefined;
  const description = 'description' in place ? place.description : undefined;
  const amenities = 'amenities' in place ? place.amenities : undefined;

  const getPriceDisplay = () => {
    if ('price_range' in place && place.price_range) return place.price_range;
    if ('price' in place && place.price) return `¥${place.price.toLocaleString()}`;
    if ('price_level' in place && place.price_level) return '$'.repeat(place.price_level);
    return null;
  };

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      onClose={handleClose}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      handleIndicatorStyle={{ backgroundColor: colors.mutedForeground, width: 40 }}
      backgroundStyle={{ backgroundColor: colors.card }}
    >
      <BottomSheetScrollView contentContainerStyle={styles.container}>
        {/* Header Image */}
        <View style={[styles.imageContainer, { backgroundColor: colors.primary }]}>
          {photos?.[0] ? (
            <Image
              source={{ uri: photos[0] }}
              style={styles.image}
              contentFit="cover"
            />
          ) : (
            <Icon size={48} color="#FFFFFF" />
          )}
          <IconButton
            icon={<X size={20} color={colors.foreground} />}
            variant="default"
            size="sm"
            onPress={handleClose}
            style={styles.closeButton}
          />
          <View style={styles.imageActions}>
            {onFavorite && (
              <Pressable
                onPress={onFavorite}
                style={[styles.actionButton, { backgroundColor: colors.card }]}
              >
                <Heart
                  size={20}
                  color={isFavorite ? colors.destructive : colors.foreground}
                  fill={isFavorite ? colors.destructive : 'transparent'}
                />
              </Pressable>
            )}
            <Pressable
              onPress={handleShare}
              style={[styles.actionButton, { backgroundColor: colors.card }]}
            >
              <Share2 size={20} color={colors.foreground} />
            </Pressable>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Type */}
          <View style={styles.titleRow}>
            <View style={styles.titleContent}>
              <Badge variant="primary" size="sm" style={{ marginBottom: 8 }}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Badge>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {place.name}
              </Text>
            </View>
          </View>

          {/* Rating & Price */}
          <View style={styles.metaRow}>
            {rating && (
              <View style={styles.ratingContainer}>
                <Star size={16} color={colors.warning} fill={colors.warning} />
                <Text style={[styles.rating, { color: colors.foreground }]}>
                  {rating}
                </Text>
                {reviewCount && (
                  <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
                    ({reviewCount.toLocaleString()} reviews)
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

          {/* Address */}
          {place.address && (
            <Pressable onPress={handleOpenMaps} style={styles.addressRow}>
              <MapPin size={16} color={colors.mutedForeground} />
              <Text style={[styles.address, { color: colors.foreground }]}>
                {place.address}
              </Text>
              <Navigation size={14} color={colors.primary} />
            </Pressable>
          )}

          {/* Opening Hours */}
          {openingHours && openingHours.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Clock size={16} color={colors.mutedForeground} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Hours
                </Text>
              </View>
              {openingHours.slice(0, 3).map((hours, index) => (
                <Text
                  key={index}
                  style={[styles.hoursText, { color: colors.mutedForeground }]}
                >
                  {hours}
                </Text>
              ))}
            </View>
          )}

          {/* Description */}
          {description && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                About
              </Text>
              <Text style={[styles.description, { color: colors.mutedForeground }]}>
                {description}
              </Text>
            </View>
          )}

          {/* Amenities */}
          {amenities && amenities.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Amenities
              </Text>
              <View style={styles.amenitiesGrid}>
                {amenities.map((amenity, index) => (
                  <Badge key={index} variant="outline" size="sm">
                    {amenity}
                  </Badge>
                ))}
              </View>
            </View>
          )}

          {/* Photo Gallery */}
          {photos && photos.length > 1 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Photos
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.photosContainer}
              >
                {photos.slice(1).map((photo, index) => (
                  <Image
                    key={index}
                    source={{ uri: photo }}
                    style={[styles.thumbnail, { borderRadius: borderRadius.md }]}
                    contentFit="cover"
                  />
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Footer Actions */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          {onAddToTrip && !isInTrip && (
            <Button
              onPress={handleAddToTrip}
              fullWidth
              leftIcon={<Plus size={18} color="#FFFFFF" />}
            >
              Add to Trip
            </Button>
          )}
          {isInTrip && (
            <Button onPress={handleOpenMaps} variant="outline" fullWidth>
              Open in Maps
            </Button>
          )}
        </View>
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  imageContainer: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  imageActions: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  titleContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 14,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E4E4E7',
    marginBottom: 16,
  },
  address: {
    flex: 1,
    fontSize: 14,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  hoursText: {
    fontSize: 14,
    marginBottom: 2,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photosContainer: {
    gap: 8,
  },
  thumbnail: {
    width: 100,
    height: 80,
  },
  footer: {
    padding: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
});
