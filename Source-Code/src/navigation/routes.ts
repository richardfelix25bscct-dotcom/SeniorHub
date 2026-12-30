export const SENIORHUB_ROUTES = {
  home: '/',
  schemes: '/schemes',
  eligibility: '/eligibility',
  documents: '/documents',
  favourites: '/favourites',
  settings: '/settings',
} as const;

export type SeniorHubRoute = (typeof SENIORHUB_ROUTES)[keyof typeof SENIORHUB_ROUTES];
