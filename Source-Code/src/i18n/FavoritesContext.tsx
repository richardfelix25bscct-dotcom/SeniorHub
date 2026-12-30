import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { loadSchemeFavourites, saveSchemeFavourites } from '../data/schemeFavourites';
import { useAuth } from './AuthContext';

type FavoritesContextValue = {
  favorites: string[];
  isLoading: boolean;
  loadError: boolean;
  isSaving: boolean;
  toggleFavorite: (schemeId: string) => Promise<void>;
  retryLoad: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const loadGeneration = useRef(0);

  const retryLoad = useCallback(async () => {
    const generation = ++loadGeneration.current;
    setIsLoading(true);
    setLoadError(false);
    if (!userId) {
      setFavorites([]);
      setIsLoading(false);
      return;
    }
    try {
      const savedFavorites = await loadSchemeFavourites(userId);
      if (loadGeneration.current === generation) setFavorites(savedFavorites);
    } catch {
      if (loadGeneration.current === generation) setLoadError(true);
    } finally {
      if (loadGeneration.current === generation) setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setFavorites([]);
    void retryLoad();
    return () => {
      loadGeneration.current += 1;
    };
  }, [retryLoad]);

  const toggleFavorite = useCallback(async (schemeId: string) => {
    if (!userId) {
      throw new Error('Sign in before saving scheme favourites.');
    }
    if (loadError || isLoading) {
      throw new Error('Scheme favourites are not available until saved data loads.');
    }
    if (isSaving) {
      throw new Error('A scheme favourite update is already in progress.');
    }

    const nextFavorites = favorites.includes(schemeId)
      ? favorites.filter((id) => id !== schemeId)
      : [...favorites, schemeId];

    setIsSaving(true);
    try {
      await saveSchemeFavourites(userId, nextFavorites);
      setFavorites(nextFavorites);
    } finally {
      setIsSaving(false);
    }
  }, [favorites, isLoading, isSaving, loadError, userId]);

  const value = useMemo(() => ({
    favorites,
    isLoading,
    loadError,
    isSaving,
    toggleFavorite,
    retryLoad,
  }), [favorites, isLoading, loadError, isSaving, toggleFavorite, retryLoad]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
}
