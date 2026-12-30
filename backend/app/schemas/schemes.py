from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

SchemeCategory = Literal["Pension", "Healthcare", "Travel", "Other"]
EligibilityAnswer = Literal["yes", "no", "not_sure"]
EligibilityReason = Literal["pension", "healthcare", "savings", "travel", "tax"]


class CamelCaseModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class GovernmentSchemeRead(CamelCaseModel):
    id: str
    name: str
    department: str
    category: SchemeCategory
    description: str
    benefit: str
    benefits: list[str]
    eligibility: str
    eligibility_conditions: list[str]
    required_documents: list[str]
    application_url: str
    application_label: str


class EligibilityCheckRequest(CamelCaseModel):
    age: int = Field(ge=1, le=120)
    household_meets_income_criteria: EligibilityAnswer
    family_listed_for_pmjay: EligibilityAnswer
    interested_in_savings_scheme: EligibilityAnswer
    interested_in_rail_benefits: EligibilityAnswer
    interested_in_tax_benefits: EligibilityAnswer


class EligibilityMatchRead(CamelCaseModel):
    scheme_id: str
    reason: EligibilityReason
    needs_verification: bool


class EligibilityResultRead(CamelCaseModel):
    matches: list[EligibilityMatchRead]
