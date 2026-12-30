import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useAccessibility } from '../i18n/AccessibilityContext';

type SchemeSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SchemeSearchBar({
  value,
  onChangeText,
}: SchemeSearchBarProps) {
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t.searchPlaceholder}
        placeholderTextColor="#4B596B"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={t.searchAccessibility}
        accessibilityHint={t.searchHint}
        style={[styles.input, { fontSize: 17 * fontScale }]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.clearSearch}
          onPress={() => onChangeText('')}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearButtonPressed,
          ]}
        >
          <Text style={[styles.clearText, { fontSize: 15 * fontScale }]}>{t.clearSearch}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 60,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#8393A6',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 58,
    paddingHorizontal: 16,
    color: '#17324D',
    fontSize: 16,
  },
  clearButton: {
    minHeight: 48,
    marginRight: 6,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  clearButtonPressed: {
    backgroundColor: '#EDF2F7',
  },
  clearText: {
    color: '#1D4E89',
    fontSize: 14,
    fontWeight: '700',
  },
});
