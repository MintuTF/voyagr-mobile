import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Plus,
  MapPin,
  Calendar,
  Sparkles,
  Users,
} from 'lucide-react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../src/theme';
import { Card, CardContent, Button, Badge } from '../../src/components/common';
import { CreateTripSheet } from '../../src/components/trip/CreateTripSheet';
import { useTripStore } from '../../src/store/tripStore';
import { Trip, CreateTripData } from '../../src/types';

const SUGGESTED_DESTINATIONS = [
  { name: 'Bali', description: 'Tropical paradise', emoji: '🏝️' },
  { name: 'Paris', description: 'City of lights', emoji: '🗼' },
  { name: 'New York', description: 'The Big Apple', emoji: '🗽' },
  { name: 'Barcelona', description: 'Art & beaches', emoji: '🏖️' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors, shadows } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  const { trips, isLoading, fetchTrips, createTrip, setCurrentTrip } = useTripStore();

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTrips();
    setRefreshing(false);
  }, [fetchTrips]);

  const handleCreateTrip = async (data: CreateTripData) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const newTrip = await createTrip(data);
    setShowCreateSheet(false);

    if (newTrip) {
      setCurrentTrip(newTrip);
      router.push(`/trip/${newTrip.id}`);
    }
  };

  const handleTripPress = (trip: Trip) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentTrip(trip);
    router.push(`/trip/${trip.id}`);
  };

  // Get the upcoming trip (next trip by start date)
  const upcomingTrip = trips
    .filter((trip) => new Date(trip.dates.start) > new Date())
    .sort((a, b) => new Date(a.dates.start).getTime() - new Date(b.dates.start).getTime())[0];

  const getDaysUntilTrip = (trip: Trip) => {
    const now = new Date();
    const start = new Date(trip.dates.start);
    const diffTime = start.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getTripDuration = (trip: Trip) => {
    const start = new Date(trip.dates.start);
    const end = new Date(trip.dates.end);
    const diffTime = end.getTime() - start.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              Welcome back
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Ready to explore?
            </Text>
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActions}>
            <Pressable
              style={[
                styles.quickAction,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/(tabs)/chat');
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Sparkles size={24} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Plan with AI</Text>
            </Pressable>

            <Pressable
              style={[
                styles.quickAction,
                { backgroundColor: colors.secondary },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/(tabs)/explore');
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <MapPin size={24} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Explore Places</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Upcoming Trip */}
        <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitleWithPadding, { color: colors.foreground }]}>
              {upcomingTrip ? 'Upcoming Trip' : 'Your Trips'}
            </Text>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/(tabs)/trips');
              }}
            >
              <Text style={[styles.seeAll, { color: colors.primary }]}>
                See all
              </Text>
            </Pressable>
          </View>

          {upcomingTrip ? (
            <Pressable onPress={() => handleTripPress(upcomingTrip)}>
              <Card variant="elevated" padding="none" style={styles.tripCard}>
                <View
                  style={[
                    styles.tripImagePlaceholder,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <MapPin size={32} color="#FFFFFF" />
                </View>
                <CardContent style={styles.tripContent}>
                  <Badge variant="primary" size="sm">
                    In {getDaysUntilTrip(upcomingTrip)} days
                  </Badge>
                  <Text style={[styles.tripTitle, { color: colors.foreground }]}>
                    {upcomingTrip.title}
                  </Text>
                  <View style={styles.tripMeta}>
                    <MapPin size={14} color={colors.mutedForeground} />
                    <Text style={[styles.tripLocation, { color: colors.mutedForeground }]}>
                      {upcomingTrip.destination.name}
                    </Text>
                  </View>
                  <View style={styles.tripMeta}>
                    <Calendar size={14} color={colors.mutedForeground} />
                    <Text style={[styles.tripDate, { color: colors.mutedForeground }]}>
                      {formatDate(upcomingTrip.dates.start)} - {formatDate(upcomingTrip.dates.end)}
                    </Text>
                  </View>
                  <View style={styles.tripStats}>
                    <View style={styles.tripStat}>
                      <Text style={[styles.tripStatValue, { color: colors.foreground }]}>
                        {upcomingTrip.party.adults + upcomingTrip.party.children}
                      </Text>
                      <Text style={[styles.tripStatLabel, { color: colors.mutedForeground }]}>
                        Travelers
                      </Text>
                    </View>
                    <View style={[styles.tripStatDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.tripStat}>
                      <Text style={[styles.tripStatValue, { color: colors.foreground }]}>
                        {getTripDuration(upcomingTrip)}
                      </Text>
                      <Text style={[styles.tripStatLabel, { color: colors.mutedForeground }]}>
                        Days
                      </Text>
                    </View>
                    <View style={[styles.tripStatDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.tripStat}>
                      <Users size={18} color={colors.primary} />
                      <Text style={[styles.tripStatLabel, { color: colors.mutedForeground }]}>
                        {upcomingTrip.party.adults}A {upcomingTrip.party.children}C
                      </Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </Pressable>
          ) : (
            <View style={[styles.emptyTrip, { backgroundColor: colors.card, ...shadows.sm }]}>
              <MapPin size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyTripText, { color: colors.mutedForeground }]}>
                No upcoming trips
              </Text>
              <Button
                variant="primary"
                size="sm"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setShowCreateSheet(true);
                }}
                leftIcon={<Plus size={16} color="#FFFFFF" />}
              >
                Create Trip
              </Button>
            </View>
          )}
        </Animated.View>

        {/* AI Suggestions */}
        <Animated.View entering={FadeInUp.delay(400)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Suggested Destinations
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsScroll}
          >
            {SUGGESTED_DESTINATIONS.map((place, index) => (
              <Pressable
                key={place.name}
                style={[
                  styles.suggestionCard,
                  {
                    backgroundColor: colors.card,
                    ...shadows.sm,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/(tabs)/chat');
                }}
              >
                <View
                  style={[
                    styles.suggestionImage,
                    { backgroundColor: index % 2 === 0 ? colors.primary : colors.secondary },
                  ]}
                >
                  <Text style={styles.suggestionEmoji}>{place.emoji}</Text>
                </View>
                <Text style={[styles.suggestionName, { color: colors.foreground }]}>
                  {place.name}
                </Text>
                <Text style={[styles.suggestionDesc, { color: colors.mutedForeground }]}>
                  {place.description}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Create Trip CTA */}
        <Animated.View entering={FadeInUp.delay(500)} style={[styles.section, styles.ctaSection]}>
          <Card
            variant="default"
            style={{ backgroundColor: colors.muted }}
            padding="lg"
          >
            <View style={styles.ctaContent}>
              <View style={styles.ctaText}>
                <Text style={[styles.ctaTitle, { color: colors.foreground }]}>
                  Start Planning
                </Text>
                <Text style={[styles.ctaDesc, { color: colors.mutedForeground }]}>
                  Create a new trip and let AI help you plan
                </Text>
              </View>
              <Button
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setShowCreateSheet(true);
                }}
                variant="primary"
                leftIcon={<Plus size={18} color="#FFFFFF" />}
              >
                New Trip
              </Button>
            </View>
          </Card>
        </Animated.View>
      </ScrollView>

      {/* Create Trip Sheet */}
      <CreateTripSheet
        isVisible={showCreateSheet}
        onClose={() => setShowCreateSheet(false)}
        onSubmit={handleCreateTrip}
        isLoading={isLoading}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitleWithPadding: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  quickAction: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tripCard: {
    marginHorizontal: 20,
  },
  tripImagePlaceholder: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripContent: {
    padding: 16,
  },
  tripTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  tripLocation: {
    fontSize: 14,
  },
  tripDate: {
    fontSize: 13,
  },
  tripStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  tripStat: {
    flex: 1,
    alignItems: 'center',
  },
  tripStatValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  tripStatLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  tripStatDivider: {
    width: 1,
    height: 32,
  },
  emptyTrip: {
    marginHorizontal: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
  },
  emptyTripText: {
    fontSize: 14,
  },
  suggestionsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  suggestionCard: {
    width: 140,
    borderRadius: 16,
    overflow: 'hidden',
  },
  suggestionImage: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionEmoji: {
    fontSize: 40,
  },
  suggestionName: {
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  suggestionDesc: {
    fontSize: 12,
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
  },
  ctaSection: {
    paddingHorizontal: 20,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ctaText: {
    flex: 1,
    marginRight: 16,
  },
  ctaTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  ctaDesc: {
    fontSize: 13,
  },
});
