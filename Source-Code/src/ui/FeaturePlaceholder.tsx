import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type FeatureLink = {
  href: Href;
  label: string;
};

type FeaturePlaceholderProps = {
  title: string;
  description: string;
  links?: FeatureLink[];
};

export function FeaturePlaceholder({
  title,
  description,
  links = [],
}: FeaturePlaceholderProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
      style={styles.scrollView}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>

      {links.map((link) => (
        <Link key={link.label} href={link.href} asChild>
          <Pressable
            style={({ pressed }) => [
              styles.linkButton,
              pressed && styles.linkButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={link.label}
          >
            <Text style={styles.linkText}>{link.label}</Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  header: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE6F2',
    padding: 24,
  },
  title: {
    color: '#17324D',
    fontSize: 30,
    fontWeight: '700',
  },
  description: {
    marginTop: 10,
    color: '#4F6072',
    fontSize: 17,
    lineHeight: 24,
  },
  linkButton: {
    marginTop: 12,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  linkButtonPressed: {
    opacity: 0.82,
  },
  linkText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
