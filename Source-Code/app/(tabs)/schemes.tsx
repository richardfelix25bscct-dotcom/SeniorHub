import { useState } from 'react';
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
import {
  SCHEME_CATEGORIES,
  type GovernmentScheme,
  type SchemeCategory,
} from '../../src/domain/schemes';
import { SchemeCard } from '../../src/ui/SchemeCard';
import { SchemeSearchBar } from '../../src/ui/SchemeSearchBar';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useSchemeCatalog } from '../../src/i18n/SchemeCatalogContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';

type SchemeFilter = 'All' | SchemeCategory;

export default function SchemesScreen() {
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { schemes, translations, loadError } = useSchemeCatalog();
  const [activeCategory, setActiveCategory] = useState<SchemeFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSchemes = schemes.filter((scheme) => {
    const matchesCategory = activeCategory === 'All'
      || scheme.category === activeCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const local = translations[scheme.id][language];
    const searchableText = [
      local.name,
      local.department,
      scheme.category,
      local.description,
      local.benefit,
      local.eligibility,
      ...local.benefits,
      ...local.eligibilityConditions,
      ...local.requiredDocuments,
    ].join(' ').toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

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
        {
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 32,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>{t.governmentSchemes}</Text>
        <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
          {language === 'ta'
            ? 'முதியோருக்கான நன்மைகள் மற்றும் அதிகாரப்பூர்வ விண்ணப்ப தகவல்களைப் பாருங்கள்.'
            : 'Browse benefits and official application information for senior citizens.'}
        </Text>
      </View>

      <SchemeSearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      {loadError ? (
        <Text accessibilityRole="alert" style={[styles.cacheWarning, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
          {t.schemeCacheLoadWarning}
        </Text>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {SCHEME_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <Pressable
              key={category}
              onPress={() => setActiveCategory(category)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              style={[
                styles.categoryButton,
                { minHeight: 52 },
                isActive && styles.categoryButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  { fontSize: 16 * fontScale },
                  isActive && styles.categoryButtonTextActive,
                ]}
              >
                {category === 'All' ? t.all :
                  category === 'Pension' ? t.pension :
                  category === 'Healthcare' ? t.healthcare :
                  category === 'Travel' ? t.travel : t.other}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.resultsText, { fontSize: 16 * fontScale, lineHeight: 23 * fontScale }]}>
        {filteredSchemes.length} {filteredSchemes.length === 1 ? t.schemeCountSingular : t.schemeCountPlural}
      </Text>

      {filteredSchemes.length > 0 ? (
        filteredSchemes.map((scheme) => (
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
        ))
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, { fontSize: 22 * fontScale, lineHeight: 30 * fontScale }]}>{t.noSchemes}</Text>
          <Text style={[styles.emptyText, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
            {t.noSchemesDescription}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search and category filters"
            onPress={() => {
              setSearchQuery('');
              setActiveCategory('All');
            }}
            style={styles.resetButton}
          >
            <Text style={[styles.resetButtonText, { fontSize: 17 * fontScale }]}>{t.resetFilters}</Text>
          </Pressable>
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
    paddingHorizontal: 22,
    paddingVertical: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 23,
  },
  categories: {
    paddingTop: 18,
    paddingBottom: 6,
    gap: 8,
  },
  categoryButton: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#8393A6',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  categoryButtonActive: {
    borderColor: '#1D4E89',
    backgroundColor: '#1D4E89',
  },
  categoryButtonText: {
    color: '#17324D',
    fontSize: 15,
    fontWeight: '700',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  resultsText: {
    marginTop: 12,
    marginBottom: 10,
    color: '#5A6878',
    fontSize: 14,
    fontWeight: '600',
  },
  cacheWarning: {
    marginTop: 12,
    color: '#8B1E16',
    fontWeight: '700',
  },
  emptyState: {
    minHeight: 220,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDE6F2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#17324D',
    fontSize: 21,
    fontWeight: '700',
  },
  emptyText: {
    marginTop: 8,
    color: '#5A6878',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  resetButton: {
    minHeight: 60,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
