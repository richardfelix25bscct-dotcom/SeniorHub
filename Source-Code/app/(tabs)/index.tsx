import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SENIORHUB_ROUTES } from '../../src/navigation/routes';

type NavigationCardProps = {
  href: Href;
  title: string;
  description: string;
  symbol: string;
  backgroundColor: string;
};

function NavigationCard({
  href,
  title,
  description,
  symbol,
  backgroundColor,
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
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </Pressable>
    </Link>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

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
        <Text style={styles.eyebrow}>Welcome to SeniorHub</Text>
        <Text style={styles.welcomeTitle}>How can we help you today?</Text>
        <Text style={styles.welcomeDescription}>
          Explore support, check your eligibility, and keep important documents in one place.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>What would you like to do?</Text>

      <View style={styles.cardGrid}>
        <NavigationCard
          href={SENIORHUB_ROUTES.schemes}
          title="Government Schemes"
          description="Discover benefits and support available to you"
          symbol="GS"
          backgroundColor="#DCEAFF"
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.eligibility}
          title="Check Eligibility"
          description="See which schemes you may qualify for"
          symbol="CE"
          backgroundColor="#DFF3E7"
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.documents}
          title="My Documents"
          description="Organise and access your important documents"
          symbol="MD"
          backgroundColor="#FFF0D5"
        />
        <NavigationCard
          href={SENIORHUB_ROUTES.favourites}
          title="Favourites"
          description="Revisit the schemes you saved"
          symbol="FV"
          backgroundColor="#F1E4FA"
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
    width: '48%',
    minHeight: 190,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDE6F2',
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
