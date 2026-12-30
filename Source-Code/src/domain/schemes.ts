export type SchemeCategory = 'Pension' | 'Healthcare' | 'Travel' | 'Other';

export type GovernmentScheme = {
  id: string;
  name: string;
  category: SchemeCategory;
  description: string;
  benefit: string;
  eligibility: string;
  applicationUrl: string;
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
    category: 'Pension',
    description: 'Monthly financial support for eligible senior citizens living in poor households.',
    benefit: 'Monthly pension paid through direct benefit transfer.',
    eligibility: 'Usually age 60+, subject to state and income criteria.',
    applicationUrl: 'https://services.india.gov.in/service/detail/indira-gandhi-national-old-age-pension-scheme',
  },
  {
    id: 'pmjay',
    name: 'Ayushman Bharat - PM-JAY',
    category: 'Healthcare',
    description: 'Health cover for eligible families at empanelled hospitals.',
    benefit: 'Coverage of up to Rs. 5 lakh per eligible family per year.',
    eligibility: 'Eligibility depends on the current PM-JAY beneficiary list.',
    applicationUrl: 'https://nha.gov.in/',
  },
  {
    id: 'concession',
    name: 'Senior Citizen Rail Concession',
    category: 'Travel',
    description: 'Concessional train fares may be available on eligible Indian Railways bookings.',
    benefit: 'Fare concession where available for the applicable journey.',
    eligibility: 'Age and travel criteria apply; check the latest railway rules.',
    applicationUrl: 'https://www.irctc.co.in/',
  },
  {
    id: 'shg',
    name: 'Senior Citizens Savings Scheme',
    category: 'Pension',
    description: 'A government-backed savings option for eligible senior citizens.',
    benefit: 'Interest income with defined deposit tenure and limits.',
    eligibility: 'Usually available from age 60, with special rules for retirees.',
    applicationUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Senior-Citizens-Savings-Scheme.aspx',
  },
  {
    id: 'tax',
    name: 'Senior Citizen Income Tax Benefits',
    category: 'Other',
    description: 'Higher basic exemption limits and special filing concessions may apply.',
    benefit: 'Tax relief and higher deduction thresholds for eligible taxpayers.',
    eligibility: 'Eligibility depends on age and the applicable tax rules.',
    applicationUrl: 'https://www.incometax.gov.in/',
  },
];
