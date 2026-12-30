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
  GOVERNMENT_SCHEMES,
  SCHEME_CATEGORIES,
  type GovernmentScheme,
  type SchemeCategory,
} from '../../src/domain/schemes';
import { SchemeCard } from '../../src/ui/SchemeCard';

type SchemeFilter = 'All' | SchemeCategory;

export default function SchemesScreen() {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState<SchemeFilter>('All');

  const filteredSchemes = activeCategory === 'All'
    ? GOVERNMENT_SCHEMES
    : GOVERNMENT_SCHEMES.filter((scheme) => scheme.category === activeCategory);

  const openApplication = async (scheme: GovernmentScheme) => {
    try {
      const canOpen = await Linking.canOpenURL(scheme.applicationUrl);
      if (!canOpen) {
        Alert.alert('Unable to open link', 'Please check your internet connection and try again.');
        return;
      }

      await Linking.openURL(scheme.applicationUrl);
    } catch {
      Alert.alert('Unable to open link', 'The application website could not be opened.');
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
        <Text style={styles.title}>Government Schemes</Text>
        <Text style={styles.description}>
          Browse benefits and official application information for senior citizens.
        </Text>
      </View>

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
                isActive && styles.categoryButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  isActive && styles.categoryButtonTextActive,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.resultsText}>
        {filteredSchemes.length} {filteredSchemes.length === 1 ? 'scheme' : 'schemes'}
      </Text>

      {filteredSchemes.map((scheme) => (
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
    color: '#EAF2FA',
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
    borderColor: '#CBD7E5',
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
});
