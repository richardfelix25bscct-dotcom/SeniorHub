import type { EligibilityReason, EligibilityResponses } from '../domain/eligibility';
import type { GovernmentScheme } from '../domain/schemes';
import { isGovernmentScheme } from './schemeCache';

export type EligibilityApiMatch = {
  schemeId: string;
  reason: EligibilityReason;
  needsVerification: boolean;
};

export class ApiClientError extends Error {
  constructor() {
    super('The SeniorHub API request failed.');
    this.name = 'ApiClientError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEligibilityApiMatch(value: unknown): value is EligibilityApiMatch {
  if (!isRecord(value)) return false;
  return typeof value.schemeId === 'string'
    && ['pension', 'healthcare', 'savings', 'travel', 'tax'].includes(String(value.reason))
    && typeof value.needsVerification === 'boolean';
}

async function requestJson(path: string, accessToken?: string, body?: unknown): Promise<unknown> {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');
  if (!baseUrl) throw new ApiClientError();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(`${baseUrl}/api/v1${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: controller.signal,
    });
    if (!response.ok) throw new ApiClientError();
    try {
      return await response.json() as unknown;
    } catch {
      throw new ApiClientError();
    }
  } catch {
    throw new ApiClientError();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchSchemes(): Promise<GovernmentScheme[]> {
  const response = await requestJson('/schemes');
  if (!Array.isArray(response) || response.length === 0) {
    throw new ApiClientError();
  }
  const schemes = response.filter(isGovernmentScheme);
  if (schemes.length !== response.length
    || new Set(schemes.map((scheme) => scheme.id)).size !== schemes.length) {
    throw new ApiClientError();
  }
  return schemes;
}

export async function fetchSchemeDetails(schemeId: string): Promise<GovernmentScheme> {
  const response = await requestJson(`/schemes/${encodeURIComponent(schemeId)}`);
  if (!isGovernmentScheme(response) || response.id !== schemeId) {
    throw new ApiClientError();
  }
  return response;
}

export async function fetchEligibilityResults(
  responses: EligibilityResponses,
  accessToken: string | null,
): Promise<EligibilityApiMatch[]> {
  if (!accessToken) throw new ApiClientError();
  const response = await requestJson('/eligibility/check', accessToken, responses);
  if (!isRecord(response)
    || !Array.isArray(response.matches)
    || !response.matches.every(isEligibilityApiMatch)) {
    throw new ApiClientError();
  }
  return response.matches;
}
