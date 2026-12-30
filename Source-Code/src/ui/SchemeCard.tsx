import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GovernmentScheme } from '../domain/schemes';
import { useLanguage } from '../i18n/LanguageContext';
import { schemeTranslations } from '../i18n/schemeTranslations';

type SchemeCardProps = {
  scheme: GovernmentScheme;
  onApply: (scheme: GovernmentScheme) => void;
  onOpenDetails: (scheme: GovernmentScheme) => void;
};

export function SchemeCard({ scheme, onApply, onOpenDetails }: SchemeCardProps) {
  const { language, t } = useLanguage();
  const local = schemeTranslations[scheme.id][language];
  return (
    <View style={styles.card}>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>
          {scheme.category === 'Pension' ? t.pension :
            scheme.category === 'Healthcare' ? t.healthcare :
            scheme.category === 'Travel' ? t.travel : t.other}
        </Text>
      </View>

      <Text style={styles.title}>{local.name}</Text>
      <Text style={styles.description}>{local.description}</Text>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>{t.benefit}</Text>
        <Text style={styles.detailText}>{local.benefit}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>{t.eligibility}</Text>
        <Text style={styles.detailText}>{local.eligibility}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View details for ${scheme.name}`}
          onPress={() => onOpenDetails(scheme)}
          style={({ pressed }) => [
            styles.detailsButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.detailsText}>{t.viewDetails}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open application website for ${scheme.name}`}
          onPress={() => onApply(scheme)}
          style={({ pressed }) => [
            styles.applyButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.applyText}>{t.officialLink}</Text>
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
    borderColor: '#DDE6F2',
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
    minHeight: 52,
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
    minHeight: 52,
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
