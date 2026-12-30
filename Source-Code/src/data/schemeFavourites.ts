import { getDatabase } from './database';

export async function loadSchemeFavourites(userId: string): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ scheme_id: string }>(
    'SELECT scheme_id FROM user_scheme_favourites WHERE user_id = ? ORDER BY rowid',
    userId,
  );
  return rows.map(({ scheme_id }) => scheme_id);
}

export async function saveSchemeFavourites(userId: string, schemeIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM user_scheme_favourites WHERE user_id = ?', userId);
    for (const schemeId of schemeIds) {
      await db.runAsync(
        'INSERT INTO user_scheme_favourites (user_id, scheme_id) VALUES (?, ?)',
        userId,
        schemeId,
      );
    }
  });
}
