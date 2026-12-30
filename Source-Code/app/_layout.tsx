import { Stack } from 'expo-router';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AccessibilityProvider } from '../src/i18n/AccessibilityContext';
import { FavoritesProvider } from '../src/i18n/FavoritesContext';
import { SchemeCatalogProvider } from '../src/i18n/SchemeCatalogContext';

export default function RootLayout() {
  return (
    <AccessibilityProvider>
      <LanguageProvider>
        <FavoritesProvider>
          <SchemeCatalogProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </SchemeCatalogProvider>
        </FavoritesProvider>
      </LanguageProvider>
    </AccessibilityProvider>
  );
}
