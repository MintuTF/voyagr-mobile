import { create } from 'zustand';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../services/supabase/client';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<{ error?: Error }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  loading: true,
  initialized: false,

  initialize: async () => {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Running in demo mode.');
      set({ loading: false, initialized: true });
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      set({
        session,
        user: session?.user ?? null,
        loading: false,
        initialized: true,
      });

      // Listen for auth changes
      supabase.auth.onAuthStateChange((event, session) => {
        set({ session, user: session?.user ?? null });
      });
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ loading: false, initialized: true });
    }
  },

  signInWithMagicLink: async (email: string) => {
    if (!isSupabaseConfigured()) {
      return { error: new Error('Supabase not configured') };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: 'voyagr://auth/callback',
        },
      });

      if (error) throw error;
      return {};
    } catch (error) {
      return { error: error as Error };
    }
  },

  signOut: async () => {
    if (!isSupabaseConfigured()) {
      set({ user: null, session: null });
      return;
    }

    await supabase.auth.signOut();
    set({ user: null, session: null });
  },

  refreshSession: async () => {
    if (!isSupabaseConfigured()) return;

    const {
      data: { session },
    } = await supabase.auth.refreshSession();
    set({ session, user: session?.user ?? null });
  },
}));
