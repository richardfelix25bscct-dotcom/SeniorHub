from app.data.schemes import GOVERNMENT_SCHEMES
from app.schemas.schemes import EligibilityCheckRequest, EligibilityMatchRead


def check_eligibility(
    responses: EligibilityCheckRequest,
) -> list[EligibilityMatchRead]:
    matches: list[EligibilityMatchRead] = []
    is_senior = responses.age >= 60

    if is_senior and responses.household_meets_income_criteria != "no":
        matches.append(
            EligibilityMatchRead(
                scheme_id="ignaps",
                reason="pension",
                needs_verification=responses.household_meets_income_criteria == "not_sure",
            )
        )

    if responses.family_listed_for_pmjay != "no":
        matches.append(
            EligibilityMatchRead(
                scheme_id="pmjay",
                reason="healthcare",
                needs_verification=responses.family_listed_for_pmjay == "not_sure",
            )
        )

    if is_senior and responses.interested_in_savings_scheme == "yes":
        matches.append(
            EligibilityMatchRead(
                scheme_id="shg",
                reason="savings",
                needs_verification=True,
            )
        )

    if is_senior and responses.interested_in_rail_benefits == "yes":
        matches.append(
            EligibilityMatchRead(
                scheme_id="concession",
                reason="travel",
                needs_verification=True,
            )
        )

    if is_senior and responses.interested_in_tax_benefits == "yes":
        matches.append(
            EligibilityMatchRead(
                scheme_id="tax",
                reason="tax",
                needs_verification=True,
            )
        )

    scheme_ids = {scheme.id for scheme in GOVERNMENT_SCHEMES}
    if any(match.scheme_id not in scheme_ids for match in matches):
        raise RuntimeError("Eligibility rules reference an unknown scheme.")
    return matches
