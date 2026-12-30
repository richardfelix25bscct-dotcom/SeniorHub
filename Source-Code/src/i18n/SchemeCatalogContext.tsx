import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { GOVERNMENT_SCHEMES, type GovernmentScheme } from '../domain/schemes';
import { loadCachedSchemeCatalog, type SchemeCatalogEntry } from '../data/schemeCache';
import { schemeTranslations, type SchemeTranslation } from './schemeTranslations';
import type { AppLanguage } from './translations';

type SchemeCatalogContextValue = {
  schemes: GovernmentScheme[];
  translations: Record<string, Record<AppLanguage, SchemeTranslation>>;
  loadError: boolean;
};

const SchemeCatalogContext = createContext<SchemeCatalogContextValue | null>(null);

function bundleCatalog(): SchemeCatalogEntry[] {
  return GOVERNMENT_SCHEMES.map((scheme) => ({
    scheme,
    translations: schemeTranslations[scheme.id],
  }));
}

export function SchemeCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState(bundleCatalog);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    loadCachedSchemeCatalog()
      .then((savedCatalog) => {
        if (active) setCatalog(savedCatalog);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<SchemeCatalogContextValue>(() => ({
    schemes: catalog.map(({ scheme }) => scheme),
    translations: Object.fromEntries(
      catalog.map(({ scheme, translations }) => [scheme.id, translations]),
    ),
    loadError,
  }), [catalog, loadError]);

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
