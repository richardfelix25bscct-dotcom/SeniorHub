import * as SecureStore from 'expo-secure-store';

const DOCUMENT_PROGRESS_KEY = 'seniorhub_document_progress';

export type DocumentProgress = Record<string, boolean>;

export async function loadDocumentProgress(): Promise<DocumentProgress> {
  const savedProgress = await SecureStore.getItemAsync(DOCUMENT_PROGRESS_KEY);
  if (savedProgress === null) return {};

  const parsed: unknown = JSON.parse(savedProgress);
  if (
    typeof parsed !== 'object'
    || parsed === null
    || Array.isArray(parsed)
    || !Object.values(parsed).every((value) => typeof value === 'boolean')
  ) {
    throw new Error('Saved document progress has an invalid format.');
  }

  const progress: DocumentProgress = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (typeof value !== 'boolean') {
      throw new Error('Saved document progress has an invalid value.');
    }
    progress[key] = value;
  }
  return progress;
}

export async function saveDocumentProgress(progress: DocumentProgress): Promise<void> {
  await SecureStore.setItemAsync(DOCUMENT_PROGRESS_KEY, JSON.stringify(progress));
}
