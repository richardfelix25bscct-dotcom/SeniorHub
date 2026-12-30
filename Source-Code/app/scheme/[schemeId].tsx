import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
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
import { GOVERNMENT_SCHEMES, type GovernmentScheme } from '../../src/domain/schemes';

type DetailSectionProps = {
  title: string;
  children: ReactNode;
};

function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.bulletList}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bullet} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export default function SchemeDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { schemeId } = useLocalSearchParams<{ schemeId?: string }>();

  const scheme = useMemo(
    () => GOVERNMENT_SCHEMES.find((item) => item.id === schemeId),
    [schemeId],
  );

  const openOfficialLink = async (selectedScheme: GovernmentScheme) => {
    try {
      const canOpen = await Linking.canOpenURL(selectedScheme.applicationUrl);
      if (!canOpen) {
        Alert.alert('Unable to open link', 'Please check your internet connection and try again.');
        return;
      }
      await Linking.openURL(selectedScheme.applicationUrl);
    } catch {
      Alert.alert('Unable to open link', 'The official application page could not be opened.');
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
        <Text style={styles.missingTitle}>Scheme not found</Text>
        <Text style={styles.missingText}>
          This scheme may no longer be available or the link is incomplete.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back to government schemes"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Back to Schemes</Text>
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
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        style={styles.backLink}
      >
        <Text style={styles.backLinkText}>← Back</Text>
      </Pressable>

      <View style={styles.hero}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{scheme.category}</Text>
        </View>
        <Text style={styles.title}>{scheme.name}</Text>
        <Text style={styles.department}>{scheme.department}</Text>
      </View>

      <DetailSection title="Description">
        <Text style={styles.bodyText}>{scheme.description}</Text>
      </DetailSection>

      <DetailSection title="Benefits">
        <BulletList items={scheme.benefits} />
      </DetailSection>

      <DetailSection title="Eligibility Conditions">
        <BulletList items={scheme.eligibilityConditions} />
      </DetailSection>

      <DetailSection title="Required Documents">
        <BulletList items={scheme.requiredDocuments} />
      </DetailSection>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Official Application Link</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={scheme.applicationLabel}
          onPress={() => openOfficialLink(scheme)}
          style={({ pressed }) => [
            styles.applicationButton,
            pressed && styles.applicationButtonPressed,
          ]}
        >
          <Text style={styles.applicationButtonText}>{scheme.applicationLabel}</Text>
        </Pressable>
        <Text style={styles.linkHint}>
          Always verify current rules and eligibility on the official government website.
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
    minHeight: 44,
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
  section: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DDE6F2',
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
    color: '#4F6072',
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
    minHeight: 54,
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
  applicationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '700',
  },
  linkHint: {
    marginTop: 10,
    color: '#68758A',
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
    minHeight: 52,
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
