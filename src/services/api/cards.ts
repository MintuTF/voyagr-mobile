import { apiClient } from './client';
import { Card, CreateCardData, UpdateCardData } from '../../types';

// Mock data for demo mode
const MOCK_CARDS: Card[] = [
  {
    id: 'c1',
    trip_id: '1',
    type: 'hotel',
    payload: {
      name: 'Park Hyatt Tokyo',
      address: '3-7-1-2 Nishi Shinjuku, Shinjuku',
      coordinates: { lat: 35.6897, lng: 139.6917 },
      photos: ['https://example.com/photo1.jpg'],
      rating: 4.8,
      review_count: 2500,
      price_range: '$400-600/night',
      amenities: ['Pool', 'Spa', 'Gym', 'Restaurant'],
    },
    labels: ['confirmed'],
    favorite: true,
    day: 1,
    order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'c2',
    trip_id: '1',
    type: 'food',
    payload: {
      name: 'Sukiyabashi Jiro',
      address: 'Tsukamoto Sogyo Building, 4-2-15 Ginza',
      coordinates: { lat: 35.6721, lng: 139.7636 },
      photos: ['https://example.com/photo2.jpg'],
      rating: 4.9,
      review_count: 500,
      price_level: 4,
      cuisine_type: 'Sushi',
    },
    labels: ['considering'],
    favorite: false,
    order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'c3',
    trip_id: '1',
    type: 'activity',
    payload: {
      name: 'teamLab Borderless',
      address: 'Azabudai Hills, Minato City',
      coordinates: { lat: 35.6605, lng: 139.7337 },
      photos: ['https://example.com/photo3.jpg'],
      rating: 4.7,
      review_count: 15000,
      price: 3800,
      duration: '2-3 hours',
      description: 'Immersive digital art museum',
    },
    labels: ['shortlist'],
    favorite: true,
    order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'c4',
    trip_id: '1',
    type: 'spot',
    payload: {
      name: 'Senso-ji Temple',
      address: '2-3-1 Asakusa, Taito City',
      coordinates: { lat: 35.7148, lng: 139.7967 },
      photos: ['https://example.com/photo4.jpg'],
      rating: 4.6,
      review_count: 50000,
      description: 'Ancient Buddhist temple with iconic red gate',
    },
    labels: ['confirmed'],
    favorite: false,
    day: 2,
    order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const USE_MOCK = !process.env.EXPO_PUBLIC_API_URL;

export async function getCardsByTripId(tripId: string): Promise<Card[]> {
  if (USE_MOCK) {
    return Promise.resolve(MOCK_CARDS.filter((c) => c.trip_id === tripId));
  }
  return apiClient.get<Card[]>('/cards', { trip_id: tripId });
}

export async function getCardById(id: string): Promise<Card | null> {
  if (USE_MOCK) {
    const card = MOCK_CARDS.find((c) => c.id === id);
    return Promise.resolve(card || null);
  }
  return apiClient.get<Card>(`/cards/${id}`);
}

export async function createCard(data: CreateCardData): Promise<Card | null> {
  if (USE_MOCK) {
    const newCard: Card = {
      id: `c${Date.now()}`,
      ...data,
      labels: data.labels || ['considering'],
      favorite: false,
      order: MOCK_CARDS.length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_CARDS.push(newCard);
    return Promise.resolve(newCard);
  }
  return apiClient.post<Card>('/cards', data);
}

export async function updateCard(
  id: string,
  updates: UpdateCardData
): Promise<Card | null> {
  if (USE_MOCK) {
    const index = MOCK_CARDS.findIndex((c) => c.id === id);
    if (index !== -1) {
      MOCK_CARDS[index] = {
        ...MOCK_CARDS[index],
        ...updates,
        payload: { ...MOCK_CARDS[index].payload, ...updates.payload },
        updated_at: new Date().toISOString(),
      };
      return Promise.resolve(MOCK_CARDS[index]);
    }
    return Promise.resolve(null);
  }
  return apiClient.patch<Card>(`/cards/${id}`, updates);
}

export async function deleteCard(id: string): Promise<void> {
  if (USE_MOCK) {
    const index = MOCK_CARDS.findIndex((c) => c.id === id);
    if (index !== -1) {
      MOCK_CARDS.splice(index, 1);
    }
    return Promise.resolve();
  }
  return apiClient.delete(`/cards/${id}`);
}
