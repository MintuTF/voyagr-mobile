// Core Types - matching web app

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Trip {
  id: string;
  user_id: string;
  title: string;
  destination: {
    name: string;
    place_id?: string;
    coordinates?: { lat: number; lng: number };
  };
  dates: {
    start: string;
    end: string;
  };
  party: {
    adults: number;
    children: number;
    infants: number;
  };
  status: 'planning' | 'upcoming' | 'in_progress' | 'completed' | 'archived';
  budget_range?: [number, number];
  privacy: 'private' | 'shared';
  created_at: string;
  updated_at: string;
}

export type CardType = 'hotel' | 'spot' | 'food' | 'activity' | 'note';
export type CardLabel = 'considering' | 'shortlist' | 'confirmed';

export interface Card {
  id: string;
  trip_id: string;
  type: CardType;
  payload: CardPayload;
  labels: CardLabel[];
  favorite: boolean;
  day?: number;
  time_slot?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface CardPayload {
  name: string;
  address?: string;
  coordinates?: { lat: number; lng: number };
  photos?: string[];
  rating?: number;
  review_count?: number;
  price_level?: number;
  price_range?: string;
  description?: string;
  opening_hours?: string[];
  amenities?: string[];
  cuisine_type?: string;
  dietary_tags?: string[];
  duration?: string;
  notes?: string;
}

export interface PlaceCard {
  id: string;
  type: CardType;
  name: string;
  address?: string;
  coordinates?: { lat: number; lng: number };
  photos?: string[];
  rating?: number;
  review_count?: number;
  price_level?: number;
  price_range?: string;
  price?: number;
  description?: string;
  opening_hours?: string[];
}

export interface Message {
  id: string;
  trip_id?: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  cards?: PlaceCard[];
  tool_calls?: ToolCall[];
  citations?: Citation[];
  created_at: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result?: unknown;
}

export interface Citation {
  title: string;
  url: string;
}

export interface ShareLink {
  id: string;
  trip_id: string;
  token: string;
  role: 'viewer' | 'commenter' | 'editor';
  expires_at?: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  short_description?: string;
  price: number;
  image: string;
  affiliate_url: string;
  category: string;
  tags: string[];
  rating: number;
  review_count: number;
  budget_tier: 'budget' | 'mid' | 'premium';
}

// View types
export type TripView = 'map' | 'board' | 'itinerary';

// Create/Update types
export interface CreateTripData {
  title: string;
  destination: {
    name: string;
    place_id?: string;
    coordinates?: { lat: number; lng: number };
  };
  dates: {
    start: string;
    end: string;
  };
  party: {
    adults: number;
    children: number;
    infants: number;
  };
  budget_range?: [number, number];
}

export interface CreateCardData {
  trip_id: string;
  type: CardType;
  payload: CardPayload;
  labels?: CardLabel[];
}

export interface UpdateCardData {
  labels?: CardLabel[];
  favorite?: boolean;
  day?: number;
  time_slot?: string;
  order?: number;
  payload?: Partial<CardPayload>;
}
