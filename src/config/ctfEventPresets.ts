import type { BackendChallenge } from '../services/challenges';
import type { EventVisibility } from '../services/events';

export type PresetDifficultyMode = 'EASY' | 'MEDIUM' | 'HARD' | 'MIXED';

export interface CtfEventPreset {
  id: 'easy' | 'medium' | 'hard' | 'mixed';
  mode: PresetDifficultyMode;
  label: string;
  badge: string;
  summary: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultVisibility: EventVisibility;
  defaultDurationHours: number;
  defaultMaxParticipants: number;
  defaultChallengeCount: number;
  accentColor: string;
}

export const CTF_EVENT_PRESETS: CtfEventPreset[] = [
  {
    id: 'easy',
    mode: 'EASY',
    label: 'Iniciación / Taller (Fácil)',
    badge: 'Nivel Inicial',
    summary: 'Retos introductorios ideales para talleres guiados y primeros pasos con EclipSec CLI.',
    defaultTitle: 'Taller Práctico CTF — Nivel Inicial',
    defaultDescription:
      'Competencia introductoria enfocada en fundamentos de Web, Criptografía, Forense, Pwn y Misc. Cada participante ejecuta los contenedores localmente mediante eclipsec-cli y valida sus flags dentro de cada ejercicio.',
    defaultVisibility: 'PRIVATE',
    defaultDurationHours: 3,
    defaultMaxParticipants: 40,
    defaultChallengeCount: 5,
    accentColor: '#00ff41',
  },
  {
    id: 'medium',
    mode: 'MEDIUM',
    label: 'Competencia Intermedia (Media)',
    badge: 'Nivel Medio',
    summary: 'Desafíos tácticos de análisis de protocolos, lógica de autenticación y vulnerabilidades medias.',
    defaultTitle: 'Desafío CTF Intermedio — EclipSec × UCN',
    defaultDescription:
      'Evento competitivo de dificultad media orientado a estudiantes con base previa. Incluye análisis de vulnerabilidades web, criptografía aplicada, explotación intermedia y rastreo forense en entorno Docker local.',
    defaultVisibility: 'PRIVATE',
    defaultDurationHours: 4,
    defaultMaxParticipants: 60,
    defaultChallengeCount: 6,
    accentColor: '#eab308',
  },
  {
    id: 'hard',
    mode: 'HARD',
    label: 'Operación Red Team (Difícil)',
    badge: 'Nivel Avanzado',
    summary: 'Escenarios complejos (Hard / Insane): ret2win, SSTI, PRNG, memoria y automatización.',
    defaultTitle: 'Operación Red Team — Retos Avanzados',
    defaultDescription:
      'Evento privado de alta exigencia técnica con retos avanzados de explotación binaria, SSTI, criptoanálisis, memoria forense y scripting contra reloj. Requiere entorno local configurado con Docker y EclipSec CLI.',
    defaultVisibility: 'PRIVATE',
    defaultDurationHours: 6,
    defaultMaxParticipants: 30,
    defaultChallengeCount: 5,
    accentColor: '#ef4444',
  },
  {
    id: 'mixed',
    mode: 'MIXED',
    label: 'Torneo Progresivo (Mixto)',
    badge: 'Curva Completa',
    summary: 'Mezcla balanceada (~40% Fácil, ~35% Media, ~25% Difícil) repartida entre categorías.',
    defaultTitle: 'Torneo CTF EclipSec × Academia UCN',
    defaultDescription:
      'Torneo oficial con curva de dificultad progresiva desde calentamiento inicial hasta retos avanzados. Puntuación acumulativa en vivo y ranking exclusivo de participantes inscritos.',
    defaultVisibility: 'PRIVATE',
    defaultDurationHours: 5,
    defaultMaxParticipants: 80,
    defaultChallengeCount: 8,
    accentColor: '#38bdf8',
  },
];

export interface SelectionCriteria {
  mode: PresetDifficultyMode;
  count: number;
  categories?: string[];
  shuffle?: boolean;
}

export interface SelectionResult {
  selectedIds: string[];
  availableCount: number;
  shortfall: number;
}

export interface ChallengeSelectionSummary {
  count: number;
  totalPoints: number;
  byDifficulty: {
    EASY: number;
    MEDIUM: number;
    HARD: number;
    INSANE: number;
  };
  byCategory: Record<string, number>;
}

const shuffleCopy = <T>(items: T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Picks up to `count` challenges distributed across categories (round-robin)
 * so an event covers multiple disciplines instead of clustering one category.
 */
function pickBalancedByCategory(
  pool: BackendChallenge[],
  count: number,
  shuffle: boolean
): BackendChallenge[] {
  if (count <= 0 || pool.length === 0) return [];
  const ordered = shuffle
    ? shuffleCopy(pool)
    : [...pool].sort((a, b) => a.points - b.points || a.slug.localeCompare(b.slug));

  const buckets = new Map<string, BackendChallenge[]>();
  ordered.forEach((ch) => {
    const key = ch.category.toLowerCase();
    const list = buckets.get(key) ?? [];
    list.push(ch);
    buckets.set(key, list);
  });

  const keys = shuffle ? shuffleCopy([...buckets.keys()]) : [...buckets.keys()].sort();
  const picked: BackendChallenge[] = [];
  let cursor = 0;

  while (picked.length < count) {
    let addedInRound = false;
    for (let i = 0; i < keys.length && picked.length < count; i += 1) {
      const catKey = keys[(i + cursor) % keys.length];
      const bucket = buckets.get(catKey);
      if (bucket && bucket.length > 0) {
        const next = bucket.shift();
        if (next) {
          picked.push(next);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    cursor += 1;
  }

  return picked;
}

function matchesDifficultyMode(ch: BackendChallenge, mode: PresetDifficultyMode): boolean {
  const d = ch.difficulty.toUpperCase();
  if (mode === 'MIXED') return true;
  if (mode === 'HARD') return d === 'HARD' || d === 'INSANE';
  return d === mode;
}

export function selectChallengesByCriteria(
  challenges: BackendChallenge[],
  criteria: SelectionCriteria
): SelectionResult {
  const normalizedCats = (criteria.categories ?? [])
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);

  const catFiltered =
    normalizedCats.length > 0
      ? challenges.filter((ch) => normalizedCats.includes(ch.category.toLowerCase()))
      : challenges;

  const eligible = catFiltered.filter((ch) => matchesDifficultyMode(ch, criteria.mode));
  const targetCount = Math.max(0, Math.floor(criteria.count));
  const shuffle = Boolean(criteria.shuffle);

  if (criteria.mode !== 'MIXED') {
    const picked = pickBalancedByCategory(eligible, targetCount, shuffle);
    return {
      selectedIds: picked.map((c) => c.id),
      availableCount: eligible.length,
      shortfall: Math.max(0, targetCount - picked.length),
    };
  }

  // MIXED mode: ~40% EASY, ~35% MEDIUM, ~25% HARD/INSANE
  const easyPool = eligible.filter((c) => c.difficulty.toUpperCase() === 'EASY');
  const medPool = eligible.filter((c) => c.difficulty.toUpperCase() === 'MEDIUM');
  const hardPool = eligible.filter((c) => {
    const d = c.difficulty.toUpperCase();
    return d === 'HARD' || d === 'INSANE';
  });

  const easyQuota = Math.round(targetCount * 0.4);
  const medQuota = Math.round(targetCount * 0.35);
  const hardQuota = Math.max(0, targetCount - easyQuota - medQuota);

  const chosen: BackendChallenge[] = [
    ...pickBalancedByCategory(easyPool, easyQuota, shuffle),
    ...pickBalancedByCategory(medPool, medQuota, shuffle),
    ...pickBalancedByCategory(hardPool, hardQuota, shuffle),
  ];

  // Backfill any remainder from unused eligible challenges if one tier ran short
  if (chosen.length < targetCount && eligible.length > chosen.length) {
    const usedIds = new Set(chosen.map((c) => c.id));
    const remainder = eligible.filter((c) => !usedIds.has(c.id));
    chosen.push(
      ...pickBalancedByCategory(remainder, targetCount - chosen.length, shuffle)
    );
  }

  return {
    selectedIds: chosen.slice(0, targetCount).map((c) => c.id),
    availableCount: eligible.length,
    shortfall: Math.max(0, targetCount - chosen.length),
  };
}

export function summarizeChallenges(
  challenges: BackendChallenge[],
  selectedIds: string[]
): ChallengeSelectionSummary {
  const idSet = new Set(selectedIds);
  const summary: ChallengeSelectionSummary = {
    count: 0,
    totalPoints: 0,
    byDifficulty: { EASY: 0, MEDIUM: 0, HARD: 0, INSANE: 0 },
    byCategory: {},
  };

  challenges.forEach((ch) => {
    if (!idSet.has(ch.id)) return;
    summary.count += 1;
    summary.totalPoints += ch.points || 0;
    const diff = ch.difficulty.toUpperCase() as keyof typeof summary.byDifficulty;
    if (diff in summary.byDifficulty) {
      summary.byDifficulty[diff] += 1;
    }
    const cat = ch.category.toLowerCase();
    summary.byCategory[cat] = (summary.byCategory[cat] ?? 0) + 1;
  });

  return summary;
}
