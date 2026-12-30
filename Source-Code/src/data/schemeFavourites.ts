import { getDatabase } from './database';

export async function loadSchemeFavourites(): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ scheme_id: string }>(
    'SELECT scheme_id FROM scheme_favourites ORDER BY rowid',
  );
  return rows.map(({ scheme_id }) => scheme_id);
}

export async function saveSchemeFavourites(schemeIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM scheme_favourites');
    for (const schemeId of schemeIds) {
      await db.runAsync(
        'INSERT INTO scheme_favourites (scheme_id) VALUES (?)',
        schemeId,
      );
    }
  });
}
