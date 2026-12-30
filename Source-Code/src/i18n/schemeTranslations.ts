import type { AppLanguage } from './translations';

export type SchemeTranslation = {
  name: string;
  department: string;
  description: string;
  benefit: string;
  benefits: string[];
  eligibility: string;
  eligibilityConditions: string[];
  requiredDocuments: string[];
  applicationLabel: string;
};

export const schemeTranslations: Record<string, Record<AppLanguage, SchemeTranslation>> = {
  ignaps: {
    en: {
      name: 'Indira Gandhi National Old Age Pension',
      department: 'Ministry of Rural Development',
      description: 'Monthly financial support for eligible senior citizens living in poor households.',
      benefit: 'Monthly pension paid through direct benefit transfer.',
      benefits: ['Monthly pension through direct benefit transfer', 'Additional state-level top-up may be available'],
      eligibility: 'Usually age 60+, subject to state and income criteria.',
      eligibilityConditions: ['Applicant is generally aged 60 years or above', 'Applicant belongs to an eligible below-poverty-line household', 'State-specific income and domicile rules apply'],
      requiredDocuments: ['Proof of age', 'Identity and address proof', 'Income or BPL certificate', 'Bank passbook details', 'Recent passport-size photograph'],
      applicationLabel: 'Open national services application',
    },
    ta: {
      name: 'இந்திரா காந்தி தேசிய முதியோர் ஓய்வூதியத் திட்டம்',
      department: 'ஊரக வளர்ச்சித் துறை',
      description: 'வறுமைக் குடும்பத்தில் வாழும் தகுதியான முதியோர்களுக்கு மாதாந்திர நிதி உதவி.',
      benefit: 'நேரடி நன்மைப் பரிமாற்றம் மூலம் மாதாந்திர ஓய்வூதியம் வழங்கப்படும்.',
      benefits: ['நேரடி நன்மைப் பரிமாற்றம் மூலம் மாதாந்திர ஓய்வூதியம்', 'மாநில அளவிலான கூடுதல் உதவி கிடைக்கலாம்'],
      eligibility: 'பொதுவாக வயது 60+, மாநில மற்றும் வருமான நிபந்தனைகளுக்கு உட்பட்டது.',
      eligibilityConditions: ['விண்ணப்பதாரர் பொதுவாக 60 வயது அல்லது அதற்கு மேல் இருக்க வேண்டும்', 'விண்ணப்பதாரர் தகுதியான வறுமைக் குடும்பத்தில் இருக்க வேண்டும்', 'மாநில வருமானம் மற்றும் குடியுரிமை விதிகள் பொருந்தும்'],
      requiredDocuments: ['வயது சான்று', 'அடையாளம் மற்றும் முகவரி சான்று', 'வருமானம் அல்லது BPL சான்று', 'வங்கி கணக்கு விவரங்கள்', 'சமீபத்திய புகைப்படம்'],
      applicationLabel: 'தேசிய சேவைகள் விண்ணப்பத்தைத் திற',
    },
  },
  pmjay: {
    en: {
      name: 'Ayushman Bharat - PM-JAY',
      department: 'National Health Authority',
      description: 'Health cover for eligible families at empanelled hospitals.',
      benefit: 'Coverage of up to Rs. 5 lakh per eligible family per year.',
      benefits: ['Cashless secondary and tertiary healthcare', 'Eligible pre- and post-hospitalisation expenses', 'Services at empanelled hospitals'],
      eligibility: 'Eligibility depends on the current PM-JAY beneficiary list.',
      eligibilityConditions: ['Applicant family appears in the eligible beneficiary database', 'Identity and family records are available for verification', 'Treatment is received at an empanelled hospital'],
      requiredDocuments: ['Aadhaar or accepted identity document', 'PM-JAY or ration card, if applicable', 'Family identification documents'],
      applicationLabel: 'Open PM-JAY official website',
    },
    ta: {
      name: 'ஆயுஷ்மான் பாரத் - PM-JAY',
      department: 'தேசிய சுகாதார அதிகாரகம்',
      description: 'தகுதியான குடும்பங்களுக்கு அங்கீகரிக்கப்பட்ட மருத்துவமனைகளில் சுகாதாரக் காப்பீடு.',
      benefit: 'தகுதியான குடும்பத்திற்கு ஆண்டுக்கு ரூ.5 லட்சம் வரை காப்பீடு.',
      benefits: ['பணம் இல்லாத உயர்நிலை சிகிச்சை', 'தகுதியான மருத்துவமனைக்கு முன் மற்றும் பின் செலவுகள்', 'அங்கீகரிக்கப்பட்ட மருத்துவமனைகளில் சேவை'],
      eligibility: 'தகுதி தற்போதைய PM-JAY பயனாளர் பட்டியலைச் சார்ந்தது.',
      eligibilityConditions: ['விண்ணப்ப குடும்பம் தகுதியான பயனாளர் தரவுத்தளத்தில் இருக்க வேண்டும்', 'அடையாளம் மற்றும் குடும்ப சான்றுகள் சரிபார்ப்புக்கு இருக்க வேண்டும்', 'அங்கீகரிக்கப்பட்ட மருத்துவமனையில் சிகிச்சை பெற வேண்டும்'],
      requiredDocuments: ['ஆதார் அல்லது ஏற்றுக்கொள்ளப்பட்ட அடையாள ஆவணம்', 'PM-JAY அல்லது ரேஷன் கார்டு, பொருந்தினால்', 'குடும்ப அடையாள ஆவணங்கள்'],
      applicationLabel: 'PM-JAY அதிகாரப்பூர்வ இணையதளைத் திற',
    },
  },
  concession: {
    en: {
      name: 'Senior Citizen Rail Concession',
      department: 'Indian Railways',
      description: 'Concessional train fares may be available on eligible Indian Railways bookings.',
      benefit: 'Fare concession where available for the applicable journey.',
      benefits: ['Concessional fare on eligible train tickets', 'Concession varies by train and passenger profile'],
      eligibility: 'Age and travel criteria apply; check the latest railway rules.',
      eligibilityConditions: ['Age meets the current Indian Railways threshold', 'Passenger profile meets the applicable rules', 'The concession is offered on the selected ticket'],
      requiredDocuments: ['Government-issued age proof', 'Photo identity document'],
      applicationLabel: 'Open IRCTC official website',
    },
    ta: {
      name: 'முதியோர் இரயில் கட்டண சலுகை',
      department: 'இந்திய இரயில்வே',
      description: 'தகுதியான இந்திய இரயில்வே பயணங்களில் குறைந்த கட்டணச் சலுகை கிடைக்கலாம்.',
      benefit: 'பொருந்தும் பயணத்திற்கு கிடைக்கக்கூடிய கட்டணச் சலுகை.',
      benefits: ['தகுதியான ரயில் பயணச்சீட்டில் குறைந்த கட்டணம்', 'ரயிலும் பயணியர் தகவலின்படியும் சலுகை மாறலாம்'],
      eligibility: 'வயது மற்றும் பயண நிபந்தனைகள் பொருந்தும்; தற்போதைய விதிகளைச் சரிபார்க்கவும்.',
      eligibilityConditions: ['வயது தற்போதைய இந்திய இரயில்வே நிபந்தனைக்கு பொருந்த வேண்டும்', 'பயணியர் விவரம் பொருந்திய விதிகளுக்கு ஏற்ப இருக்க வேண்டும்', 'தேர்ந்தெடுத்த பயணச்சீட்டில் சலுகை வழங்கப்பட வேண்டும்'],
      requiredDocuments: ['அரசு வழங்கிய வயது சான்று', 'புகைப்பட அடையாள ஆவணம்'],
      applicationLabel: 'IRCTC அதிகாரப்பூர்வ இணையதளைத் திற',
    },
  },
  shg: {
    en: {
      name: 'Senior Citizens Savings Scheme',
      department: 'Department of Posts',
      description: 'A government-backed savings option for eligible senior citizens.',
      benefit: 'Interest income with defined deposit tenure and limits.',
      benefits: ['Government-backed savings account', 'Regular interest payouts', 'Rules apply for tenure and premature withdrawal'],
      eligibility: 'Usually available from age 60, with special rules for retirees.',
      eligibilityConditions: ['Investor meets the current age requirement', 'Investor provides eligible source-of-funds information', 'Investment stays within current deposit limits'],
      requiredDocuments: ['Proof of age', 'Identity and address proof', 'PAN card', 'Recent photographs', 'Retirement proof, where applicable'],
      applicationLabel: 'Open India Post scheme information',
    },
    ta: {
      name: 'முதியோர் சேமிப்பு திட்டம்',
      department: 'அஞ்சல் துறை',
      description: 'தகுதியான முதியோர்களுக்கான அரசு ஆதரவுள்ள சேமிப்பு வாய்ப்பு.',
      benefit: 'குறிப்பிட்ட காலமும் வரம்புகளும் கொண்ட வட்டி வருமானம்.',
      benefits: ['அரசு ஆதரவுள்ள சேமிப்பு கணக்கு', 'வழக்கமான வட்டி', 'காலவரம்பு மற்றும் முன்கூட்டி எடுத்தலுக்கு விதிகள் பொருந்தும்'],
      eligibility: 'பொதுவாக 60 வயதிலிருந்து, ஓய்வுபெற்றவர்களுக்கு சிறப்பு விதிகள் உண்டு.',
      eligibilityConditions: ['முதலீட்டாளர் தற்போதைய வயது நிபந்தனைக்கு பொருந்த வேண்டும்', 'அரசு ஏற்றுக்கொள்ளும் நிதி ஆதாரம் இருக்க வேண்டும்', 'முதலீடு தற்போதைய வரம்புக்குள் இருக்க வேண்டும்'],
      requiredDocuments: ['வயது சான்று', 'அடையாளம் மற்றும் முகவரி சான்று', 'PAN அட்டை', 'சமீபத்திய புகைப்படங்கள்', 'பொருந்தினால் ஓய்வு சான்று'],
      applicationLabel: 'இந்தியா போஸ்ட் திட்ட தகவலைத் திற',
    },
  },
  tax: {
    en: {
      name: 'Senior Citizen Income Tax Benefits',
      department: 'Income Tax Department',
      description: 'Higher basic exemption limits and special filing concessions may apply.',
      benefit: 'Tax relief and higher deduction thresholds for eligible taxpayers.',
      benefits: ['Higher basic exemption threshold where applicable', 'Higher deduction limits for selected expenses', 'Assessment-year rules apply'],
      eligibility: 'Eligibility depends on age and the applicable tax rules.',
      eligibilityConditions: ['Taxpayer meets the senior-citizen age threshold', 'Income category is eligible under the applicable tax regime', 'Assessment-year rules are followed'],
      requiredDocuments: ['PAN card', 'Aadhaar or accepted identity document', 'Income and investment records', 'Medical expense records, if applicable'],
      applicationLabel: 'Open Income Tax official portal',
    },
    ta: {
      name: 'முதியோர் வருமான வரி நன்மைகள்',
      department: 'வருமான வரித் துறை',
      description: 'உயர்ந்த அடிப்படை வரிவிலக்கு மற்றும் சிறப்பு தாக்கல் சலுகைகள் கிடைக்கலாம்.',
      benefit: 'தகுதியான வரி செலுத்துபவர்களுக்கு வரி நிவாரணமும் அதிக விலக்கும்.',
      benefits: ['பொருந்தும் உயர்ந்த அடிப்படை வரிவிலக்கு', 'தேர்ந்தெடுக்கப்பட்ட செலவுகளுக்கு அதிக விலக்கு', 'மதிப்பீட்டு ஆண்டு விதிகள் பொருந்தும்'],
      eligibility: 'தகுதி வயதும் பொருந்தும் வரி விதிகளையும் சார்ந்தது.',
      eligibilityConditions: ['வரி செலுத்துபவர் முதியோர் வயது நிபந்தனைக்கு பொருந்த வேண்டும்', 'வருமான வகை பொருந்தும் வரி முறைக்கு தகுதியானதாக இருக்க வேண்டும்', 'மதிப்பீட்டு ஆண்டு விதிகள் பொருந்தும்'],
      requiredDocuments: ['PAN அட்டை', 'ஆதார் அல்லது ஏற்றுக்கொள்ளப்பட்ட அடையாள ஆவணம்', 'வருமானம் மற்றும் முதலீட்டு பதிவுகள்', 'பொருந்தினால் மருத்துவ செலவு பதிவுகள்'],
      applicationLabel: 'வருமான வரி அதிகாரப்பூர்வ இணையதளைத் திற',
    },
  },
};
