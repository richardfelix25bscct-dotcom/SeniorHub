import * as SecureStore from 'expo-secure-store';

const SCHEME_FAVOURITES_KEY = 'seniorhub_scheme_favourites';

export async function loadSchemeFavourites(): Promise<string[]> {
  const saved = await SecureStore.getItemAsync(SCHEME_FAVOURITES_KEY);
  if (saved === null) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === 'string')) {
    throw new Error('Saved scheme favourites have an invalid format.');
  }
  return parsed;
}

export async function saveSchemeFavourites(schemeIds: string[]): Promise<void> {
  await SecureStore.setItemAsync(SCHEME_FAVOURITES_KEY, JSON.stringify(schemeIds));
}
