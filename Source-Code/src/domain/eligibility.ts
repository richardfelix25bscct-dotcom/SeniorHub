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
): EligibilityMatch[] {
  const matches: EligibilityMatch[] = [];
  const isSenior = responses.age >= 60;

  if (
    isSenior
    && responses.householdMeetsIncomeCriteria !== 'no'
  ) {
    matches.push({
      scheme: getScheme('ignaps'),
      reason: 'pension',
      needsVerification: responses.householdMeetsIncomeCriteria === 'not_sure',
    });
  }

  if (responses.familyListedForPmjay !== 'no') {
    matches.push({
      scheme: getScheme('pmjay'),
      reason: 'healthcare',
      needsVerification: responses.familyListedForPmjay === 'not_sure',
    });
  }

  if (isSenior && responses.interestedInSavingsScheme === 'yes') {
    matches.push({
      scheme: getScheme('shg'),
      reason: 'savings',
      needsVerification: true,
    });
  }

  if (isSenior && responses.interestedInRailBenefits === 'yes') {
    matches.push({
      scheme: getScheme('concession'),
      reason: 'travel',
      needsVerification: true,
    });
  }

  if (isSenior && responses.interestedInTaxBenefits === 'yes') {
    matches.push({
      scheme: getScheme('tax'),
      reason: 'tax',
      needsVerification: true,
    });
  }

  return matches;
}

function getScheme(id: string): GovernmentScheme {
  const scheme = GOVERNMENT_SCHEMES.find((item) => item.id === id);
  if (!scheme) {
    throw new Error(`Eligibility rule references unknown scheme: ${id}`);
  }
  return scheme;
}
