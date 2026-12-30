import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SENIORHUB_ROUTES } from '../../src/navigation/routes';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';

type NavigationCardProps = {
  href: Href;
  title: string;
  description: string;
  symbol: string;
  backgroundColor: string;
  fontScale: number;
};

function NavigationCard({
  href,
  title,
  description,
  symbol,
  backgroundColor,
  fontScale,
}: NavigationCardProps) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${description}`}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={[styles.cardIcon, { backgroundColor }]}>
          <Text style={styles.cardSymbol} accessibilityElementsHidden>
            {symbol}
          </Text>
        </View>
        <Text style={[styles.cardTitle, { fontSize: 19 * fontScale, lineHeight: 27 * fontScale }]}>{title}</Text>
        <Text style={[styles.cardDescription, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>{description}</Text>
      </Pressable>
    </Link>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();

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
      <View style={styles.welcomeCard}>
        <Text style={[styles.eyebrow, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>{t.welcomeEyebrow}</Text>
        <Text style={[styles.welcomeTitle, { fontSize: 30 * fontScale, lineHeight: 39 * fontScale }]}>{t.welcomeTitle}</Text>
        <Text style={[styles.welcomeDescription, { fontSize: 18 * fontScale, lineHeight: 28 * fontScale }]}>
          {t.welcomeDescription}
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { fontSize: 22 * fontScale, lineHeight: 30 * fontScale }]}>{t.homeSectionTitle}</Text>

      <View style={styles.cardGrid}>
        <NavigationCard
          href={SENIORHUB_ROUTES.schemes}
          title={t.governmentSchemes}
          description={t.governmentSchemesDescription}
          symbol="GS"
          backgroundColor="#DCEAFF"
          fontScale={fontScale}
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.eligibility}
          title={t.checkEligibility}
          description={t.checkEligibilityDescription}
          symbol="CE"
          backgroundColor="#DFF3E7"
          fontScale={fontScale}
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.documents}
          title={t.myDocuments}
          description={t.myDocumentsDescription}
          symbol="MD"
          backgroundColor="#FFF0D5"
          fontScale={fontScale}
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.favourites}
          title={t.favourites}
          description={t.favouritesDescription}
          symbol="FV"
          backgroundColor="#F1E4FA"
          fontScale={fontScale}
        />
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
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  welcomeCard: {
    backgroundColor: '#17324D',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  eyebrow: {
    color: '#D7E6F7',
    fontSize: 16,
    fontWeight: '700',
  },
  welcomeTitle: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
  },
  welcomeDescription: {
    marginTop: 12,
    color: '#EAF2FA',
    fontSize: 17,
    lineHeight: 26,
  },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 14,
    color: '#17324D',
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '700',
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '100%',
    minHeight: 150,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#AAB8C8',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  cardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  cardIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSymbol: {
    color: '#17324D',
    fontSize: 16,
    fontWeight: '800',
  },
  cardTitle: {
    marginTop: 16,
    color: '#17324D',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  cardDescription: {
    marginTop: 6,
    color: '#5A6878',
    fontSize: 14,
    lineHeight: 20,
  },
});
