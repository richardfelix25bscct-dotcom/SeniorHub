import { Stack } from 'expo-router';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AccessibilityProvider } from '../src/i18n/AccessibilityContext';
import { FavoritesProvider } from '../src/i18n/FavoritesContext';

export default function RootLayout() {
  return (
    <AccessibilityProvider>
      <LanguageProvider>
        <FavoritesProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </FavoritesProvider>
      </LanguageProvider>
    </AccessibilityProvider>
  );
}
