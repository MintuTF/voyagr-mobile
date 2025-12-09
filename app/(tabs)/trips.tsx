import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Plus,
  MapPin,
  Calendar,
  Grid3X3,
  List,
} from 'lucide-react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../src/theme';
import { Card, Badge, IconButton, EmptyState } from '../../src/components/common';
import { CreateTripSheet } from '../../src/components/trip/CreateTripSheet';
import { useTripStore } from '../../src/store/tripStore';
import { Trip, CreateTripData } from '../../src/types';

export default function TripsScreen() {
  const router = useRouter();
  const { colors, borderRadius } = useTheme();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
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

  const getStatus = (trip: Trip): 'planning' | 'upcoming' | 'completed' => {
    const now = new Date();
    const startDate = new Date(trip.dates.start);
    const endDate = new Date(trip.dates.end);

    if (now > endDate) return 'completed';
    if (now >= startDate && now <= endDate) return 'upcoming';
    return 'planning';
  };

  const filteredTrips = trips.filter((trip) => {
    const status = getStatus(trip);
    if (activeFilter === 'all') return true;
    if (activeFilter === 'upcoming') return status !== 'completed';
    return status === 'completed';
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'primary';
      case 'planning':
        return 'warning';
      case 'completed':
        return 'success';
      default:
        return 'default';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderTrip = ({ item, index }: { item: Trip; index: number }) => {
    const status = getStatus(item);

    return (
      <Animated.View entering={FadeInUp.delay(index * 100).springify()}>
        <Card
          variant="elevated"
          padding="none"
          onPress={() => handleTripPress(item)}
          style={styles.tripCard}
        >
          <View
            style={[
              styles.tripImage,
              { backgroundColor: index % 2 === 0 ? colors.primary : colors.secondary },
            ]}
          >
            <MapPin size={32} color="#FFFFFF" />
          </View>
          <View style={styles.tripContent}>
            <View style={styles.tripHeader}>
              <Badge variant={getStatusColor(status) as any} size="sm">
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            </View>
            <Text style={[styles.tripTitle, { color: colors.foreground }]}>
              {item.title}
            </Text>
            <View style={styles.tripMeta}>
              <MapPin size={14} color={colors.mutedForeground} />
              <Text style={[styles.tripDestination, { color: colors.mutedForeground }]}>
                {item.destination.name}
              </Text>
            </View>
            <View style={styles.tripMeta}>
              <Calendar size={14} color={colors.mutedForeground} />
              <Text style={[styles.tripDate, { color: colors.mutedForeground }]}>
                {formatDate(item.dates.start)} - {formatDate(item.dates.end)}
              </Text>
            </View>
            <Text style={[styles.tripPlaces, { color: colors.primary }]}>
              {item.party.adults + item.party.children} travelers
            </Text>
          </View>
        </Card>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>My Trips</Text>
        <View style={styles.headerActions}>
          <IconButton
            icon={
              viewMode === 'grid' ? (
                <List size={20} color={colors.foreground} />
              ) : (
                <Grid3X3 size={20} color={colors.foreground} />
              )
            }
            variant="ghost"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setViewMode(viewMode === 'grid' ? 'list' : 'grid');
            }}
          />
          <IconButton
            icon={<Plus size={20} color="#FFFFFF" />}
            variant="primary"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowCreateSheet(true);
            }}
          />
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {(['all', 'upcoming', 'completed'] as const).map((filter) => (
          <Pressable
            key={filter}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveFilter(filter);
            }}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  activeFilter === filter ? colors.primary : colors.card,
                borderRadius: borderRadius.full,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color: activeFilter === filter ? '#FFFFFF' : colors.foreground,
                },
              ]}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Trips List */}
      {filteredTrips.length === 0 && !isLoading ? (
        <EmptyState
          icon={<MapPin size={48} color={colors.mutedForeground} />}
          title="No trips yet"
          description="Start planning your next adventure"
          actionLabel="Create Trip"
          onAction={() => setShowCreateSheet(true)}
        />
      ) : (
        <FlatList
          data={filteredTrips}
          renderItem={renderTrip}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      )}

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
    gap: 16,
  },
  tripCard: {
    overflow: 'hidden',
  },
  tripImage: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripContent: {
    padding: 16,
  },
  tripHeader: {
    marginBottom: 8,
  },
  tripTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  tripDestination: {
    fontSize: 14,
  },
  tripDate: {
    fontSize: 13,
  },
  tripPlaces: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
  },
});
