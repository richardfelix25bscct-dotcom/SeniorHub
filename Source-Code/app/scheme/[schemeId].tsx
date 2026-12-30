import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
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
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useFavorites } from '../../src/i18n/FavoritesContext';
import { useSchemeCatalog } from '../../src/i18n/SchemeCatalogContext';
import { fetchSchemeDetails } from '../../src/data/apiClient';
import type { SchemeTranslation } from '../../src/i18n/schemeTranslations';

type DetailSectionProps = {
  title: string;
  children: ReactNode;
  fontScale: number;
};

function DetailSection({ title, children, fontScale }: DetailSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { fontSize: 21 * fontScale, lineHeight: 29 * fontScale }]}>{title}</Text>
      {children}
    </View>
  );
}

function BulletList({ items, fontScale }: { items: string[]; fontScale: number }) {
  return (
    <View style={styles.bulletList}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bullet} />
          <Text style={[styles.bulletText, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function englishTranslation(scheme: GovernmentScheme): SchemeTranslation {
  return {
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
}

export default function SchemeDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { favorites, isLoading: favoritesLoading, isSaving, toggleFavorite } = useFavorites();
  const { schemes, translations } = useSchemeCatalog();
  const { schemeId } = useLocalSearchParams<{ schemeId?: string }>();

  const cachedScheme = schemes.find((item) => item.id === schemeId);
  const [remoteScheme, setRemoteScheme] = useState<GovernmentScheme | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState(false);
  const requestGeneration = useRef(0);

  const loadDetails = useCallback(async () => {
    if (!schemeId) {
      setIsDetailLoading(false);
      return;
    }

    const generation = ++requestGeneration.current;
    setIsDetailLoading(true);
    setDetailError(false);
    try {
      const fetchedScheme = await fetchSchemeDetails(schemeId);
      if (requestGeneration.current === generation) setRemoteScheme(fetchedScheme);
    } catch {
      if (requestGeneration.current === generation) setDetailError(true);
    } finally {
      if (requestGeneration.current === generation) setIsDetailLoading(false);
    }
  }, [schemeId]);

  useEffect(() => {
    void loadDetails();
    return () => {
      requestGeneration.current += 1;
    };
  }, [loadDetails]);

  const scheme = remoteScheme?.id === schemeId ? remoteScheme : cachedScheme;
  const cachedTranslation = scheme ? translations[scheme.id]?.[language] : undefined;
  const local = scheme
    ? language === 'en'
      ? englishTranslation(scheme)
      : cachedTranslation ?? englishTranslation(scheme)
    : null;
  const isFavorite = scheme ? favorites.includes(scheme.id) : false;

  const toggleSchemeFavorite = async (schemeId: string) => {
    try {
      await toggleFavorite(schemeId);
    } catch {
      Alert.alert(t.favoriteActionError);
    }
  };

  const openOfficialLink = async (selectedScheme: GovernmentScheme) => {
    try {
      const canOpen = await Linking.canOpenURL(selectedScheme.applicationUrl);
      if (!canOpen) {
        Alert.alert(t.unableToOpenLink, t.linkConnectionError);
        return;
      }
      await Linking.openURL(selectedScheme.applicationUrl);
    } catch {
      Alert.alert(t.unableToOpenLink, t.linkOpenError);
    }
  };

  if (!scheme) {
    return (
      <View
        style={[
          styles.missingState,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        {isDetailLoading ? <ActivityIndicator size="large" color="#174478" /> : null}
        <Text style={[styles.missingTitle, { fontSize: 26 * fontScale, lineHeight: 34 * fontScale }]}>
          {isDetailLoading ? t.schemeDetailLoading : t.schemeNotFound}
        </Text>
        <Text style={[styles.missingText, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
          {detailError ? t.schemeDetailOffline : t.schemeNotFoundDescription}
        </Text>
        {detailError && !isDetailLoading ? (
          <Pressable
            accessibilityRole="button"
            disabled={isDetailLoading}
            onPress={() => void loadDetails()}
            style={styles.backButton}
          >
            <Text style={[styles.backButtonText, { fontSize: 17 * fontScale }]}>
              {isDetailLoading ? t.schemeDetailLoading : t.schemeApiRetry}
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.backAccessibility}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={[styles.backButtonText, { fontSize: 17 * fontScale }]}>{t.backToSchemes}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.backToPreviousScreen}
        onPress={() => router.back()}
        style={styles.backLink}
      >
        <Text style={[styles.backLinkText, { fontSize: 17 * fontScale }]}>← {t.back}</Text>
      </Pressable>

      {isDetailLoading ? (
        <View style={styles.statusCard}>
          <ActivityIndicator size="small" color="#174478" />
          <Text style={[styles.statusText, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>
            {t.schemeDetailLoading}
          </Text>
        </View>
      ) : null}
      {detailError ? (
        <Text accessibilityRole="alert" style={[styles.offlineWarning, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
          {t.schemeDetailOffline}
        </Text>
      ) : null}

      <View style={styles.hero}>
        <View style={styles.categoryBadge}>
          <Text style={[styles.categoryText, { fontSize: 14 * fontScale }]}>
            {scheme.category === 'Pension' ? t.pension :
              scheme.category === 'Healthcare' ? t.healthcare :
              scheme.category === 'Travel' ? t.travel : t.other}
          </Text>
        </View>
        <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>{local?.name}</Text>
        <Text style={[styles.department, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>{local?.department}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? t.favoriteRemove : t.favoriteSave}
          accessibilityState={{ selected: isFavorite, disabled: favoritesLoading || isSaving }}
          disabled={favoritesLoading || isSaving}
          onPress={() => void toggleSchemeFavorite(scheme.id)}
          style={({ pressed }) => [
            styles.favoriteButton,
            pressed && styles.applicationButtonPressed,
            (favoritesLoading || isSaving) && styles.disabledButton,
          ]}
        >
          <Text style={[styles.favoriteButtonText, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>
            {isFavorite ? '★ ' : '☆ '}{isFavorite ? t.favoriteRemove : t.favoriteSave}
          </Text>
        </Pressable>
      </View>

      <DetailSection title={t.description} fontScale={fontScale}>
        <Text style={[styles.bodyText, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>{local?.description}</Text>
      </DetailSection>

      <DetailSection title={t.benefits} fontScale={fontScale}>
        <BulletList items={local?.benefits ?? []} fontScale={fontScale} />
      </DetailSection>

      <DetailSection title={t.eligibilityConditions} fontScale={fontScale}>
        <BulletList items={local?.eligibilityConditions ?? []} fontScale={fontScale} />
      </DetailSection>

      <DetailSection title={t.requiredDocuments} fontScale={fontScale}>
        <BulletList items={local?.requiredDocuments ?? []} fontScale={fontScale} />
      </DetailSection>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { fontSize: 21 * fontScale, lineHeight: 29 * fontScale }]}>{t.officialApplicationLink}</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={local?.applicationLabel}
          onPress={() => openOfficialLink(scheme)}
          style={({ pressed }) => [
            styles.applicationButton,
            pressed && styles.applicationButtonPressed,
          ]}
        >
          <Text style={[styles.applicationButtonText, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>{local?.applicationLabel}</Text>
        </Pressable>
        <Text style={[styles.linkHint, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
          {t.officialLinkHint}
        </Text>
      </View>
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
  backLink: {
    alignSelf: 'flex-start',
    minHeight: 52,
    justifyContent: 'center',
    marginBottom: 8,
  },
  backLinkText: {
    color: '#1D4E89',
    fontSize: 16,
    fontWeight: '700',
  },
  hero: {
    borderRadius: 20,
    backgroundColor: '#17324D',
    padding: 22,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#DCEAFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  categoryText: {
    color: '#17324D',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    marginTop: 14,
    color: '#FFFFFF',
    fontSize: 27,
    lineHeight: 35,
    fontWeight: '700',
  },
  department: {
    marginTop: 10,
    color: '#D7E6F7',
    fontSize: 16,
    lineHeight: 22,
  },
  favoriteButton: {
    minHeight: 56,
    marginTop: 16,
    alignSelf: 'flex-start',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  favoriteButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  section: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#AAB8C8',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  sectionTitle: {
    color: '#17324D',
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '700',
  },
  bodyText: {
    marginTop: 10,
    color: '#3F4E62',
    fontSize: 16,
    lineHeight: 24,
  },
  bulletList: {
    marginTop: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1D4E89',
    marginTop: 8,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    color: '#4F6072',
    fontSize: 16,
    lineHeight: 24,
  },
  applicationButton: {
    minHeight: 60,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  applicationButtonPressed: {
    opacity: 0.82,
  },
  disabledButton: {
    opacity: 0.58,
  },
  applicationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '700',
  },
  linkHint: {
    marginTop: 10,
    color: '#4B596B',
    fontSize: 13,
    lineHeight: 19,
  },
  missingState: {
    flex: 1,
    backgroundColor: '#F5F8FC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  statusCard: {
    minHeight: 58,
    marginBottom: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#AAB8C8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  statusText: {
    flex: 1,
    color: '#35465B',
    fontWeight: '600',
  },
  offlineWarning: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFF0D5',
    color: '#6E4014',
    padding: 14,
    fontWeight: '700',
  },
  missingTitle: {
    color: '#17324D',
    fontSize: 24,
    fontWeight: '700',
  },
  missingText: {
    marginTop: 8,
    color: '#5A6878',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  backButton: {
    minHeight: 60,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
