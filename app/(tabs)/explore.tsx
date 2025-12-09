import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, X, Navigation, Plus } from 'lucide-react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../../src/theme';
import { MapView, PlaceMarker, MapViewRef } from '../../src/components/map';
import { PlaceCard } from '../../src/components/cards/PlaceCard';
import { CardDetailSheet } from '../../src/components/sheets/CardDetailSheet';
import { useTripStore } from '../../src/store/tripStore';
import { PlaceCard as PlaceCardType, CardType } from '../../src/types';

const FILTER_OPTIONS = [
  { label: 'All', type: null },
  { label: 'Hotels', type: 'hotel' as CardType },
  { label: 'Food', type: 'food' as CardType },
  { label: 'Activities', type: 'activity' as CardType },
  { label: 'Attractions', type: 'spot' as CardType },
];

// Mock nearby places for demo
const MOCK_NEARBY_PLACES: PlaceCardType[] = [
  {
    id: 'p1',
    type: 'hotel',
    name: 'Park Hyatt Tokyo',
    address: 'Shinjuku, Tokyo',
    coordinates: { lat: 35.6867, lng: 139.6903 },
    rating: 4.8,
    review_count: 2500,
    price_range: '$400-600/night',
    photos: [],
  },
  {
    id: 'p2',
    type: 'food',
    name: 'Ichiran Shibuya',
    address: 'Shibuya, Tokyo',
    coordinates: { lat: 35.6595, lng: 139.7004 },
    rating: 4.6,
    review_count: 12000,
    price_level: 2,
    photos: [],
  },
  {
    id: 'p3',
    type: 'activity',
    name: 'teamLab Borderless',
    address: 'Azabudai Hills, Tokyo',
    coordinates: { lat: 35.6605, lng: 139.7337 },
    rating: 4.7,
    review_count: 15000,
    price: 3800,
    photos: [],
  },
  {
    id: 'p4',
    type: 'spot',
    name: 'Senso-ji Temple',
    address: 'Asakusa, Tokyo',
    coordinates: { lat: 35.7148, lng: 139.7967 },
    rating: 4.6,
    review_count: 50000,
    photos: [],
  },
  {
    id: 'p5',
    type: 'spot',
    name: 'Tokyo Skytree',
    address: 'Sumida, Tokyo',
    coordinates: { lat: 35.7101, lng: 139.8107 },
    rating: 4.5,
    review_count: 45000,
    price: 2100,
    photos: [],
  },
];

export default function ExploreScreen() {
  const { colors, borderRadius, shadows } = useTheme();
  const mapRef = useRef<MapViewRef>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<CardType | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceCardType | null>(null);
  const [showDetailSheet, setShowDetailSheet] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const { currentTrip, addCard } = useTripStore();

  // Filter places by type
  const filteredPlaces = MOCK_NEARBY_PLACES.filter((place) => {
    if (activeFilter === null) return true;
    return place.type === activeFilter;
  });

  // Request location permission and get user location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        try {
          const location = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } catch (error) {
          console.log('Error getting location:', error);
        }
      }
    })();
  }, []);

  const handleFilterPress = (type: CardType | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(type);
  };

  const handleMarkerPress = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const place = MOCK_NEARBY_PLACES.find((p) => p.id === id);
    if (place) {
      setSelectedPlace(place);
      setShowDetailSheet(true);
    }
  }, []);

  const handlePlaceCardPress = (place: PlaceCardType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPlace(place);
    setShowDetailSheet(true);

    // Animate to the place on the map
    if (place.coordinates) {
      mapRef.current?.animateToRegion({
        latitude: place.coordinates.lat,
        longitude: place.coordinates.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const handleAddToTrip = async (place: PlaceCardType) => {
    if (!currentTrip) return;

    await addCard({
      trip_id: currentTrip.id,
      type: place.type,
      payload: {
        name: place.name,
        address: place.address,
        coordinates: place.coordinates,
        photos: place.photos,
        rating: place.rating,
        review_count: place.review_count,
        price_range: place.price_range,
        price_level: place.price_level,
        price: place.price,
      },
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowDetailSheet(false);
  };

  const handleCenterOnUser = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoadingLocation(true);

    try {
      const location = await Location.getCurrentPositionAsync({});
      mapRef.current?.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.log('Error getting location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleSearch = () => {
    Keyboard.dismiss();
    // TODO: Implement search functionality with Places API
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Map */}
      <MapView
        ref={mapRef}
        showsUserLocation
        initialRegion={{
          latitude: 35.6762,
          longitude: 139.6503,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
      >
        {filteredPlaces.map((place) => (
          <PlaceMarker
            key={place.id}
            id={place.id}
            coordinate={{
              latitude: place.coordinates!.lat,
              longitude: place.coordinates!.lng,
            }}
            title={place.name}
            description={place.address}
            type={place.type}
            isSelected={selectedPlace?.id === place.id}
            onPress={handleMarkerPress}
          />
        ))}
      </MapView>

      {/* Overlay UI */}
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* Search Bar */}
        <View style={styles.header} pointerEvents="box-none">
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.lg,
                ...shadows.md,
              },
            ]}
          >
            <Search size={20} color={colors.mutedForeground} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search places..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.searchInput, { color: colors.foreground }]}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <X size={18} color={colors.mutedForeground} />
              </Pressable>
            )}
          </View>
          <Pressable
            style={[
              styles.filterButton,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.lg,
                ...shadows.md,
              },
            ]}
          >
            <SlidersHorizontal size={20} color={colors.foreground} />
          </Pressable>
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChips}
          style={styles.filterChipsScroll}
        >
          {FILTER_OPTIONS.map(({ label, type }) => (
            <Pressable
              key={label}
              onPress={() => handleFilterPress(type)}
              style={[
                styles.chip,
                {
                  backgroundColor: activeFilter === type ? colors.primary : colors.card,
                  borderRadius: borderRadius.full,
                  ...shadows.sm,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: activeFilter === type ? '#FFFFFF' : colors.foreground },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Location Button */}
        <Pressable
          onPress={handleCenterOnUser}
          style={[
            styles.locationButton,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.full,
              ...shadows.md,
            },
          ]}
        >
          {isLoadingLocation ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Navigation size={20} color={colors.primary} />
          )}
        </Pressable>

        {/* Bottom Place Cards */}
        <Animated.View
          entering={SlideInDown.delay(300)}
          style={styles.bottomCards}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardsScrollContent}
          >
            {filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                variant="default"
                showAddButton={!!currentTrip}
                onPress={() => handlePlaceCardPress(place)}
                onAdd={() => handleAddToTrip(place)}
              />
            ))}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>

      {/* Card Detail Sheet */}
      <CardDetailSheet
        place={selectedPlace}
        type={selectedPlace?.type || 'spot'}
        isVisible={showDetailSheet}
        onClose={() => setShowDetailSheet(false)}
        onAddToTrip={() => selectedPlace && handleAddToTrip(selectedPlace)}
        isInTrip={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipsScroll: {
    flexGrow: 0,
  },
  filterChips: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  locationButton: {
    position: 'absolute',
    right: 16,
    top: 140,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomCards: {
    paddingBottom: 24,
  },
  cardsScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
});
