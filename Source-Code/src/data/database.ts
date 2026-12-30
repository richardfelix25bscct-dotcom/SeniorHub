import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';

const DATABASE_NAME = 'seniorhub.db';
const LEGACY_MIGRATION_KEY = 'secure_store_to_sqlite_v1';
const LEGACY_KEYS = {
  favourites: 'seniorhub_scheme_favourites',
  language: 'seniorhub_language',
  fontScale: 'seniorhub_font_scale',
  documentProgress: 'seniorhub_document_progress',
} as const;

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrateLegacySecureStore(db: SQLite.SQLiteDatabase) {
  const migration = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM storage_metadata WHERE key = ?',
    LEGACY_MIGRATION_KEY,
  );
  if (migration) return;

  if (Platform.OS !== 'web') {
    const [favourites, language, fontScale, documentProgress] = await Promise.all([
      SecureStore.getItemAsync(LEGACY_KEYS.favourites),
      SecureStore.getItemAsync(LEGACY_KEYS.language),
      SecureStore.getItemAsync(LEGACY_KEYS.fontScale),
      SecureStore.getItemAsync(LEGACY_KEYS.documentProgress),
    ]);

    await db.withTransactionAsync(async () => {
      if (favourites !== null) {
        const parsed: unknown = JSON.parse(favourites);
        if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === 'string')) {
          throw new Error('Saved scheme favourites have an invalid format.');
        }
        for (const schemeId of parsed) {
          await db.runAsync(
            'INSERT OR IGNORE INTO scheme_favourites (scheme_id) VALUES (?)',
            schemeId,
          );
        }
      }

      if (language === 'en' || language === 'ta') {
        await db.runAsync(
          'INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)',
          LEGACY_KEYS.language,
          language,
        );
      }
      if (fontScale !== null) {
        const parsedScale = Number(fontScale);
        if ([1, 1.2, 1.4].includes(parsedScale)) {
          await db.runAsync(
            'INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)',
            LEGACY_KEYS.fontScale,
            String(parsedScale),
          );
        }
      }

      if (documentProgress !== null) {
        const parsed: unknown = JSON.parse(documentProgress);
        if (
          typeof parsed !== 'object'
          || parsed === null
          || Array.isArray(parsed)
          || !Object.values(parsed).every((value) => typeof value === 'boolean')
        ) {
          throw new Error('Saved document progress has an invalid format.');
        }
        for (const [documentKey, completed] of Object.entries(parsed)) {
          await db.runAsync(
            'INSERT OR IGNORE INTO document_progress (document_key, completed) VALUES (?, ?)',
            documentKey,
            completed ? 1 : 0,
          );
        }
      }

      await db.runAsync(
        'INSERT OR REPLACE INTO storage_metadata (key, value) VALUES (?, ?)',
        LEGACY_MIGRATION_KEY,
        'complete',
      );
    });
    return;
  }

  await db.runAsync(
    'INSERT OR REPLACE INTO storage_metadata (key, value) VALUES (?, ?)',
    LEGACY_MIGRATION_KEY,
    'complete',
  );
}

async function openAndInitializeDatabase() {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scheme_favourites (
      scheme_id TEXT PRIMARY KEY NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_scheme_favourites (
      user_id TEXT NOT NULL,
      scheme_id TEXT NOT NULL,
      PRIMARY KEY (user_id, scheme_id)
    );
    CREATE TABLE IF NOT EXISTS document_progress (
      document_key TEXT PRIMARY KEY NOT NULL,
      completed INTEGER NOT NULL CHECK (completed IN (0, 1))
    );
    CREATE TABLE IF NOT EXISTS user_document_progress (
      user_id TEXT NOT NULL,
      document_key TEXT NOT NULL,
      completed INTEGER NOT NULL CHECK (completed IN (0, 1)),
      PRIMARY KEY (user_id, document_key)
    );
    CREATE TABLE IF NOT EXISTS cached_schemes (
      scheme_id TEXT PRIMARY KEY NOT NULL,
      payload_json TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS storage_metadata (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
  await migrateLegacySecureStore(db);
  return db;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndInitializeDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
