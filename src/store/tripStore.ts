import { create } from 'zustand';
import { Trip, Card, TripView, CreateTripData, CreateCardData, UpdateCardData } from '../types';
import * as tripApi from '../services/api/trips';
import * as cardApi from '../services/api/cards';

interface TripState {
  // State
  trips: Trip[];
  currentTrip: Trip | null;
  cards: Card[];
  activeView: TripView;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  // Trip actions
  fetchTrips: () => Promise<void>;
  fetchTripById: (id: string) => Promise<void>;
  createTrip: (data: CreateTripData) => Promise<Trip | null>;
  updateTrip: (id: string, updates: Partial<Trip>) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
  setCurrentTrip: (trip: Trip | null) => void;

  // Card actions
  fetchCards: (tripId: string) => Promise<void>;
  addCard: (data: CreateCardData) => Promise<Card | null>;
  updateCard: (cardId: string, updates: UpdateCardData) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;
  moveCard: (cardId: string, newLabel: string, day?: number) => void;
  reorderCards: (cardIds: string[], day?: number) => void;

  // View actions
  setActiveView: (view: TripView) => void;
  clearError: () => void;
}

export const useTripStore = create<TripState>((set, get) => ({
  trips: [],
  currentTrip: null,
  cards: [],
  activeView: 'board',
  isLoading: false,
  isSaving: false,
  error: null,

  // Trip actions
  fetchTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const trips = await tripApi.getTrips();
      set({ trips, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch trips'
      });
    }
  },

  fetchTripById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const [trip, cards] = await Promise.all([
        tripApi.getTripById(id),
        cardApi.getCardsByTripId(id),
      ]);
      set({ currentTrip: trip, cards, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch trip'
      });
    }
  },

  createTrip: async (data: CreateTripData) => {
    set({ isSaving: true, error: null });
    try {
      const trip = await tripApi.createTrip(data);
      if (trip) {
        set((state) => ({
          trips: [trip, ...state.trips],
          isSaving: false,
        }));
      }
      return trip;
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to create trip'
      });
      return null;
    }
  },

  updateTrip: async (id: string, updates: Partial<Trip>) => {
    set({ isSaving: true, error: null });
    try {
      const updated = await tripApi.updateTrip(id, updates);
      if (updated) {
        set((state) => ({
          trips: state.trips.map((t) => (t.id === id ? updated : t)),
          currentTrip: state.currentTrip?.id === id ? updated : state.currentTrip,
          isSaving: false,
        }));
      }
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to update trip'
      });
    }
  },

  deleteTrip: async (id: string) => {
    set({ isSaving: true, error: null });
    try {
      await tripApi.deleteTrip(id);
      set((state) => ({
        trips: state.trips.filter((t) => t.id !== id),
        currentTrip: state.currentTrip?.id === id ? null : state.currentTrip,
        isSaving: false,
      }));
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to delete trip'
      });
    }
  },

  setCurrentTrip: (trip: Trip | null) => set({ currentTrip: trip }),

  // Card actions
  fetchCards: async (tripId: string) => {
    try {
      const cards = await cardApi.getCardsByTripId(tripId);
      set({ cards });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch cards'
      });
    }
  },

  addCard: async (data: CreateCardData) => {
    set({ isSaving: true, error: null });
    try {
      const card = await cardApi.createCard(data);
      if (card) {
        set((state) => ({
          cards: [...state.cards, card],
          isSaving: false,
        }));
      }
      return card;
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to add card'
      });
      return null;
    }
  },

  updateCard: async (cardId: string, updates: UpdateCardData) => {
    // Optimistic update
    set((state) => ({
      cards: state.cards.map((c) =>
        c.id === cardId ? { ...c, ...updates } : c
      ),
    }));

    try {
      await cardApi.updateCard(cardId, updates);
    } catch (error) {
      // Revert on error
      get().fetchCards(get().currentTrip?.id || '');
      set({
        error: error instanceof Error ? error.message : 'Failed to update card'
      });
    }
  },

  deleteCard: async (cardId: string) => {
    // Optimistic update
    const previousCards = get().cards;
    set((state) => ({
      cards: state.cards.filter((c) => c.id !== cardId),
    }));

    try {
      await cardApi.deleteCard(cardId);
    } catch (error) {
      // Revert on error
      set({
        cards: previousCards,
        error: error instanceof Error ? error.message : 'Failed to delete card'
      });
    }
  },

  moveCard: (cardId: string, newLabel: string, day?: number) => {
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId
          ? { ...card, labels: [newLabel as any], day }
          : card
      ),
    }));

    // Sync with server
    const card = get().cards.find((c) => c.id === cardId);
    if (card) {
      cardApi.updateCard(cardId, { labels: [newLabel as any], day });
    }
  },

  reorderCards: (cardIds: string[], day?: number) => {
    set((state) => ({
      cards: state.cards.map((card) => {
        const index = cardIds.indexOf(card.id);
        if (index !== -1) {
          return { ...card, order: index, day };
        }
        return card;
      }),
    }));
  },

  // View actions
  setActiveView: (view: TripView) => set({ activeView: view }),
  clearError: () => set({ error: null }),
}));
