import { Stack } from 'expo-router';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AccessibilityProvider } from '../src/i18n/AccessibilityContext';

export default function RootLayout() {
  return (
    <AccessibilityProvider>
      <LanguageProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </LanguageProvider>
    </AccessibilityProvider>
  );
}
