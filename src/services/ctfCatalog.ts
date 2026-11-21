import { apiRequest } from '../lib/api';

export const CHALLENGES_ENDPOINT = '/api/v1/challenges';

export interface CtfCatalogChallenge {
  id: string;
  slug?: string;
  name: string;
  description?: string;
  category?: string;
  difficulty?: string;
  points?: number;
  version?: string;
  repository?: string;
  path?: string;
  target_url?: string;
  hints?: string;
  solves_count?: number;
  is_solved?: boolean;
}

export function normalizeChallenge(raw: unknown): CtfCatalogChallenge | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;

  const id = firstString(record.id, record.challenge_id, record.slug);
  const name = firstString(record.name, record.title);
  if (!id || !name) return null;

  return {
    id,
    slug: optionalString(record.slug),
    name,
    description: optionalString(record.description),
    category: optionalString(record.category),
    difficulty: optionalString(record.difficulty),
    points: optionalNumber(record.points),
    version: optionalString(record.version),
    repository: optionalString(record.repository),
    path: optionalString(record.path),
    target_url: optionalString(record.target_url),
    hints: optionalString(record.hints),
    solves_count: optionalNumber(record.solves_count),
    is_solved: typeof record.is_solved === 'boolean' ? record.is_solved : undefined,
  };
}

export async function getChallenges(): Promise<CtfCatalogChallenge[]> {
  const payload = await apiRequest<unknown>(CHALLENGES_ENDPOINT);
  return unwrapList(payload)
    .map(normalizeChallenge)
    .filter((challenge): challenge is CtfCatalogChallenge => challenge !== null);
}

export async function getChallenge(challengeId: string): Promise<CtfCatalogChallenge> {
  const payload = await apiRequest<unknown>(
    `${CHALLENGES_ENDPOINT}/${encodeURIComponent(challengeId)}`
  );
  const challenge = normalizeChallenge(unwrapItem(payload));
  if (!challenge) {
    throw new Error(`Respuesta inválida del servidor para el challenge "${challengeId}"`);
  }

  const requested = challengeId.toLowerCase();
  const matchesId = challenge.id.toLowerCase() === requested;
  const matchesSlug = challenge.slug?.toLowerCase() === requested;
  if (!matchesId && !matchesSlug) {
    throw new Error(
      `El servidor devolvió el challenge "${challenge.id}" en lugar de "${challengeId}"`
    );
  }
  return challenge;
}

function unwrapList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) return record.data;
    if (Array.isArray(record.challenges)) return record.challenges;
  }
  return [];
}

function unwrapItem(payload: unknown): unknown {
  if (Array.isArray(payload)) return payload[0];
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (record.data && typeof record.data === 'object') return record.data;
    if (record.challenge && typeof record.challenge === 'object') return record.challenge;
  }
  return payload;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    const parsed = optionalString(value);
    if (parsed) return parsed;
  }
  return undefined;
}

function optionalString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim() !== '') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}
