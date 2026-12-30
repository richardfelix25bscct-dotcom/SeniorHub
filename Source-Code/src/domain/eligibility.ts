import type { GovernmentScheme } from './schemes';
import { GOVERNMENT_SCHEMES } from './schemes';

export type EligibilityAnswer = 'yes' | 'no' | 'not_sure';

export type EligibilityResponses = {
  age: number;
  householdMeetsIncomeCriteria: EligibilityAnswer;
  familyListedForPmjay: EligibilityAnswer;
  interestedInSavingsScheme: EligibilityAnswer;
  interestedInRailBenefits: EligibilityAnswer;
  interestedInTaxBenefits: EligibilityAnswer;
};

export type EligibilityReason =
  | 'pension'
  | 'healthcare'
  | 'savings'
  | 'travel'
  | 'tax';

export type EligibilityMatch = {
  scheme: GovernmentScheme;
  reason: EligibilityReason;
  needsVerification: boolean;
};

export function findPotentiallySuitableSchemes(
  responses: EligibilityResponses,
  schemes: GovernmentScheme[] = GOVERNMENT_SCHEMES,
): EligibilityMatch[] {
  const matches: EligibilityMatch[] = [];
  const isSenior = responses.age >= 60;

  if (
    isSenior
    && responses.householdMeetsIncomeCriteria !== 'no'
  ) {
    matches.push({
      scheme: getScheme('ignaps', schemes),
      reason: 'pension',
      needsVerification: responses.householdMeetsIncomeCriteria === 'not_sure',
    });
  }

  if (responses.familyListedForPmjay !== 'no') {
    matches.push({
      scheme: getScheme('pmjay', schemes),
      reason: 'healthcare',
      needsVerification: responses.familyListedForPmjay === 'not_sure',
    });
  }

  if (isSenior && responses.interestedInSavingsScheme === 'yes') {
    matches.push({
      scheme: getScheme('shg', schemes),
      reason: 'savings',
      needsVerification: true,
    });
  }

  if (isSenior && responses.interestedInRailBenefits === 'yes') {
    matches.push({
      scheme: getScheme('concession', schemes),
      reason: 'travel',
      needsVerification: true,
    });
  }

  if (isSenior && responses.interestedInTaxBenefits === 'yes') {
    matches.push({
      scheme: getScheme('tax', schemes),
      reason: 'tax',
      needsVerification: true,
    });
  }

  return matches;
}

function getScheme(id: string, schemes: GovernmentScheme[]): GovernmentScheme {
  const scheme = schemes.find((item) => item.id === id)
    ?? GOVERNMENT_SCHEMES.find((item) => item.id === id);
  if (!scheme) {
    throw new Error(`Eligibility rule references unknown scheme: ${id}`);
  }
  return scheme;
}
