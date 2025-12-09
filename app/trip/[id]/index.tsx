import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  X,
  MapPin,
  Calendar,
  Users,
  Share2,
  MoreHorizontal,
  Map,
  LayoutGrid,
  List,
  Cloud,
  DollarSign,
  Plus,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../../src/theme';
import { IconButton, Badge, Button } from '../../../src/components/common';
import { KanbanBoard } from '../../../src/components/board/KanbanBoard';
import { ItineraryView } from '../../../src/components/board/ItineraryView';
import { MapView, PlaceMarker } from '../../../src/components/map';
import { CardDetailSheet } from '../../../src/components/sheets/CardDetailSheet';
import { useTripStore } from '../../../src/store/tripStore';
import { Card, CardLabel, Trip } from '../../../src/types';

type TripView = 'map' | 'board' | 'itinerary';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, borderRadius, shadows } = useTheme();
  const [activeView, setActiveView] = useState<TripView>('board');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showCardDetail, setShowCardDetail] = useState(false);

  const { currentTrip, cards, fetchCards, updateCard, setCurrentTrip, trips } = useTripStore();

  // Find the trip if not already set
  useEffect(() => {
    if (id && (!currentTrip || currentTrip.id !== id)) {
      const trip = trips.find((t) => t.id === id);
      if (trip) {
        setCurrentTrip(trip);
      }
    }
  }, [id, currentTrip, trips, setCurrentTrip]);

  // Fetch cards for the trip
  useEffect(() => {
    if (id) {
      fetchCards(id);
    }
  }, [id, fetchCards]);

  const tripCards = cards.filter((c) => c.trip_id === id);

  const handleViewChange = (view: TripView) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveView(view);
  };

  const handleCardPress = useCallback((card: Card) => {
    setSelectedCard(card);
    setShowCardDetail(true);
  }, []);

  const handleCardMove = useCallback(
    async (cardId: string, newLabel: CardLabel) => {
      const card = tripCards.find((c) => c.id === cardId);
      if (card) {
        await updateCard(cardId, {
          labels: [newLabel],
        });
      }
    },
    [tripCards, updateCard]
  );

  const handleAddCard = useCallback(
    (labelOrDay: CardLabel | number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.push('/(tabs)/chat');
    },
    [router]
  );

  const getDaysUntilTrip = (trip: Trip) => {
    const now = new Date();
    const start = new Date(trip.dates.start);
    const diffTime = start.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getTripDuration = (trip: Trip) => {
    const start = new Date(trip.dates.start);
    const end = new Date(trip.dates.end);
    const diffTime = end.getTime() - start.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const viewOptions: { id: TripView; label: string; icon: typeof Map }[] = [
    { id: 'map', label: 'Map', icon: Map },
    { id: 'board', label: 'Board', icon: LayoutGrid },
    { id: 'itinerary', label: 'Itinerary', icon: List },
  ];

  if (!currentTrip) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.mutedForeground }}>Loading trip...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const daysUntil = getDaysUntilTrip(currentTrip);
  const duration = getTripDuration(currentTrip);

  // Get cards with coordinates for map
  const cardsWithCoords = tripCards.filter(
    (card) => card.payload.coordinates && card.labels?.includes('confirmed')
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <IconButton
          icon={<X size={24} color={colors.foreground} />}
          variant="ghost"
          onPress={() => router.back()}
        />
        <View style={styles.headerActions}>
          <IconButton
            icon={<Share2 size={20} color={colors.foreground} />}
            variant="ghost"
            size="sm"
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          />
          <IconButton
            icon={<MoreHorizontal size={20} color={colors.foreground} />}
            variant="ghost"
            size="sm"
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          />
        </View>
      </View>

      {/* Hero Section - Only show when not in board view */}
      {activeView !== 'board' && (
        <Animated.View entering={FadeIn}>
          <View style={[styles.hero, { backgroundColor: colors.primary }]}>
            <Badge variant="secondary" size="sm">
              {daysUntil > 0 ? `In ${daysUntil} days` : 'Ongoing'}
            </Badge>
            <Text style={styles.heroTitle}>{currentTrip.title}</Text>
            <View style={styles.heroMeta}>
              <MapPin size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroLocation}>{currentTrip.destination.name}</Text>
            </View>
            <View style={styles.heroMeta}>
              <Calendar size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroDates}>
                {formatDate(currentTrip.dates.start)} - {formatDate(currentTrip.dates.end)}
              </Text>
            </View>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.card, ...shadows.sm }]}>
              <Calendar size={20} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {duration}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Days
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, ...shadows.sm }]}>
              <MapPin size={20} color={colors.secondary} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {tripCards.filter((c) => c.labels?.includes('confirmed')).length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Confirmed
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, ...shadows.sm }]}>
              <LayoutGrid size={20} color={colors.success} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {tripCards.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Total
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, ...shadows.sm }]}>
              <Users size={20} color={colors.warning} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {currentTrip.party.adults + currentTrip.party.children}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Travelers
              </Text>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Compact Header for Board View */}
      {activeView === 'board' && (
        <View style={styles.compactHeader}>
          <View>
            <Text style={[styles.compactTitle, { color: colors.foreground }]}>
              {currentTrip.title}
            </Text>
            <Text style={[styles.compactSubtitle, { color: colors.mutedForeground }]}>
              {currentTrip.destination.name} • {duration} days
            </Text>
          </View>
          <Badge variant="primary" size="sm">
            {tripCards.length} cards
          </Badge>
        </View>
      )}

      {/* View Toggle */}
      <View style={styles.viewToggleContainer}>
        <View
          style={[
            styles.viewToggle,
            { backgroundColor: colors.muted, borderRadius: borderRadius.lg },
          ]}
        >
          {viewOptions.map(({ id: viewId, label, icon: Icon }) => (
            <Pressable
              key={viewId}
              onPress={() => handleViewChange(viewId)}
              style={[
                styles.viewOption,
                {
                  backgroundColor: activeView === viewId ? colors.card : 'transparent',
                  borderRadius: borderRadius.md,
                },
              ]}
            >
              <Icon
                size={18}
                color={activeView === viewId ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.viewOptionText,
                  {
                    color: activeView === viewId ? colors.primary : colors.mutedForeground,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Content Area */}
      <View style={styles.content}>
        {activeView === 'board' && (
          <KanbanBoard
            cards={tripCards}
            onCardPress={handleCardPress}
            onCardMove={handleCardMove}
            onAddCard={handleAddCard}
          />
        )}

        {activeView === 'map' && (
          <View style={styles.mapContainer}>
            <MapView
              showsUserLocation
              initialRegion={{
                latitude: cardsWithCoords[0]?.payload.coordinates?.lat || 35.6762,
                longitude: cardsWithCoords[0]?.payload.coordinates?.lng || 139.6503,
                latitudeDelta: 0.1,
                longitudeDelta: 0.1,
              }}
            >
              {cardsWithCoords.map((card) => (
                <PlaceMarker
                  key={card.id}
                  id={card.id}
                  coordinate={{
                    latitude: card.payload.coordinates!.lat,
                    longitude: card.payload.coordinates!.lng,
                  }}
                  title={card.payload.name}
                  description={card.payload.address}
                  type={card.type}
                  isSelected={selectedCard?.id === card.id}
                  onPress={() => handleCardPress(card)}
                />
              ))}
            </MapView>
            {cardsWithCoords.length === 0 && (
              <View style={[styles.emptyMapOverlay, { backgroundColor: colors.muted + '99' }]}>
                <MapPin size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No confirmed places yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
                  Add places and confirm them to see on the map
                </Text>
              </View>
            )}
          </View>
        )}

        {activeView === 'itinerary' && (
          <ItineraryView
            trip={currentTrip}
            cards={tripCards}
            onCardPress={handleCardPress}
            onAddCard={handleAddCard}
          />
        )}
      </View>

      {/* Bottom Action */}
      <View style={[styles.bottomAction, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Button
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push('/(tabs)/chat');
          }}
          fullWidth
          leftIcon={<Plus size={18} color="#FFFFFF" />}
        >
          Add Places
        </Button>
      </View>

      {/* Card Detail Sheet */}
      <CardDetailSheet
        place={selectedCard?.payload || null}
        type={selectedCard?.type || 'spot'}
        isVisible={showCardDetail}
        onClose={() => setShowCardDetail(false)}
        isInTrip={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  hero: {
    padding: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
    marginBottom: 12,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  heroLocation: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
  },
  heroDates: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  compactTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  compactSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
    marginTop: -16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  viewToggleContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  viewToggle: {
    flexDirection: 'row',
    padding: 4,
  },
  viewOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  viewOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    marginBottom: 80,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyMapOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  bottomAction: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
});
