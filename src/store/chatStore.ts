import { create } from 'zustand';
import { Message, PlaceCard } from '../types';
import * as chatApi from '../services/api/chat';

interface ChatState {
  // State
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  streamingContent: string;
  suggestedPlaces: PlaceCard[];
  error: string | null;

  // Actions
  sendMessage: (tripId: string | undefined, content: string) => Promise<void>;
  addMessage: (message: Message) => void;
  clearChat: () => void;
  clearSuggestions: () => void;
  setError: (error: string | null) => void;
}

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm your AI travel assistant. I can help you discover amazing places, plan your itinerary, find hotels, restaurants, and activities. Where would you like to go?",
  created_at: new Date().toISOString(),
};

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [WELCOME_MESSAGE],
  isLoading: false,
  isStreaming: false,
  streamingContent: '',
  suggestedPlaces: [],
  error: null,

  sendMessage: async (tripId: string | undefined, content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      trip_id: tripId,
      role: 'user',
      text: content,
      created_at: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      isStreaming: true,
      streamingContent: '',
      error: null,
    }));

    try {
      // For now, use non-streaming API
      const response = await chatApi.sendMessage(tripId, content, get().messages);

      const assistantMessage: Message = {
        id: response.id || (Date.now() + 1).toString(),
        trip_id: tripId,
        role: 'assistant',
        text: response.text,
        cards: response.cards,
        citations: response.citations,
        created_at: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        suggestedPlaces: response.cards || [],
        isLoading: false,
        isStreaming: false,
      }));
    } catch (error) {
      set({
        isLoading: false,
        isStreaming: false,
        error: error instanceof Error ? error.message : 'Failed to send message',
      });

      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: "I'm sorry, I encountered an error. Please try again.",
        created_at: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, errorMessage],
      }));
    }
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  clearChat: () => {
    set({
      messages: [WELCOME_MESSAGE],
      suggestedPlaces: [],
      error: null,
    });
  },

  clearSuggestions: () => {
    set({ suggestedPlaces: [] });
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
