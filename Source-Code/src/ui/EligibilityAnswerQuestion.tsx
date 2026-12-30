import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { EligibilityAnswer } from '../domain/eligibility';
import { useAccessibility } from '../i18n/AccessibilityContext';

type EligibilityAnswerQuestionProps = {
  label: string;
  value: EligibilityAnswer;
  options: Array<{ value: EligibilityAnswer; label: string }>;
  onChange: (value: EligibilityAnswer) => void;
  disabled?: boolean;
};

export function EligibilityAnswerQuestion({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: EligibilityAnswerQuestionProps) {
  const { fontScale } = useAccessibility();

  return (
    <View style={styles.question}>
      <Text style={[styles.label, { fontSize: 18 * fontScale, lineHeight: 26 * fontScale }]}>
        {label}
      </Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={option.label}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && styles.optionPressed,
                disabled && styles.optionDisabled,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  { fontSize: 16 * fontScale, lineHeight: 23 * fontScale },
                  selected && styles.optionTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  question: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  label: {
    color: '#17324D',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  option: {
    flexGrow: 1,
    minWidth: '28%',
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#718198',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  optionSelected: {
    backgroundColor: '#174478',
    borderColor: '#174478',
  },
  optionPressed: {
    opacity: 0.82,
  },
  optionDisabled: {
    opacity: 0.65,
  },
  optionText: {
    color: '#17324D',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '700',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
});
