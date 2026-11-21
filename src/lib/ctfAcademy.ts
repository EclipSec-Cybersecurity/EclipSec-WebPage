import {
  login,
  register,
  logout,
  getState,
  getStoredUser,
  isLoggedIn,
  type CtfUser,
  type CtfLeaderboardEntry,
  type CtfAcademyData,
} from '../services/auth';
import type { CtfResponse } from '../lib/api';

export type { CtfUser, CtfLeaderboardEntry, CtfAcademyData };

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
}

export const COUNTRY_LIST: CountryInfo[] = [
  { code: 'CL', name: 'Chile', flag: 'CL' },
  { code: 'AR', name: 'Argentina', flag: 'AR' },
  { code: 'PE', name: 'Perú', flag: 'PE' },
  { code: 'CO', name: 'Colombia', flag: 'CO' },
  { code: 'MX', name: 'México', flag: 'MX' },
  { code: 'ES', name: 'España', flag: 'ES' },
  { code: 'US', name: 'Estados Unidos', flag: 'US' },
  { code: 'BR', name: 'Brasil', flag: 'BR' },
  { code: 'UY', name: 'Uruguay', flag: 'UY' },
  { code: 'BO', name: 'Bolivia', flag: 'BO' },
  { code: 'EC', name: 'Ecuador', flag: 'EC' },
  { code: 'VE', name: 'Venezuela', flag: 'VE' },
  { code: 'OTHER', name: 'Internacional', flag: 'INTL' },
];

export const getCountryFlag = (code?: string): string => {
  if (!code) return 'CL';
  const upper = code.trim().toUpperCase();
  const match = COUNTRY_LIST.find((c) => c.code === upper);
  if (match) return match.flag;
  if (/^[A-Z]{2}$/.test(upper)) return upper;
  return 'INTL';
};

export interface ApiOperationResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
}

export const getAcademyState = async (): Promise<CtfAcademyData> => {
  if (!isLoggedIn()) {
    return { session: null, currentUser: null, leaderboard: [], participants: 0, challenges: [] };
  }

  try {
    return await getState();
  } catch {
    const cached = getStoredUser();
    return {
      session: cached ? { username: cached.username, role: cached.role || 'player' } : null,
      currentUser: cached,
      leaderboard: [],
      participants: 0,
      challenges: [],
    };
  }
};

export const loginAcademyUser = async (credentials: {
  username: string;
  password: string;
}): Promise<ApiOperationResult<CtfAcademyData>> => {
  try {
    const result: CtfResponse<CtfAcademyData> = await login(credentials);
    return {
      ok: true,
      message: result.message || `Bienvenido, ${credentials.username}. Sesión iniciada.`,
      data: result.data,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error al iniciar sesión';
    return { ok: false, message };
  }
};

export const registerAcademyUser = async (credentials: {
  username: string;
  password: string;
}): Promise<ApiOperationResult<CtfAcademyData>> => {
  try {
    const result: CtfResponse<CtfAcademyData> = await register(credentials);
    return {
      ok: true,
      message: result.message || 'Registro exitoso. Bienvenido al CTF.',
      data: result.data,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error en el registro';
    return { ok: false, message };
  }
};

export const logoutAcademy = async (): Promise<void> => {
  await logout();
};

export const formatDuration = (durationMs: number): string => {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
};

export const formatDate = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || value === '') return '—';

  let date: Date;
  if (typeof value === 'number') {
    date = new Date(value);
  } else {
    const trimmed = value.trim();
    date = /^\d+$/.test(trimmed) ? new Date(Number(trimmed)) : new Date(trimmed);
  }
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('es-CL', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
