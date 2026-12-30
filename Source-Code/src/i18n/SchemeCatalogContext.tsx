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
import { GOVERNMENT_SCHEMES, type GovernmentScheme } from '../domain/schemes';
import {
  loadCachedSchemeCatalog,
  saveCachedSchemeCatalog,
  type SchemeCatalogEntry,
} from '../data/schemeCache';
import { fetchSchemes } from '../data/apiClient';
import { schemeTranslations, type SchemeTranslation } from './schemeTranslations';
import type { AppLanguage } from './translations';

type SchemeCatalogContextValue = {
  schemes: GovernmentScheme[];
  translations: Record<string, Record<AppLanguage, SchemeTranslation>>;
  isLoading: boolean;
  apiError: boolean;
  cacheError: boolean;
  retryLoad: () => Promise<void>;
};

const SchemeCatalogContext = createContext<SchemeCatalogContextValue | null>(null);

function bundleCatalog(): SchemeCatalogEntry[] {
  return GOVERNMENT_SCHEMES.map((scheme) => ({
    scheme,
    translations: schemeTranslations[scheme.id],
  }));
}

function catalogEntryFromApi(scheme: GovernmentScheme): SchemeCatalogEntry {
  const bundled = schemeTranslations[scheme.id];
  if (!bundled) {
    throw new Error(`Missing Tamil scheme translation for ${scheme.id}.`);
  }
  const english: SchemeTranslation = {
    name: scheme.name,
    department: scheme.department,
    description: scheme.description,
    benefit: scheme.benefit,
    benefits: scheme.benefits,
    eligibility: scheme.eligibility,
    eligibilityConditions: scheme.eligibilityConditions,
    requiredDocuments: scheme.requiredDocuments,
    applicationLabel: scheme.applicationLabel,
  };
  return {
    scheme,
    translations: { en: english, ta: bundled.ta },
  };
}

export function SchemeCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState(bundleCatalog);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [cacheError, setCacheError] = useState(false);
  const loadGeneration = useRef(0);

  const retryLoad = useCallback(async () => {
    const generation = ++loadGeneration.current;
    setIsLoading(true);
    setApiError(false);
    setCacheError(false);

    try {
      const savedCatalog = await loadCachedSchemeCatalog();
      if (loadGeneration.current === generation) setCatalog(savedCatalog);
    } catch {
      if (loadGeneration.current === generation) setCacheError(true);
    }

    try {
      const remoteCatalog = (await fetchSchemes()).map(catalogEntryFromApi);
      if (loadGeneration.current !== generation) return;
      setCatalog(remoteCatalog);
      try {
        await saveCachedSchemeCatalog(remoteCatalog);
        if (loadGeneration.current === generation) setCacheError(false);
      } catch {
        if (loadGeneration.current === generation) setCacheError(true);
      }
    } catch {
      if (loadGeneration.current === generation) setApiError(true);
    } finally {
      if (loadGeneration.current === generation) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void retryLoad();
    return () => {
      loadGeneration.current += 1;
    };
  }, [retryLoad]);

  const value = useMemo<SchemeCatalogContextValue>(() => ({
    schemes: catalog.map(({ scheme }) => scheme),
    translations: Object.fromEntries(
      catalog.map(({ scheme, translations }) => [scheme.id, translations]),
    ),
    isLoading,
    apiError,
    cacheError,
    retryLoad,
  }), [catalog, isLoading, apiError, cacheError, retryLoad]);

  return (
    <SchemeCatalogContext.Provider value={value}>
      {children}
    </SchemeCatalogContext.Provider>
  );
}

export function useSchemeCatalog() {
  const context = useContext(SchemeCatalogContext);
  if (!context) {
    throw new Error('useSchemeCatalog must be used within SchemeCatalogProvider');
  }
  return context;
}
