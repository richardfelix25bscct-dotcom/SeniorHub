import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Platform } from 'react-native';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../data/supabase';

export type SelfRegistrationRole = 'senior' | 'caregiver';

type AuthContextValue = {
  isConfigured: boolean;
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role: SelfRegistrationRole,
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => getSupabaseClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!client) {
      setIsLoading(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    void client.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) setSession(data.session);
      })
      .catch(() => {
        console.error('Unable to restore the Supabase session.');
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    let appStateSubscription: ReturnType<typeof AppState.addEventListener> | undefined;
    if (Platform.OS !== 'web') {
      client.auth.startAutoRefresh();
      appStateSubscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') client.auth.startAutoRefresh();
        else client.auth.stopAutoRefresh();
      });
    }

    return () => {
      active = false;
      subscription.unsubscribe();
      appStateSubscription?.remove();
      client.auth.stopAutoRefresh();
    };
  }, [client]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!client) throw new Error('Supabase is not configured.');
    const { error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
  }, [client]);

  const signUp = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    role: SelfRegistrationRole,
  ) => {
    if (!client) throw new Error('Supabase is not configured.');
    const { data, error } = await client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          requested_role: role,
        },
      },
    });
    if (error) throw error;
    return data.session !== null;
  }, [client]);

  const signOut = useCallback(async () => {
    if (!client) throw new Error('Supabase is not configured.');
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }, [client]);

  const value = useMemo<AuthContextValue>(() => ({
    isConfigured: client !== null,
    isLoading,
    session,
    user: session?.user ?? null,
    signIn,
    signUp,
    signOut,
  }), [client, isLoading, session, signIn, signUp, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
