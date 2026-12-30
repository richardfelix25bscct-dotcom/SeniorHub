import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { GovernmentScheme } from '../domain/schemes';
import { useLanguage } from '../i18n/LanguageContext';
import { useSchemeCatalog } from '../i18n/SchemeCatalogContext';
import { useAccessibility } from '../i18n/AccessibilityContext';
import { useFavorites } from '../i18n/FavoritesContext';

type SchemeCardProps = {
  scheme: GovernmentScheme;
  onApply: (scheme: GovernmentScheme) => void;
  onOpenDetails: (scheme: GovernmentScheme) => void;
};

export function SchemeCard({ scheme, onApply, onOpenDetails }: SchemeCardProps) {
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { translations } = useSchemeCatalog();
  const { favorites, isLoading: favoritesLoading, isSaving, toggleFavorite } = useFavorites();
  const local = translations[scheme.id][language];
  const isFavorite = favorites.includes(scheme.id);

  const onToggleFavorite = async () => {
    try {
      await toggleFavorite(scheme.id);
    } catch {
      Alert.alert(t.favoriteActionError);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeading}>
        <View style={styles.categoryBadge}>
          <Text style={[styles.categoryText, { fontSize: 14 * fontScale }]}>
            {scheme.category === 'Pension' ? t.pension :
              scheme.category === 'Healthcare' ? t.healthcare :
              scheme.category === 'Travel' ? t.travel : t.other}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? t.favoriteRemove : t.favoriteSave}
          accessibilityState={{ selected: isFavorite, disabled: favoritesLoading || isSaving }}
          disabled={favoritesLoading || isSaving}
          onPress={() => void onToggleFavorite()}
          style={({ pressed }) => [
            styles.favoriteButton,
            pressed && styles.buttonPressed,
            (favoritesLoading || isSaving) && styles.buttonDisabled,
          ]}
        >
          <Text style={[styles.favoriteIcon, { fontSize: 25 * fontScale }]}>
            {isFavorite ? '★' : '☆'}
          </Text>
          <Text style={[styles.favoriteLabel, { fontSize: 13 * fontScale }]}>
            {isFavorite ? t.favoriteSaved : t.favoriteSave}
          </Text>
        </Pressable>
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
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#E8F0FA',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  favoriteButton: {
    minWidth: 52,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#718198',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  favoriteIcon: {
    color: '#174478',
    fontSize: 25,
    lineHeight: 28,
    fontWeight: '700',
  },
  favoriteLabel: {
    color: '#17324D',
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
    fontWeight: '700',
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
  buttonDisabled: {
    opacity: 0.58,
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
