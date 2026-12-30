import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useAuth } from '../../src/i18n/AuthContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';

export default function TabsLayout() {
  const { isLoading, user } = useAuth();
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#174478" />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;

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

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F8FC',
  },
});
