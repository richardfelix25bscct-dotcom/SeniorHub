from app.schemas.schemes import GovernmentSchemeRead

GOVERNMENT_SCHEMES = (
    GovernmentSchemeRead(
        id="ignaps",
        name="Indira Gandhi National Old Age Pension",
        department="Ministry of Rural Development",
        category="Pension",
        description=(
            "Monthly financial support for eligible senior citizens living in poor households."
        ),
        benefit="Monthly pension paid through direct benefit transfer.",
        benefits=[
            "Monthly pension through direct benefit transfer",
            "Additional state-level top-up may be available",
        ],
        eligibility="Usually age 60+, subject to state and income criteria.",
        eligibility_conditions=[
            "Applicant is generally aged 60 years or above",
            "Applicant belongs to an eligible below-poverty-line household",
            "State-specific income and domicile rules apply",
        ],
        required_documents=[
            "Proof of age",
            "Identity and address proof",
            "Income or BPL certificate",
            "Bank passbook details",
            "Recent passport-size photograph",
        ],
        application_url="https://services.india.gov.in/service/detail/indira-gandhi-national-old-age-pension-scheme",
        application_label="Open national services application",
    ),
    GovernmentSchemeRead(
        id="pmjay",
        name="Ayushman Bharat - PM-JAY",
        department="National Health Authority",
        category="Healthcare",
        description="Health cover for eligible families at empanelled hospitals.",
        benefit="Coverage of up to Rs. 5 lakh per eligible family per year.",
        benefits=[
            "Cashless secondary and tertiary healthcare",
            "Coverage of eligible pre- and post-hospitalisation expenses",
            "Services at empanelled public and private hospitals",
        ],
        eligibility="Eligibility depends on the current PM-JAY beneficiary list.",
        eligibility_conditions=[
            "Applicant family appears in the eligible beneficiary database",
            "Identity and family records are available for verification",
            "Treatment is received at an empanelled hospital",
        ],
        required_documents=[
            "Aadhaar or accepted identity document",
            "PM-JAY or ration card, if applicable",
            "Family identification documents",
        ],
        application_url="https://nha.gov.in/",
        application_label="Open PM-JAY official website",
    ),
    GovernmentSchemeRead(
        id="concession",
        name="Senior Citizen Rail Concession",
        department="Indian Railways",
        category="Travel",
        description=(
            "Concessional train fares may be available on eligible Indian Railways bookings."
        ),
        benefit="Fare concession where available for the applicable journey.",
        benefits=[
            "Concessional fare on eligible train tickets",
            "Available concession may vary by train and passenger profile",
        ],
        eligibility="Age and travel criteria apply; check the latest railway rules.",
        eligibility_conditions=[
            "Age meets the current Indian Railways threshold",
            "Passenger belongs to an eligible sex category under current rules",
            "The concession is offered on the selected ticket and service",
        ],
        required_documents=[
            "Government-issued age proof",
            "Photo identity document",
        ],
        application_url="https://www.irctc.co.in/",
        application_label="Open IRCTC official website",
    ),
    GovernmentSchemeRead(
        id="shg",
        name="Senior Citizens Savings Scheme",
        department="Department of Posts",
        category="Pension",
        description="A government-backed savings option for eligible senior citizens.",
        benefit="Interest income with defined deposit tenure and limits.",
        benefits=[
            "Government-backed savings account",
            "Regular interest payouts",
            "Quarterly, premature, or maturity options according to current rules",
        ],
        eligibility="Usually available from age 60, with special rules for retirees.",
        eligibility_conditions=[
            "Investor meets the current age requirement",
            "Investor provides eligible source-of-funds information",
            "Investment stays within current deposit limits",
        ],
        required_documents=[
            "Proof of age",
            "Identity and address proof",
            "PAN card",
            "Recent photographs",
            "Retirement proof, where applicable",
        ],
        application_url="https://www.indiapost.gov.in/Financial/Pages/Content/Senior-Citizens-Savings-Scheme.aspx",
        application_label="Open India Post scheme information",
    ),
    GovernmentSchemeRead(
        id="tax",
        name="Senior Citizen Income Tax Benefits",
        department="Income Tax Department",
        category="Other",
        description="Higher basic exemption limits and special filing concessions may apply.",
        benefit="Tax relief and higher deduction thresholds for eligible taxpayers.",
        benefits=[
            "Higher basic exemption threshold where applicable",
            "Higher deduction limits for selected senior-citizen expenses",
            "Concessions based on the applicable assessment year",
        ],
        eligibility="Eligibility depends on age and the applicable tax rules.",
        eligibility_conditions=[
            "Taxpayer meets the current senior-citizen age threshold",
            "Income category is eligible under the applicable tax regime",
            "Assessment-year rules are followed",
        ],
        required_documents=[
            "PAN card",
            "Aadhaar or accepted identity document",
            "Income and investment records",
            "Medical expense records, if claiming applicable deductions",
        ],
        application_url="https://www.incometax.gov.in/",
        application_label="Open Income Tax official portal",
    ),
)
