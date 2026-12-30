import { Tabs } from 'expo-router';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';

export default function TabsLayout() {
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#174478',
        tabBarInactiveTintColor: '#49576A',
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: 13 * fontScale, fontWeight: '700' },
        tabBarItemStyle: { minHeight: 68, paddingVertical: 6 },
        tabBarStyle: { minHeight: 76, paddingTop: 4, paddingBottom: 4 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.navHome }} />
      <Tabs.Screen name="schemes" options={{ title: t.navSchemes }} />
      <Tabs.Screen name="eligibility" options={{ title: t.navEligibility }} />
      <Tabs.Screen name="documents" options={{ title: t.navDocuments }} />
      <Tabs.Screen name="favourites" options={{ title: t.navFavourites }} />
      <Tabs.Screen name="settings" options={{ title: t.navSettings }} />
    </Tabs>
  );
}
