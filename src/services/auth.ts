import {
  apiRequest,
  ctfAction,
  getCsrfToken,
  removeAuthData,
  type CtfResponse,
} from '../lib/api';

export interface CtfUser {
  id: string;
  username: string;
  email?: string;
  nationality: string;
  score: number;
  role: 'admin' | 'user' | string;
  rankName?: string;
  globalRank?: number | string | null;
  global_rank?: number | string | null;
  solvesCount?: number;
  solves_count?: number;
  last_connected_at?: string;
  createdAt?: number | string;
  created_at?: number | string;
  startedAt?: number;
  completedChallengeIds?: string[];
  completionTimes?: Record<string, number>;
  description?: string;
}

export interface RecentSolve {
  challenge_id?: string;
  challenge_title: string;
  category: string;
  points: number;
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
  globalRank: number | string | null;
  global_rank?: number | string | null;
  solvesCount: number;
  createdAt?: string | number;
  created_at?: string | number;
  description?: string;
  categoryBreakdown?: Record<string, { count: number; points: number }> | CategoryBreakdownItem[];
  recentSolves?: RecentSolve[];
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

const USER_STORAGE_KEY = 'eclipsec_ctf_user';

function toPublicStoredUser(user: CtfUser): CtfUser {
  return {
    id: user.id,
    username: user.username,
    nationality: user.nationality,
    score: user.score,
    role: user.role,
    rankName: user.rankName,
    globalRank: user.globalRank,
    global_rank: user.global_rank,
    solvesCount: user.solvesCount,
    solves_count: user.solves_count,
    last_connected_at: user.last_connected_at,
    createdAt: user.createdAt,
    created_at: user.created_at,
    startedAt: user.startedAt,
    completedChallengeIds: user.completedChallengeIds,
    completionTimes: user.completionTimes,
    description: user.description,
  };
}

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
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(toPublicStoredUser(user)));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

export function isLoggedIn(): boolean {
  return Boolean(getStoredUser() || getCsrfToken());
}

export async function login(credentials: {
  username: string;
  password: string;
}): Promise<CtfResponse<CtfAcademyData>> {
  const result = await ctfAction<CtfAcademyData>('login', {
    username: credentials.username,
    password: credentials.password,
  });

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

  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  }

  return result;
}

export async function logout(): Promise<void> {
  try {
    await ctfAction('logout');
  } catch {
    // Clear local session state even if network revocation fails
  } finally {
    removeAuthData();
    storeUser(null);
  }
}

export async function getState(): Promise<CtfAcademyData> {
  const result = await ctfAction<CtfAcademyData>('state');
  if (result.data?.currentUser) {
    storeUser(result.data.currentUser);
  } else {
    storeUser(null);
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

export async function getUserProfile(username: string): Promise<UserProfileResponse> {
  return apiRequest<UserProfileResponse>(`/api/v1/users/${encodeURIComponent(username)}/profile`);
}
