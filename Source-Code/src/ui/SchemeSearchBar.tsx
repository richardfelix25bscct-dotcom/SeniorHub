import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type SchemeSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SchemeSearchBar({
  value,
  onChangeText,
}: SchemeSearchBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search scheme name or keyword"
        placeholderTextColor="#68758A"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search government schemes"
        accessibilityHint="Search by scheme name or keyword"
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear scheme search"
          onPress={() => onChangeText('')}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearButtonPressed,
          ]}
        >
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 56,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD7E5',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 54,
    paddingHorizontal: 16,
    color: '#17324D',
    fontSize: 16,
  },
  clearButton: {
    minHeight: 44,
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
