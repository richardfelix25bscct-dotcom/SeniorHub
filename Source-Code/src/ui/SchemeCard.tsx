import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GovernmentScheme } from '../domain/schemes';

type SchemeCardProps = {
  scheme: GovernmentScheme;
  onApply: (scheme: GovernmentScheme) => void;
};

export function SchemeCard({ scheme, onApply }: SchemeCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>{scheme.category}</Text>
      </View>

      <Text style={styles.title}>{scheme.name}</Text>
      <Text style={styles.description}>{scheme.description}</Text>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Benefit</Text>
        <Text style={styles.detailText}>{scheme.benefit}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Eligibility</Text>
        <Text style={styles.detailText}>{scheme.eligibility}</Text>
      </View>

      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Open application website for ${scheme.name}`}
        onPress={() => onApply(scheme)}
        style={({ pressed }) => [
          styles.applyButton,
          pressed && styles.applyButtonPressed,
        ]}
      >
        <Text style={styles.applyText}>View / Apply</Text>
      </Pressable>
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
  applyButton: {
    minHeight: 52,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: '#1D4E89',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonPressed: {
    opacity: 0.82,
  },
  applyText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
