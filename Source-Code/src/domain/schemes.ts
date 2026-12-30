export type SchemeCategory = 'Pension' | 'Healthcare' | 'Travel' | 'Other';

export type GovernmentScheme = {
  id: string;
  name: string;
  department: string;
  category: SchemeCategory;
  description: string;
  benefit: string;
  benefits: string[];
  eligibility: string;
  eligibilityConditions: string[];
  requiredDocuments: string[];
  applicationUrl: string;
  applicationLabel: string;
};

export const SCHEME_CATEGORIES: Array<'All' | SchemeCategory> = [
  'All',
  'Pension',
  'Healthcare',
  'Travel',
  'Other',
];

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'ignaps',
    name: 'Indira Gandhi National Old Age Pension',
    department: 'Ministry of Rural Development',
    category: 'Pension',
    description: 'Monthly financial support for eligible senior citizens living in poor households.',
    benefit: 'Monthly pension paid through direct benefit transfer.',
    benefits: [
      'Monthly pension through direct benefit transfer',
      'Additional state-level top-up may be available',
    ],
    eligibility: 'Usually age 60+, subject to state and income criteria.',
    eligibilityConditions: [
      'Applicant is generally aged 60 years or above',
      'Applicant belongs to an eligible below-poverty-line household',
      'State-specific income and domicile rules apply',
    ],
    requiredDocuments: [
      'Proof of age',
      'Identity and address proof',
      'Income or BPL certificate',
      'Bank passbook details',
      'Recent passport-size photograph',
    ],
    applicationUrl: 'https://services.india.gov.in/service/detail/indira-gandhi-national-old-age-pension-scheme',
    applicationLabel: 'Open national services application',
  },
  {
    id: 'pmjay',
    name: 'Ayushman Bharat - PM-JAY',
    department: 'National Health Authority',
    category: 'Healthcare',
    description: 'Health cover for eligible families at empanelled hospitals.',
    benefit: 'Coverage of up to Rs. 5 lakh per eligible family per year.',
    benefits: [
      'Cashless secondary and tertiary healthcare',
      'Coverage of eligible pre- and post-hospitalisation expenses',
      'Services at empanelled public and private hospitals',
    ],
    eligibility: 'Eligibility depends on the current PM-JAY beneficiary list.',
    eligibilityConditions: [
      'Applicant family appears in the eligible beneficiary database',
      'Identity and family records are available for verification',
      'Treatment is received at an empanelled hospital',
    ],
    requiredDocuments: [
      'Aadhaar or accepted identity document',
      'PM-JAY or ration card, if applicable',
      'Family identification documents',
    ],
    applicationUrl: 'https://nha.gov.in/',
    applicationLabel: 'Open PM-JAY official website',
  },
  {
    id: 'concession',
    name: 'Senior Citizen Rail Concession',
    department: 'Indian Railways',
    category: 'Travel',
    description: 'Concessional train fares may be available on eligible Indian Railways bookings.',
    benefit: 'Fare concession where available for the applicable journey.',
    benefits: [
      'Concessional fare on eligible train tickets',
      'Available concession may vary by train and passenger profile',
    ],
    eligibility: 'Age and travel criteria apply; check the latest railway rules.',
    eligibilityConditions: [
      'Age meets the current Indian Railways threshold',
      'Passenger belongs to an eligible sex category under current rules',
      'The concession is offered on the selected ticket and service',
    ],
    requiredDocuments: [
      'Government-issued age proof',
      'Photo identity document',
    ],
    applicationUrl: 'https://www.irctc.co.in/',
    applicationLabel: 'Open IRCTC official website',
  },
  {
    id: 'shg',
    name: 'Senior Citizens Savings Scheme',
    department: 'Department of Posts',
    category: 'Pension',
    description: 'A government-backed savings option for eligible senior citizens.',
    benefit: 'Interest income with defined deposit tenure and limits.',
    benefits: [
      'Government-backed savings account',
      'Regular interest payouts',
      'Quarterly, premature, or maturity options according to current rules',
    ],
    eligibility: 'Usually available from age 60, with special rules for retirees.',
    eligibilityConditions: [
      'Investor meets the current age requirement',
      'Investor provides eligible source-of-funds information',
      'Investment stays within current deposit limits',
    ],
    requiredDocuments: [
      'Proof of age',
      'Identity and address proof',
      'PAN card',
      'Recent photographs',
      'Retirement proof, where applicable',
    ],
    applicationUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Senior-Citizens-Savings-Scheme.aspx',
    applicationLabel: 'Open India Post scheme information',
  },
  {
    id: 'tax',
    name: 'Senior Citizen Income Tax Benefits',
    department: 'Income Tax Department',
    category: 'Other',
    description: 'Higher basic exemption limits and special filing concessions may apply.',
    benefit: 'Tax relief and higher deduction thresholds for eligible taxpayers.',
    benefits: [
      'Higher basic exemption threshold where applicable',
      'Higher deduction limits for selected senior-citizen expenses',
      'Concessions based on the applicable assessment year',
    ],
    eligibility: 'Eligibility depends on age and the applicable tax rules.',
    eligibilityConditions: [
      'Taxpayer meets the current senior-citizen age threshold',
      'Income category is eligible under the applicable tax regime',
      'Assessment-year rules are followed',
    ],
    requiredDocuments: [
      'PAN card',
      'Aadhaar or accepted identity document',
      'Income and investment records',
      'Medical expense records, if claiming applicable deductions',
    ],
    applicationUrl: 'https://www.incometax.gov.in/',
    applicationLabel: 'Open Income Tax official portal',
  },
];
