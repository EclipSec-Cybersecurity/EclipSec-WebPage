import {
  ctfAction,
  apiRequest,
  setAuthToken,
  removeAuthData,
  getAuthToken,
  type CtfResponse,
} from '../lib/api';

export interface CtfBadge {
  id: string;
  name: string;
  description: string;
}

export interface CtfUser {
  id: string;
  username: string;
  email?: string;
  nationality: string;
  score: number;
  role: 'admin' | 'user' | string;
  rankName?: string;
  nextRankName?: string | null;
  nextRankPoints?: number | null;
  globalRank?: number | string | null;
  global_rank?: number | string | null;
  solvesCount?: number;
  solves_count?: number;
  totalChallenges?: number;
  last_connected_at?: string;
  createdAt?: number | string;
  created_at?: number | string;
  startedAt?: number;
  completedChallengeIds?: string[];
  completionTimes?: Record<string, number>;
  description?: string;
  fullName?: string;
  full_name?: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  avatar_url?: string;
  skills?: string[];
  githubUrl?: string;
  github_url?: string;
  linkedinUrl?: string;
  linkedin_url?: string;
  websiteUrl?: string;
  website_url?: string;
  mfaEnabled?: boolean;
  mfa_enabled?: boolean;
  badges?: CtfBadge[];
}

export interface RecentSolve {
  challenge_id?: string;
  challenge_title: string;
  category: string;
  difficulty?: string;
  points?: number;
  points_awarded?: number;
  solved_at: string | number;
}

export interface CategoryBreakdownItem {
  category: string;
  count: number;
  points: number;
}

export interface UserProfileResponse {
  username: string;
  role: string;
  nationality: string;
  score: number;
  rankName: string;
  nextRankName?: string | null;
  nextRankPoints?: number | null;
  globalRank: number | string | null;
  global_rank?: number | string | null;
  solvesCount: number;
  totalChallenges?: number;
  createdAt?: string | number;
  created_at?: string | number;
  description?: string;
  full_name?: string;
  fullName?: string;
  headline?: string;
  bio?: string;
  avatar_url?: string;
  avatarUrl?: string;
  skills?: string[];
  github_url?: string;
  githubUrl?: string;
  linkedin_url?: string;
  linkedinUrl?: string;
  website_url?: string;
  websiteUrl?: string;
  mfa_enabled?: boolean;
  mfaEnabled?: boolean;
  badges?: CtfBadge[];
  categoryBreakdown?: Record<string, { count: number; points: number }> | CategoryBreakdownItem[];
  solves_by_category?: { category: string; count: number; points?: number }[];
  recentSolves?: RecentSolve[];
  recent_solves?: RecentSolve[];
}

export interface CtfLeaderboardEntry {
  username: string;
  durationMs?: number;
  completedAt?: number;
  score: number;
  nationality: string;
  rankName?: string;
  role?: string;
}

export interface CtfAcademyData {
  session: { username: string; role: string } | null;
  currentUser: CtfUser | null;
  leaderboard: CtfLeaderboardEntry[];
  participants: number;
  challenges?: unknown[];
}

export interface ProfileUpdatePayload {
  full_name?: string;
  headline?: string;
  bio?: string;
  avatar_url?: string;
  nationality?: string;
  skills?: string[];
  github_url?: string;
  linkedin_url?: string;
  website_url?: string;
  current_password?: string;
  new_password?: string;
}

const USER_STORAGE_KEY = 'eclipsec_ctf_user';

export function getStoredUser(): CtfUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CtfUser;
  } catch {
    return null;
  }
}

function storeUser(user: CtfUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

export function isJwtExpired(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) {
    // Non-JWT opaque tokens (e.g. test fixtures) are treated as active until server rejects
    return false;
  }
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof decoded.exp === 'number') {
      return Date.now() >= decoded.exp * 1000;
    }
    return false;
  } catch {
    return false;
  }
}

export function isLoggedIn(): boolean {
  const token = getAuthToken();
  if (!token) return false;
  if (isJwtExpired(token)) {
    removeAuthData();
    storeUser(null);
    return false;
  }
  return true;
}

export interface LoginActionResult extends CtfResponse<CtfAcademyData> {
  mfaRequired?: boolean;
  mfaToken?: string;
}

export async function login(credentials: {
  username: string;
  password: string;
}): Promise<LoginActionResult> {
  const result = (await ctfAction<CtfAcademyData>('login', {
    username: credentials.username,
    password: credentials.password,
  })) as LoginActionResult;

  if (result.mfaRequired) {
    return result;
  }

  if (result.token) {
    setAuthToken(result.token);
  }
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }

  return result;
}

export async function verifyMfaLogin(
  mfaToken: string,
  code: string
): Promise<CtfResponse<CtfAcademyData>> {
  const result = await ctfAction<CtfAcademyData>('verify_mfa', {
    mfaToken,
    code,
  });

  if (result.token) {
    setAuthToken(result.token);
  }
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }

  return result;
}

export async function register(credentials: {
  username: string;
  email?: string;
  nationality?: string;
  password: string;
}): Promise<CtfResponse<CtfAcademyData>> {
  const result = await ctfAction<CtfAcademyData>('register', credentials);

  if (result.token) {
    setAuthToken(result.token);
  }
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }

  return result;
}

export async function logout(): Promise<void> {
  try {
    await ctfAction('logout');
  } catch {
    // ignore logout network errors
  } finally {
    removeAuthData();
    storeUser(null);
  }
}

export async function getState(): Promise<CtfAcademyData> {
  const result = await ctfAction<CtfAcademyData>('state');
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }
  return (
    result.data ?? {
      session: null,
      currentUser: null,
      leaderboard: [],
      participants: 0,
      challenges: [],
    }
  );
}

export async function updateProfile(description: string): Promise<CtfResponse<CtfAcademyData>> {
  return updateFullProfile({ bio: description });
}

export async function updateFullProfile(
  payload: ProfileUpdatePayload
): Promise<CtfResponse<CtfAcademyData>> {
  const result = await ctfAction<CtfAcademyData>(
    'update_profile',
    payload as Record<string, unknown>
  );
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }
  return result;
}

export async function setupMfa(): Promise<{ secret: string; otpauth_url: string }> {
  return apiRequest<{ secret: string; otpauth_url: string }>('/api/v1/auth/mfa/setup', {
    method: 'POST',
  });
}

export async function enableMfa(
  code: string
): Promise<{ enabled: boolean; backup_codes: string[] }> {
  const res = await apiRequest<{ enabled: boolean; backup_codes: string[] }>(
    '/api/v1/auth/mfa/enable',
    {
      method: 'POST',
      body: JSON.stringify({ code }),
    }
  );
  const current = getStoredUser();
  if (current) {
    storeUser({ ...current, mfaEnabled: true, mfa_enabled: true });
  }
  return res;
}

export async function disableMfa(
  password: string,
  code?: string
): Promise<{ enabled: boolean }> {
  const res = await apiRequest<{ enabled: boolean }>('/api/v1/auth/mfa/disable', {
    method: 'POST',
    body: JSON.stringify({ password, ...(code ? { code } : {}) }),
  });
  const current = getStoredUser();
  if (current) {
    storeUser({ ...current, mfaEnabled: false, mfa_enabled: false });
  }
  return res;
}

export async function generateAdminToken(): Promise<CtfResponse<{ token: string }>> {
  return await ctfAction<{ token: string }>('generate_admin_token');
}

export async function redeemAdminToken(token: string): Promise<CtfResponse<CtfAcademyData>> {
  const result = await ctfAction<CtfAcademyData>('redeem_admin_token', { token });
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }
  return result;
}

/**
 * Fetch detailed user profile info, category breakdown, and recent solves.
 * GET /api/v1/users/{username}/profile
 */
export async function getUserProfile(username: string): Promise<UserProfileResponse> {
  return apiRequest<UserProfileResponse>(`/api/v1/users/${encodeURIComponent(username)}/profile`);
}
