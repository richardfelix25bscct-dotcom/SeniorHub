import { getDatabase } from './database';

export type DocumentProgress = Record<string, boolean>;

export async function loadDocumentProgress(userId: string): Promise<DocumentProgress> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    document_key: string;
    completed: number;
  }>(
    'SELECT document_key, completed FROM user_document_progress WHERE user_id = ?',
    userId,
  );
  const progress: DocumentProgress = {};
  for (const { document_key, completed } of rows) {
    progress[document_key] = completed === 1;
  }
  return progress;
}

export async function saveDocumentProgress(
  userId: string,
  progress: DocumentProgress,
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM user_document_progress WHERE user_id = ?', userId);
    for (const [documentKey, completed] of Object.entries(progress)) {
      await db.runAsync(
        'INSERT INTO user_document_progress (user_id, document_key, completed) VALUES (?, ?, ?)',
        userId,
        documentKey,
        completed ? 1 : 0,
      );
    }
  });
}
