import { Tabs } from 'expo-router';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function TabsLayout() {
  const { t } = useLanguage();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1D4E89',
        tabBarInactiveTintColor: '#68758A',
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarItemStyle: { paddingVertical: 4 },
        tabBarStyle: { minHeight: 64 },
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
