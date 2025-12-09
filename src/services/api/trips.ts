import { apiClient } from './client';
import { Trip, CreateTripData } from '../../types';

// Mock data for demo mode
const MOCK_TRIPS: Trip[] = [
  {
    id: '1',
    user_id: 'demo',
    title: 'Tokyo Adventure',
    destination: {
      name: 'Tokyo, Japan',
      coordinates: { lat: 35.6762, lng: 139.6503 },
    },
    dates: {
      start: '2025-01-15',
      end: '2025-01-22',
    },
    party: { adults: 2, children: 0, infants: 0 },
    status: 'upcoming',
    budget_range: [2000, 3000],
    privacy: 'private',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    user_id: 'demo',
    title: 'Paris Getaway',
    destination: {
      name: 'Paris, France',
      coordinates: { lat: 48.8566, lng: 2.3522 },
    },
    dates: {
      start: '2025-02-01',
      end: '2025-02-07',
    },
    party: { adults: 2, children: 0, infants: 0 },
    status: 'planning',
    budget_range: [3000, 4000],
    privacy: 'private',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    user_id: 'demo',
    title: 'Bali Retreat',
    destination: {
      name: 'Bali, Indonesia',
      coordinates: { lat: -8.3405, lng: 115.092 },
    },
    dates: {
      start: '2024-11-10',
      end: '2024-11-17',
    },
    party: { adults: 2, children: 0, infants: 0 },
    status: 'completed',
    budget_range: [1500, 2500],
    privacy: 'private',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const USE_MOCK = !process.env.EXPO_PUBLIC_API_URL;

export async function getTrips(): Promise<Trip[]> {
  if (USE_MOCK) {
    return Promise.resolve(MOCK_TRIPS);
  }
  return apiClient.get<Trip[]>('/trips');
}

export async function getTripById(id: string): Promise<Trip | null> {
  if (USE_MOCK) {
    const trip = MOCK_TRIPS.find((t) => t.id === id);
    return Promise.resolve(trip || null);
  }
  return apiClient.get<Trip>(`/trips/${id}`);
}

export async function createTrip(data: CreateTripData): Promise<Trip | null> {
  if (USE_MOCK) {
    const newTrip: Trip = {
      id: Date.now().toString(),
      user_id: 'demo',
      ...data,
      status: 'planning',
      privacy: 'private',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_TRIPS.unshift(newTrip);
    return Promise.resolve(newTrip);
  }
  return apiClient.post<Trip>('/trips', data);
}

export async function updateTrip(
  id: string,
  updates: Partial<Trip>
): Promise<Trip | null> {
  if (USE_MOCK) {
    const index = MOCK_TRIPS.findIndex((t) => t.id === id);
    if (index !== -1) {
      MOCK_TRIPS[index] = { ...MOCK_TRIPS[index], ...updates };
      return Promise.resolve(MOCK_TRIPS[index]);
    }
    return Promise.resolve(null);
  }
  return apiClient.patch<Trip>(`/trips/${id}`, updates);
}

export async function deleteTrip(id: string): Promise<void> {
  if (USE_MOCK) {
    const index = MOCK_TRIPS.findIndex((t) => t.id === id);
    if (index !== -1) {
      MOCK_TRIPS.splice(index, 1);
    }
    return Promise.resolve();
  }
  return apiClient.delete(`/trips/${id}`);
}

export async function shareTrip(
  id: string,
  role: 'viewer' | 'commenter' | 'editor'
): Promise<{ token: string; url: string }> {
  if (USE_MOCK) {
    return Promise.resolve({
      token: `mock-token-${id}`,
      url: `https://voyagr.app/shared/mock-token-${id}`,
    });
  }
  return apiClient.post(`/trips/${id}/share`, { role });
}
