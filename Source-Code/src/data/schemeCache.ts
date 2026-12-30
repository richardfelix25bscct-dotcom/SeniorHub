import { getDatabase } from './database';
import { GOVERNMENT_SCHEMES, type GovernmentScheme } from '../domain/schemes';
import {
  schemeTranslations,
  type SchemeTranslation,
} from '../i18n/schemeTranslations';
import type { AppLanguage } from '../i18n/translations';

const SCHEME_CATALOG_VERSION = '2';

export type SchemeCatalogEntry = {
  scheme: GovernmentScheme;
  translations: Record<AppLanguage, SchemeTranslation>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function isGovernmentScheme(value: unknown): value is GovernmentScheme {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.department === 'string'
    && ['Pension', 'Healthcare', 'Travel', 'Other'].includes(String(value.category))
    && typeof value.description === 'string'
    && typeof value.benefit === 'string'
    && isStringArray(value.benefits)
    && typeof value.eligibility === 'string'
    && isStringArray(value.eligibilityConditions)
    && isStringArray(value.requiredDocuments)
    && typeof value.applicationUrl === 'string'
    && typeof value.applicationLabel === 'string';
}

function isSchemeTranslation(value: unknown): value is SchemeTranslation {
  if (!isRecord(value)) return false;
  return typeof value.name === 'string'
    && typeof value.department === 'string'
    && typeof value.description === 'string'
    && typeof value.benefit === 'string'
    && isStringArray(value.benefits)
    && typeof value.eligibility === 'string'
    && isStringArray(value.eligibilityConditions)
    && isStringArray(value.requiredDocuments)
    && typeof value.applicationLabel === 'string';
}

function parseCatalogEntry(json: string, schemeId: string): SchemeCatalogEntry {
  const parsed: unknown = JSON.parse(json);
  if (!isRecord(parsed)
    || !isGovernmentScheme(parsed.scheme)
    || parsed.scheme.id !== schemeId
    || !isRecord(parsed.translations)
    || !isSchemeTranslation(parsed.translations.en)
    || !isSchemeTranslation(parsed.translations.ta)) {
    throw new Error(`Cached scheme ${schemeId} has an invalid format.`);
  }
  return {
    scheme: parsed.scheme,
    translations: {
      en: parsed.translations.en,
      ta: parsed.translations.ta,
    },
  };
}

export async function loadCachedSchemeCatalog(): Promise<SchemeCatalogEntry[]> {
  const db = await getDatabase();
  const cachedVersion = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM storage_metadata WHERE key = ?',
    'scheme_catalog_version',
  );
  let rows = await db.getAllAsync<{ scheme_id: string; payload_json: string }>(
    'SELECT scheme_id, payload_json FROM cached_schemes ORDER BY rowid',
  );

  if (cachedVersion?.value !== SCHEME_CATALOG_VERSION || rows.length === 0) {
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM cached_schemes');
      for (const scheme of GOVERNMENT_SCHEMES) {
        const entry: SchemeCatalogEntry = {
          scheme,
          translations: schemeTranslations[scheme.id],
        };
        await db.runAsync(
          'INSERT INTO cached_schemes (scheme_id, payload_json) VALUES (?, ?)',
          scheme.id,
          JSON.stringify(entry),
        );
      }
      await db.runAsync(
        'INSERT OR REPLACE INTO storage_metadata (key, value) VALUES (?, ?)',
        'scheme_catalog_version',
        SCHEME_CATALOG_VERSION,
      );
    });
    rows = await db.getAllAsync<{ scheme_id: string; payload_json: string }>(
      'SELECT scheme_id, payload_json FROM cached_schemes ORDER BY rowid',
    );
  }

  return rows.map(({ scheme_id, payload_json }) => parseCatalogEntry(payload_json, scheme_id));
}

export async function saveCachedSchemeCatalog(catalog: SchemeCatalogEntry[]): Promise<void> {
  if (catalog.some(({ scheme, translations }) => (
    !isGovernmentScheme(scheme)
    || !isRecord(translations)
    || !isSchemeTranslation(translations.en)
    || !isSchemeTranslation(translations.ta)
  ))) {
    throw new Error('The scheme catalog has an invalid format.');
  }

  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cached_schemes');
    for (const entry of catalog) {
      await db.runAsync(
        'INSERT INTO cached_schemes (scheme_id, payload_json) VALUES (?, ?)',
        entry.scheme.id,
        JSON.stringify(entry),
      );
    }
    await db.runAsync(
      'INSERT OR REPLACE INTO storage_metadata (key, value) VALUES (?, ?)',
      'scheme_catalog_version',
      SCHEME_CATALOG_VERSION,
    );
  });
}
