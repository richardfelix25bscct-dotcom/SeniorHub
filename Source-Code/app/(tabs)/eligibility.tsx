import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  findPotentiallySuitableSchemes,
  type EligibilityAnswer,
  type EligibilityMatch,
  type EligibilityReason,
  type EligibilityResponses,
} from '../../src/domain/eligibility';
import { fetchEligibilityResults } from '../../src/data/apiClient';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useAuth } from '../../src/i18n/AuthContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useSchemeCatalog } from '../../src/i18n/SchemeCatalogContext';
import { EligibilityAnswerQuestion } from '../../src/ui/EligibilityAnswerQuestion';

type DraftAnswers = Omit<EligibilityResponses, 'age'> & { age: string };
type AnswerField = keyof Omit<EligibilityResponses, 'age'>;

const INITIAL_ANSWERS: DraftAnswers = {
  age: '',
  householdMeetsIncomeCriteria: 'not_sure',
  familyListedForPmjay: 'not_sure',
  interestedInSavingsScheme: 'not_sure',
  interestedInRailBenefits: 'not_sure',
  interestedInTaxBenefits: 'not_sure',
};

function getReasonText(reason: EligibilityReason, t: ReturnType<typeof useLanguage>['t']) {
  switch (reason) {
    case 'pension':
      return t.eligibilityReasonPension;
    case 'healthcare':
      return t.eligibilityReasonHealthcare;
    case 'savings':
      return t.eligibilityReasonSavings;
    case 'travel':
      return t.eligibilityReasonTravel;
    case 'tax':
      return t.eligibilityReasonTax;
  }
}

function EligibilityResultCard({ match }: { match: EligibilityMatch }) {
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { translations } = useSchemeCatalog();
  const scheme = translations[match.scheme.id]?.[language];
  const schemeName = scheme?.name ?? match.scheme.name;

  return (
    <View style={styles.resultCard}>
      <View
        style={[
          styles.statusBadge,
          match.needsVerification ? styles.reviewBadge : styles.potentialBadge,
        ]}
      >
        <Text style={styles.statusText}>
          {match.needsVerification ? t.eligibilityReviewStatus : t.eligibilityPotentialStatus}
        </Text>
      </View>
      <Text style={[styles.resultTitle, { fontSize: 21 * fontScale, lineHeight: 29 * fontScale }]}>
        {schemeName}
      </Text>
      <Text style={[styles.resultReason, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>
        {getReasonText(match.reason, t)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.viewDetails}: ${schemeName}`}
        onPress={() => router.push({
          pathname: '/scheme/[schemeId]',
          params: { schemeId: match.scheme.id },
        })}
        style={({ pressed }) => [
          styles.detailsButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={[styles.detailsButtonText, { fontSize: 16 * fontScale }]}>
          {t.viewDetails}
        </Text>
      </Pressable>
    </View>
  );
}

export default function EligibilityScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { session } = useAuth();
  const { schemes } = useSchemeCatalog();
  const [answers, setAnswers] = useState<DraftAnswers>(INITIAL_ANSWERS);
  const [ageError, setAgeError] = useState(false);
  const [matches, setMatches] = useState<EligibilityMatch[] | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [apiFallback, setApiFallback] = useState(false);

  const answerOptions: Array<{ value: EligibilityAnswer; label: string }> = [
    { value: 'yes', label: t.answerYes },
    { value: 'no', label: t.answerNo },
    { value: 'not_sure', label: t.answerNotSure },
  ];

  const updateAnswer = (field: AnswerField, value: EligibilityAnswer) => {
    setAnswers((current) => ({ ...current, [field]: value }));
    setMatches(null);
  };

  const checkEligibility = async () => {
    const age = Number(answers.age);
    if (!answers.age.trim() || !Number.isInteger(age) || age < 1 || age > 120) {
      setAgeError(true);
      setMatches(null);
      setApiFallback(false);
      return;
    }

    setAgeError(false);
    setMatches(null);
    setApiFallback(false);
    setIsChecking(true);
    const responses: EligibilityResponses = {
      ...answers,
      age,
    };
    try {
      const apiMatches = await fetchEligibilityResults(responses, session?.access_token ?? null);
      const schemesById = new Map(schemes.map((scheme) => [scheme.id, scheme]));
      setMatches(apiMatches.map((match) => {
        const scheme = schemesById.get(match.schemeId);
        if (!scheme) throw new Error('Eligibility API returned an unknown scheme.');
        return {
          scheme,
          reason: match.reason,
          needsVerification: match.needsVerification,
        };
      }));
    } catch {
      setApiFallback(true);
      setMatches(findPotentiallySuitableSchemes(responses, schemes));
    } finally {
      setIsChecking(false);
    }
  };

  const resetChecker = () => {
    setAnswers(INITIAL_ANSWERS);
    setAgeError(false);
    setMatches(null);
    setApiFallback(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>
          {t.eligibilityTitle}
        </Text>
        <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
          {t.eligibilityDescription}
        </Text>
      </View>

      <View style={styles.ageCard}>
        <Text style={[styles.questionTitle, { fontSize: 19 * fontScale, lineHeight: 27 * fontScale }]}>
          {t.eligibilityAgeQuestion}
        </Text>
        <TextInput
          value={answers.age}
          onChangeText={(age) => {
            setAnswers((current) => ({ ...current, age: age.replace(/[^0-9]/g, '').slice(0, 3) }));
            setAgeError(false);
            setMatches(null);
          }}
          editable={!isChecking}
          placeholder={t.eligibilityAgePlaceholder}
          placeholderTextColor="#4B596B"
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={3}
          accessibilityLabel={t.eligibilityAgeQuestion}
          accessibilityHint={t.eligibilityAgeError}
          style={[
            styles.ageInput,
            { fontSize: 18 * fontScale },
            ageError && styles.ageInputError,
          ]}
        />
        {ageError ? (
          <Text accessibilityRole="alert" style={[styles.errorText, { fontSize: 15 * fontScale }]}>
            {t.eligibilityAgeError}
          </Text>
        ) : null}
      </View>

      <Text style={[styles.questionsHeading, { fontSize: 22 * fontScale, lineHeight: 30 * fontScale }]}>
        {t.eligibilityQuestionsTitle}
      </Text>

      <EligibilityAnswerQuestion
        label={t.eligibilityHouseholdQuestion}
        value={answers.householdMeetsIncomeCriteria}
        options={answerOptions}
        disabled={isChecking}
        onChange={(value) => updateAnswer('householdMeetsIncomeCriteria', value)}
      />
      <EligibilityAnswerQuestion
        label={t.eligibilityPmjayQuestion}
        value={answers.familyListedForPmjay}
        options={answerOptions}
        disabled={isChecking}
        onChange={(value) => updateAnswer('familyListedForPmjay', value)}
      />
      <EligibilityAnswerQuestion
        label={t.eligibilitySavingsQuestion}
        value={answers.interestedInSavingsScheme}
        options={answerOptions}
        disabled={isChecking}
        onChange={(value) => updateAnswer('interestedInSavingsScheme', value)}
      />
      <EligibilityAnswerQuestion
        label={t.eligibilityTravelQuestion}
        value={answers.interestedInRailBenefits}
        options={answerOptions}
        disabled={isChecking}
        onChange={(value) => updateAnswer('interestedInRailBenefits', value)}
      />
      <EligibilityAnswerQuestion
        label={t.eligibilityTaxQuestion}
        value={answers.interestedInTaxBenefits}
        options={answerOptions}
        disabled={isChecking}
        onChange={(value) => updateAnswer('interestedInTaxBenefits', value)}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isChecking }}
        disabled={isChecking}
        onPress={() => void checkEligibility()}
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.buttonPressed,
          isChecking && styles.disabledButton,
        ]}
      >
        {isChecking ? <ActivityIndicator color="#FFFFFF" size="small" /> : null}
        <Text style={[styles.primaryButtonText, { fontSize: 18 * fontScale, lineHeight: 26 * fontScale }]}>
          {isChecking ? t.eligibilityChecking : t.checkEligibilityAction}
        </Text>
      </Pressable>

      {matches !== null ? (
        <View style={styles.results}>
          {apiFallback ? (
            <Text accessibilityRole="alert" style={[styles.fallbackWarning, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
              {t.eligibilityApiFallback}
            </Text>
          ) : null}
          <Text style={[styles.resultsTitle, { fontSize: 24 * fontScale, lineHeight: 32 * fontScale }]}>
            {matches.length > 0 ? t.eligibilityResultTitle : t.eligibilityNoMatches}
          </Text>
          <Text style={[styles.resultsDescription, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>
            {matches.length > 0 ? t.eligibilityResultDescription : t.eligibilityNoMatchesDescription}
          </Text>

          {matches.map((match) => (
            <EligibilityResultCard key={match.scheme.id} match={match} />
          ))}

          <Text style={[styles.disclaimer, { fontSize: 14 * fontScale, lineHeight: 21 * fontScale }]}>
            {t.eligibilityDisclaimer}
          </Text>

          <Pressable
            accessibilityRole="button"
            disabled={isChecking}
            onPress={resetChecker}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.resetButtonText, { fontSize: 17 * fontScale }]}>
              {t.resetEligibility}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    borderRadius: 20,
    backgroundColor: '#17324D',
    padding: 22,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    lineHeight: 38,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 26,
  },
  ageCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  questionTitle: {
    color: '#17324D',
    fontSize: 19,
    lineHeight: 27,
    fontWeight: '700',
  },
  ageInput: {
    minHeight: 60,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#718198',
    borderRadius: 12,
    paddingHorizontal: 16,
    color: '#17324D',
    fontSize: 18,
  },
  ageInputError: {
    borderColor: '#9E2F1E',
    borderWidth: 2,
  },
  errorText: {
    marginTop: 8,
    color: '#8B1E16',
    fontWeight: '700',
  },
  questionsHeading: {
    marginTop: 24,
    color: '#17324D',
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 62,
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: '#174478',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.82,
  },
  disabledButton: {
    opacity: 0.65,
  },
  results: {
    marginTop: 26,
  },
  fallbackWarning: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFF0D5',
    color: '#6E4014',
    padding: 14,
    fontWeight: '700',
  },
  resultsTitle: {
    color: '#17324D',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
  },
  resultsDescription: {
    marginTop: 6,
    color: '#3F4E62',
    fontSize: 16,
    lineHeight: 24,
  },
  resultCard: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  reviewBadge: {
    backgroundColor: '#FFF0D5',
  },
  potentialBadge: {
    backgroundColor: '#DFF3E7',
  },
  statusText: {
    color: '#17324D',
    fontSize: 14,
    fontWeight: '700',
  },
  resultTitle: {
    marginTop: 12,
    color: '#17324D',
    fontSize: 21,
    lineHeight: 29,
    fontWeight: '700',
  },
  resultReason: {
    marginTop: 8,
    color: '#3F4E62',
    fontSize: 16,
    lineHeight: 24,
  },
  detailsButton: {
    minHeight: 56,
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#174478',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  detailsButtonText: {
    color: '#174478',
    fontSize: 16,
    fontWeight: '700',
  },
  disclaimer: {
    marginTop: 16,
    color: '#3F4E62',
    fontSize: 14,
    lineHeight: 21,
  },
  resetButton: {
    minHeight: 58,
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: '#174478',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
