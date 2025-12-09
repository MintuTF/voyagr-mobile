import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { Plus, MoreHorizontal } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Card, CardLabel, CardType } from '../../types';
import { DraggableCard } from './DraggableCard';

interface KanbanColumn {
  id: CardLabel;
  title: string;
  color: string;
}

interface KanbanBoardProps {
  cards: Card[];
  onCardPress?: (card: Card) => void;
  onCardMove?: (cardId: string, newLabel: CardLabel) => void;
  onAddCard?: (label: CardLabel) => void;
}

const COLUMNS: KanbanColumn[] = [
  { id: 'considering', title: 'Considering', color: '#F59E0B' },
  { id: 'shortlist', title: 'Shortlist', color: '#8B5CF6' },
  { id: 'confirmed', title: 'Confirmed', color: '#10B981' },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_WIDTH = SCREEN_WIDTH * 0.75;
const COLUMN_GAP = 16;

export function KanbanBoard({
  cards,
  onCardPress,
  onCardMove,
  onAddCard,
}: KanbanBoardProps) {
  const { colors, borderRadius, shadows } = useTheme();
  const scrollViewRef = React.useRef<ScrollView>(null);

  const getCardsByLabel = useCallback(
    (label: CardLabel): Card[] => {
      return cards
        .filter((card) => card.labels?.includes(label))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    },
    [cards]
  );

  const handleCardPress = useCallback(
    (card: Card) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onCardPress?.(card);
    },
    [onCardPress]
  );

  const handleAddCard = useCallback(
    (label: CardLabel) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onAddCard?.(label);
    },
    [onAddCard]
  );

  const handleMoveCard = useCallback(
    (cardId: string, newLabel: CardLabel) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onCardMove?.(cardId, newLabel);
    },
    [onCardMove]
  );

  const renderColumn = (column: KanbanColumn, index: number) => {
    const columnCards = getCardsByLabel(column.id);

    return (
      <View
        key={column.id}
        style={[
          styles.column,
          {
            backgroundColor: colors.muted,
            borderRadius: borderRadius.lg,
            width: COLUMN_WIDTH,
          },
        ]}
      >
        {/* Column Header */}
        <View style={styles.columnHeader}>
          <View style={styles.columnTitleRow}>
            <View style={[styles.columnIndicator, { backgroundColor: column.color }]} />
            <Text style={[styles.columnTitle, { color: colors.foreground }]}>
              {column.title}
            </Text>
            <View style={[styles.columnCount, { backgroundColor: colors.card }]}>
              <Text style={[styles.columnCountText, { color: colors.mutedForeground }]}>
                {columnCards.length}
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.columnMenu}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <MoreHorizontal size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Column Cards */}
        <ScrollView
          style={styles.columnContent}
          contentContainerStyle={styles.columnContentContainer}
          showsVerticalScrollIndicator={false}
        >
          {columnCards.map((card) => (
            <DraggableCard
              key={card.id}
              card={card}
              onPress={() => handleCardPress(card)}
              onMoveToColumn={(newLabel) => handleMoveCard(card.id, newLabel)}
            />
          ))}

          {/* Add Card Button */}
          <Pressable
            onPress={() => handleAddCard(column.id)}
            style={[
              styles.addCardButton,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                borderColor: colors.border,
              },
            ]}
          >
            <Plus size={18} color={colors.mutedForeground} />
            <Text style={[styles.addCardText, { color: colors.mutedForeground }]}>
              Add a card
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        snapToInterval={COLUMN_WIDTH + COLUMN_GAP}
        decelerationRate="fast"
        pagingEnabled={false}
      >
        {COLUMNS.map((column, index) => renderColumn(column, index))}
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: COLUMN_GAP,
  },
  column: {
    padding: 12,
    maxHeight: '100%',
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  columnTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  columnIndicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
  },
  columnTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  columnCount: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  columnCountText: {
    fontSize: 12,
    fontWeight: '500',
  },
  columnMenu: {
    padding: 4,
  },
  columnContent: {
    flex: 1,
  },
  columnContentContainer: {
    gap: 10,
    paddingBottom: 8,
  },
  addCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addCardText: {
    fontSize: 14,
  },
});
