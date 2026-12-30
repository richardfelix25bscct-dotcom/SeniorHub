import { getDatabase } from './database';

export type DocumentProgress = Record<string, boolean>;

export async function loadDocumentProgress(): Promise<DocumentProgress> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ document_key: string; completed: number }>(
    'SELECT document_key, completed FROM document_progress',
  );
  const progress: DocumentProgress = {};
  for (const { document_key, completed } of rows) {
    progress[document_key] = completed === 1;
  }
  return progress;
}

export async function saveDocumentProgress(progress: DocumentProgress): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM document_progress');
    for (const [documentKey, completed] of Object.entries(progress)) {
      await db.runAsync(
        'INSERT INTO document_progress (document_key, completed) VALUES (?, ?)',
        documentKey,
        completed ? 1 : 0,
      );
    }
  });
}
