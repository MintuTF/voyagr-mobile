import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInUp } from 'react-native-reanimated';
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  ChevronRight,
  Hotel,
  Utensils,
  Camera,
  Landmark,
  Sunrise,
  Sun,
  Moon,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Card, CardType, Trip } from '../../types';
import { Badge } from '../common';

interface ItineraryViewProps {
  trip: Trip;
  cards: Card[];
  onCardPress?: (card: Card) => void;
  onAddCard?: (day: number) => void;
}

interface DayGroup {
  day: number;
  date: Date;
  cards: Card[];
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

const TIME_OF_DAY_ICONS = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Moon,
};

export function ItineraryView({
  trip,
  cards,
  onCardPress,
  onAddCard,
}: ItineraryViewProps) {
  const { colors, borderRadius, shadows } = useTheme();

  // Group cards by day
  const dayGroups = useMemo((): DayGroup[] => {
    const startDate = new Date(trip.dates.start);
    const endDate = new Date(trip.dates.end);
    const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const groups: DayGroup[] = [];

    for (let i = 1; i <= dayCount; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i - 1);

      const dayCards = cards
        .filter((card) => card.day === i && card.labels?.includes('confirmed'))
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      groups.push({
        day: i,
        date,
        cards: dayCards,
      });
    }

    return groups;
  }, [trip, cards]);

  const handleCardPress = useCallback(
    (card: Card) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onCardPress?.(card);
    },
    [onCardPress]
  );

  const handleAddCard = useCallback(
    (day: number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onAddCard?.(day);
    },
    [onAddCard]
  );

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderCard = (card: Card, index: number) => {
    const Icon = TYPE_ICONS[card.type] || Landmark;
    const typeColor = TYPE_COLORS[card.type] || colors.primary;
    const payload = card.payload;

    return (
      <Animated.View
        key={card.id}
        entering={FadeInUp.delay(index * 50)}
      >
        <Pressable
          onPress={() => handleCardPress(card)}
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              ...shadows.sm,
            },
          ]}
        >
          {/* Timeline Indicator */}
          <View style={styles.timelineIndicator}>
            <View style={[styles.timelineDot, { backgroundColor: typeColor }]}>
              <Icon size={12} color="#FFFFFF" />
            </View>
            <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />
          </View>

          {/* Card Content */}
          <View style={styles.cardContent}>
            {/* Card Image */}
            {payload.photos?.[0] && (
              <View style={[styles.cardImage, { borderRadius: borderRadius.sm }]}>
                <Image
                  source={{ uri: payload.photos[0] }}
                  style={styles.image}
                  contentFit="cover"
                />
              </View>
            )}

            {/* Card Info */}
            <View style={styles.cardInfo}>
              <View style={styles.cardHeader}>
                <Badge
                  variant="default"
                  size="sm"
                  style={{ backgroundColor: `${typeColor}20` }}
                >
                  <Text style={{ color: typeColor, fontSize: 11 }}>
                    {card.type.charAt(0).toUpperCase() + card.type.slice(1)}
                  </Text>
                </Badge>
              </View>

              <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
                {payload.name}
              </Text>

              {payload.address && (
                <View style={styles.cardMeta}>
                  <MapPin size={12} color={colors.mutedForeground} />
                  <Text style={[styles.cardMetaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {payload.address}
                  </Text>
                </View>
              )}

              {/* Time slot if available */}
              {card.time_slot && (
                <View style={styles.cardMeta}>
                  <Clock size={12} color={colors.primary} />
                  <Text style={[styles.cardMetaText, { color: colors.primary }]}>
                    {card.time_slot}
                  </Text>
                </View>
              )}
            </View>

            {/* Arrow */}
            <ChevronRight size={18} color={colors.mutedForeground} />
          </View>
        </Pressable>
      </Animated.View>
    );
  };

  const renderDay = (dayGroup: DayGroup) => {
    const isToday = new Date().toDateString() === dayGroup.date.toDateString();

    return (
      <View key={dayGroup.day} style={styles.daySection}>
        {/* Day Header */}
        <View style={styles.dayHeader}>
          <View style={styles.dayInfo}>
            <View style={[styles.dayBadge, { backgroundColor: isToday ? colors.primary : colors.muted }]}>
              <Text style={[styles.dayNumber, { color: isToday ? '#FFFFFF' : colors.foreground }]}>
                {dayGroup.day}
              </Text>
            </View>
            <View>
              <Text style={[styles.dayTitle, { color: colors.foreground }]}>
                Day {dayGroup.day}
              </Text>
              <Text style={[styles.dayDate, { color: colors.mutedForeground }]}>
                {formatDate(dayGroup.date)}
              </Text>
            </View>
          </View>
          {isToday && (
            <Badge variant="primary" size="sm">
              Today
            </Badge>
          )}
        </View>

        {/* Day Cards */}
        <View style={styles.dayCards}>
          {dayGroup.cards.length > 0 ? (
            dayGroup.cards.map((card, index) => renderCard(card, index))
          ) : (
            <View style={[styles.emptyDay, { borderColor: colors.border }]}>
              <Text style={[styles.emptyDayText, { color: colors.mutedForeground }]}>
                No plans yet
              </Text>
            </View>
          )}

          {/* Add Card Button */}
          <Pressable
            onPress={() => handleAddCard(dayGroup.day)}
            style={[
              styles.addButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: borderRadius.md,
              },
            ]}
          >
            <Plus size={16} color={colors.primary} />
            <Text style={[styles.addButtonText, { color: colors.primary }]}>
              Add activity
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Trip Overview Header */}
      <View style={[styles.overviewHeader, { backgroundColor: colors.muted }]}>
        <View style={styles.overviewRow}>
          <Calendar size={16} color={colors.mutedForeground} />
          <Text style={[styles.overviewText, { color: colors.foreground }]}>
            {dayGroups.length} days
          </Text>
        </View>
        <View style={styles.overviewRow}>
          <MapPin size={16} color={colors.mutedForeground} />
          <Text style={[styles.overviewText, { color: colors.foreground }]}>
            {trip.destination.name}
          </Text>
        </View>
      </View>

      {/* Days */}
      {dayGroups.map(renderDay)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    marginBottom: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  overviewText: {
    fontSize: 14,
    fontWeight: '500',
  },
  daySection: {
    marginBottom: 24,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  dayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  dayDate: {
    fontSize: 13,
  },
  dayCards: {
    paddingLeft: 36,
    paddingRight: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  timelineIndicator: {
    width: 32,
    alignItems: 'center',
    paddingTop: 12,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    width: 2,
    top: 36,
    bottom: -12,
    left: 15,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  cardImage: {
    width: 60,
    height: 60,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  cardHeader: {
    flexDirection: 'row',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardMetaText: {
    fontSize: 12,
    flex: 1,
  },
  emptyDay: {
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyDayText: {
    fontSize: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
