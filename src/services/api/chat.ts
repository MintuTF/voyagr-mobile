import { apiClient } from './client';
import { Message, PlaceCard, Citation } from '../../types';

interface ChatResponse {
  id: string;
  text: string;
  cards?: PlaceCard[];
  citations?: Citation[];
}

// Mock responses for demo mode
const MOCK_RESPONSES: Record<string, ChatResponse> = {
  default: {
    id: 'mock-1',
    text: "I'd be happy to help you plan your trip! Could you tell me more about what you're looking for? For example:\n\n• **Hotels** - What's your budget and preferred location?\n• **Restaurants** - Any cuisine preferences or dietary restrictions?\n• **Activities** - What kind of experiences interest you?",
  },
  hotel: {
    id: 'mock-hotel',
    text: "I found some great hotel options for you! Here are my top recommendations based on location, reviews, and amenities:",
    cards: [
      {
        id: 'h1',
        type: 'hotel',
        name: 'The Ritz-Carlton',
        address: 'Tokyo Midtown, 9-7-1 Akasaka',
        rating: 4.9,
        review_count: 3200,
        price_range: '$500-800/night',
        photos: [],
      },
      {
        id: 'h2',
        type: 'hotel',
        name: 'Aman Tokyo',
        address: 'Otemachi Tower, 1-5-6 Otemachi',
        rating: 4.8,
        review_count: 1800,
        price_range: '$800-1200/night',
        photos: [],
      },
      {
        id: 'h3',
        type: 'hotel',
        name: 'Hotel Gracery Shinjuku',
        address: '1-19-1 Kabukicho, Shinjuku',
        rating: 4.5,
        review_count: 8500,
        price_range: '$150-250/night',
        photos: [],
      },
    ],
  },
  food: {
    id: 'mock-food',
    text: "Here are some amazing restaurant options! Tokyo has incredible food at every price point:",
    cards: [
      {
        id: 'f1',
        type: 'food',
        name: 'Ichiran Shibuya',
        address: '1-22-7 Jinnan, Shibuya',
        rating: 4.6,
        review_count: 12000,
        price_level: 2,
        photos: [],
      },
      {
        id: 'f2',
        type: 'food',
        name: 'Gonpachi Nishiazabu',
        address: '1-13-11 Nishi Azabu',
        rating: 4.4,
        review_count: 5000,
        price_level: 3,
        photos: [],
      },
    ],
  },
  activity: {
    id: 'mock-activity',
    text: "There's so much to do! Here are some must-see attractions and activities:",
    cards: [
      {
        id: 'a1',
        type: 'activity',
        name: 'Tokyo Skytree',
        address: '1-1-2 Oshiage, Sumida',
        rating: 4.5,
        review_count: 45000,
        price: 2100,
        photos: [],
      },
      {
        id: 'a2',
        type: 'spot',
        name: 'Meiji Shrine',
        address: '1-1 Yoyogikamizonocho, Shibuya',
        rating: 4.7,
        review_count: 35000,
        photos: [],
      },
    ],
  },
};

const USE_MOCK = !process.env.EXPO_PUBLIC_API_URL;

function detectIntent(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('hotel') || lower.includes('stay') || lower.includes('accommodation')) {
    return 'hotel';
  }
  if (lower.includes('food') || lower.includes('restaurant') || lower.includes('eat') || lower.includes('dining')) {
    return 'food';
  }
  if (lower.includes('activity') || lower.includes('thing') || lower.includes('do') || lower.includes('see') || lower.includes('visit')) {
    return 'activity';
  }
  return 'default';
}

export async function sendMessage(
  tripId: string | undefined,
  content: string,
  history: Message[]
): Promise<ChatResponse> {
  if (USE_MOCK) {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const intent = detectIntent(content);
    return MOCK_RESPONSES[intent] || MOCK_RESPONSES.default;
  }

  // Real API call
  const response = await apiClient.post<ChatResponse>('/chat', {
    trip_id: tripId,
    message: content,
    history: history.slice(-10).map((m) => ({
      role: m.role,
      content: m.text,
    })),
  });

  return response;
}

export async function sendMessageStream(
  tripId: string | undefined,
  content: string,
  history: Message[],
  onChunk: (chunk: string) => void,
  onCards: (cards: PlaceCard[]) => void,
  onDone: (citations: Citation[]) => void
): Promise<void> {
  // For now, fall back to non-streaming
  const response = await sendMessage(tripId, content, history);
  onChunk(response.text);
  if (response.cards) {
    onCards(response.cards);
  }
  onDone(response.citations || []);
}
