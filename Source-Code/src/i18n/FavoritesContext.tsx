import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadSchemeFavourites, saveSchemeFavourites } from '../data/schemeFavourites';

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
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const retryLoad = useCallback(async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      setFavorites(await loadSchemeFavourites());
    } catch {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void retryLoad();
  }, [retryLoad]);

  const toggleFavorite = useCallback(async (schemeId: string) => {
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
      await saveSchemeFavourites(nextFavorites);
      setFavorites(nextFavorites);
    } finally {
      setIsSaving(false);
    }
  }, [favorites, isLoading, isSaving, loadError]);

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
