import { router } from 'expo-router';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { GovernmentScheme } from '../../src/domain/schemes';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useFavorites } from '../../src/i18n/FavoritesContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useSchemeCatalog } from '../../src/i18n/SchemeCatalogContext';
import { SchemeCard } from '../../src/ui/SchemeCard';

export default function FavouritesScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { favorites, isLoading, loadError, retryLoad } = useFavorites();
  const { schemes } = useSchemeCatalog();
  const savedSchemes = favorites
    .map((id) => schemes.find((scheme) => scheme.id === id))
    .filter((scheme): scheme is GovernmentScheme => scheme !== undefined);

  const openApplication = async (scheme: GovernmentScheme) => {
    try {
      const canOpen = await Linking.canOpenURL(scheme.applicationUrl);
      if (!canOpen) {
        Alert.alert(t.unableToOpenLink, t.linkConnectionError);
        return;
      }
      await Linking.openURL(scheme.applicationUrl);
    } catch {
      Alert.alert(t.unableToOpenLink, t.linkOpenError);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>
          {t.favouritesTitle}
        </Text>
        <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
          {t.favouritesScreenDescription}
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.messageCard}>
          <Text style={[styles.messageText, { fontSize: 17 * fontScale }]}>
            {t.documentsLoading}
          </Text>
        </View>
      ) : loadError ? (
        <View style={styles.messageCard}>
          <Text accessibilityRole="alert" style={[styles.errorText, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>
            {t.favoriteLoadError}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void retryLoad()}
            style={styles.primaryButton}
          >
            <Text style={[styles.primaryButtonText, { fontSize: 17 * fontScale }]}>
              {t.favoriteRetry}
            </Text>
          </Pressable>
        </View>
      ) : savedSchemes.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, { fontSize: 23 * fontScale, lineHeight: 31 * fontScale }]}>
            {t.favoriteEmptyTitle}
          </Text>
          <Text style={[styles.emptyDescription, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>
            {t.favoriteEmptyDescription}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/schemes')}
            style={styles.primaryButton}
          >
            <Text style={[styles.primaryButtonText, { fontSize: 17 * fontScale }]}>
              {t.favoriteBrowseSchemes}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.list}>
          {savedSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              onApply={openApplication}
              onOpenDetails={(selectedScheme) => {
                router.push({
                  pathname: '/scheme/[schemeId]',
                  params: { schemeId: selectedScheme.id },
                });
              }}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    borderRadius: 20,
    backgroundColor: '#17324D',
    padding: 22,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    lineHeight: 38,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 26,
  },
  list: {
    marginTop: 18,
  },
  messageCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  messageText: {
    color: '#26384D',
  },
  errorText: {
    color: '#8B1E16',
    fontWeight: '700',
  },
  emptyState: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    color: '#17324D',
    textAlign: 'center',
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '700',
  },
  emptyDescription: {
    marginTop: 8,
    color: '#35465B',
    fontSize: 17,
    lineHeight: 25,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: 58,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: '#174478',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
