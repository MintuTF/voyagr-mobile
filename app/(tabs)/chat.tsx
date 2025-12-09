import React, { useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Sparkles, Hotel, Utensils, Camera, Loader2 } from 'lucide-react-native';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../src/theme';
import { IconButton } from '../../src/components/common';
import { PlaceCard } from '../../src/components/cards/PlaceCard';
import { CardDetailSheet } from '../../src/components/sheets/CardDetailSheet';
import { useChatStore } from '../../src/store/chatStore';
import { useTripStore } from '../../src/store/tripStore';
import { PlaceCard as PlaceCardType, Message, CardType } from '../../src/types';

const QUICK_ACTIONS = [
  { label: 'Hotels', icon: Hotel, query: 'Find me hotels with good reviews' },
  { label: 'Food', icon: Utensils, query: 'Recommend restaurants nearby' },
  { label: 'Activities', icon: Camera, query: 'What activities should I do?' },
];

export default function ChatScreen() {
  const { colors, borderRadius, shadows } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<PlaceCardType | null>(null);
  const [selectedType, setSelectedType] = useState<CardType>('spot');
  const [showDetailSheet, setShowDetailSheet] = useState(false);

  const { messages, suggestedPlaces, isLoading, sendMessage, clearSuggestions } = useChatStore();
  const { currentTrip, addCard } = useTripStore();

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const messageText = inputText.trim();
    setInputText('');

    await sendMessage(currentTrip?.id, messageText);

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [inputText, isLoading, currentTrip?.id, sendMessage]);

  const handleQuickAction = (query: string) => {
    setInputText(query);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePlacePress = (place: PlaceCardType) => {
    setSelectedPlace(place);
    setSelectedType(place.type);
    setShowDetailSheet(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isUser = item.role === 'user';

    return (
      <Animated.View
        entering={FadeInUp.delay(index * 50).springify()}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.aiMessageContainer,
        ]}
      >
        {!isUser && (
          <View
            style={[
              styles.aiAvatar,
              { backgroundColor: colors.primary },
            ]}
          >
            <Sparkles size={16} color="#FFFFFF" />
          </View>
        )}
        <View
          style={[
            styles.messageBubble,
            isUser
              ? { backgroundColor: colors.primary }
              : { backgroundColor: colors.card, ...shadows.sm },
          ]}
        >
          <Text
            style={[
              styles.messageText,
              { color: isUser ? '#FFFFFF' : colors.foreground },
            ]}
          >
            {item.text}
          </Text>
        </View>
      </Animated.View>
    );
  };

  const renderPlaceCards = () => {
    if (suggestedPlaces.length === 0) return null;

    return (
      <Animated.View entering={FadeIn.delay(200)} style={styles.cardsSection}>
        <Text style={[styles.cardsSectionTitle, { color: colors.foreground }]}>
          Suggestions
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsScrollContent}
        >
          {suggestedPlaces.map((place, index) => (
            <PlaceCard
              key={place.id}
              place={place}
              variant="default"
              showAddButton={!!currentTrip}
              onPress={() => handlePlacePress(place)}
              onAdd={() => handleAddToTrip(place)}
            />
          ))}
        </ScrollView>
      </Animated.View>
    );
  };

  const renderTypingIndicator = () => {
    if (!isLoading) return null;

    return (
      <Animated.View
        entering={FadeIn}
        style={[styles.messageContainer, styles.aiMessageContainer]}
      >
        <View
          style={[
            styles.aiAvatar,
            { backgroundColor: colors.primary },
          ]}
        >
          <Sparkles size={16} color="#FFFFFF" />
        </View>
        <View
          style={[
            styles.messageBubble,
            { backgroundColor: colors.card, ...shadows.sm },
          ]}
        >
          <View style={styles.typingIndicator}>
            <View style={[styles.typingDot, { backgroundColor: colors.mutedForeground }]} />
            <View style={[styles.typingDot, { backgroundColor: colors.mutedForeground }]} />
            <View style={[styles.typingDot, { backgroundColor: colors.mutedForeground }]} />
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerContent}>
          <View
            style={[
              styles.headerIcon,
              { backgroundColor: colors.primary },
            ]}
          >
            <Sparkles size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              AI Travel Assistant
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
              {currentTrip ? `Planning: ${currentTrip.title}` : 'Powered by GPT-4'}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        ListFooterComponent={
          <>
            {renderTypingIndicator()}
            {renderPlaceCards()}
          </>
        }
      />

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        {QUICK_ACTIONS.map(({ label, icon: Icon, query }) => (
          <Pressable
            key={label}
            style={[
              styles.quickAction,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.full,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
            onPress={() => handleQuickAction(query)}
          >
            <Icon size={16} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
          ]}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask me anything about travel..."
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              {
                backgroundColor: colors.muted,
                borderRadius: borderRadius.lg,
                color: colors.foreground,
              },
            ]}
            multiline
            maxLength={500}
            editable={!isLoading}
          />
          <IconButton
            icon={<Send size={20} color="#FFFFFF" />}
            variant="primary"
            onPress={handleSend}
            disabled={isLoading || !inputText.trim()}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Card Detail Sheet */}
      <CardDetailSheet
        place={selectedPlace}
        type={selectedType}
        isVisible={showDetailSheet}
        onClose={() => setShowDetailSheet(false)}
        onAddToTrip={() => selectedPlace && handleAddToTrip(selectedPlace)}
        isInTrip={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  headerSubtitle: {
    fontSize: 13,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    maxWidth: '85%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
  },
  aiMessageContainer: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    maxWidth: '100%',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.5,
  },
  cardsSection: {
    marginTop: 16,
    marginBottom: 8,
  },
  cardsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    paddingLeft: 4,
  },
  cardsScrollContent: {
    gap: 12,
    paddingRight: 16,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    gap: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 120,
  },
});
