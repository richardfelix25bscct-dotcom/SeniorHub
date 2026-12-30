import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GovernmentScheme } from '../domain/schemes';
import { useLanguage } from '../i18n/LanguageContext';
import { schemeTranslations } from '../i18n/schemeTranslations';
import { useAccessibility } from '../i18n/AccessibilityContext';

type SchemeCardProps = {
  scheme: GovernmentScheme;
  onApply: (scheme: GovernmentScheme) => void;
  onOpenDetails: (scheme: GovernmentScheme) => void;
};

export function SchemeCard({ scheme, onApply, onOpenDetails }: SchemeCardProps) {
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const local = schemeTranslations[scheme.id][language];
  return (
    <View style={styles.card}>
      <View style={styles.categoryBadge}>
        <Text style={[styles.categoryText, { fontSize: 14 * fontScale }]}>
          {scheme.category === 'Pension' ? t.pension :
            scheme.category === 'Healthcare' ? t.healthcare :
            scheme.category === 'Travel' ? t.travel : t.other}
        </Text>
      </View>

      <Text style={[styles.title, { fontSize: 22 * fontScale, lineHeight: 30 * fontScale }]}>{local.name}</Text>
      <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>{local.description}</Text>

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { fontSize: 16 * fontScale }]}>{t.benefit}</Text>
        <Text style={[styles.detailText, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>{local.benefit}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { fontSize: 16 * fontScale }]}>{t.eligibility}</Text>
        <Text style={[styles.detailText, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>{local.eligibility}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t.viewDetails}: ${local.name}`}
          onPress={() => onOpenDetails(scheme)}
          style={({ pressed }) => [
            styles.detailsButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.detailsText, { fontSize: 16 * fontScale }]}>{t.viewDetails}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${t.officialLink}: ${local.name}`}
          onPress={() => onApply(scheme)}
          style={({ pressed }) => [
            styles.applyButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.applyText, { fontSize: 16 * fontScale }]}>{t.officialLink}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#AAB8C8',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#E8F0FA',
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
    color: '#17324D',
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#5A6878',
    fontSize: 16,
    lineHeight: 23,
  },
  detailRow: {
    marginTop: 14,
  },
  detailLabel: {
    color: '#17324D',
    fontSize: 14,
    fontWeight: '700',
  },
  detailText: {
    marginTop: 4,
    color: '#4F6072',
    fontSize: 15,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  detailsButton: {
    flex: 1,
    minHeight: 60,
    marginTop: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1D4E89',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButton: {
    flex: 1,
    minHeight: 60,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.82,
  },
  detailsText: {
    color: '#1D4E89',
    fontSize: 15,
    fontWeight: '700',
  },
  applyText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
