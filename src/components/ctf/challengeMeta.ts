export type CategoryKey = 'WEB' | 'CRYPTO' | 'FORENSICS' | 'PWN' | 'MISC';
export type DifficultyKey = 'EASY' | 'MEDIUM' | 'HARD' | 'INSANE';

export type CategoryIconName = 'Globe' | 'Key' | 'Search' | 'Bug' | 'Code';
export type DifficultyIconName = 'Zap' | 'AlertTriangle' | 'Skull';

export interface CategoryConfig {
  colorVar: string;
  badgeClass: string;
  icon: CategoryIconName;
}

export interface DifficultyConfig {
  colorVar: string;
  badgeClass: string;
  icon: DifficultyIconName;
}

export const CATEGORY_CONFIG: Record<CategoryKey, CategoryConfig> = {
  WEB: {
    colorVar: 'var(--ctf-cat-web)',
    badgeClass: 'border-blue-500/40 bg-blue-500/10 text-blue-400',
    icon: 'Globe',
  },
  CRYPTO: {
    colorVar: 'var(--ctf-cat-crypto)',
    badgeClass: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400',
    icon: 'Key',
  },
  FORENSICS: {
    colorVar: 'var(--ctf-cat-forensics)',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    icon: 'Search',
  },
  PWN: {
    colorVar: 'var(--ctf-cat-pwn)',
    badgeClass: 'border-red-500/40 bg-red-500/10 text-red-400',
    icon: 'Bug',
  },
  MISC: {
    colorVar: 'var(--ctf-cat-misc)',
    badgeClass: 'border-purple-500/40 bg-purple-500/10 text-purple-400',
    icon: 'Code',
  },
};

export const DIFFICULTY_CONFIG: Record<DifficultyKey, DifficultyConfig> = {
  EASY: {
    colorVar: 'var(--ctf-diff-easy)',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-400',
    icon: 'Zap',
  },
  MEDIUM: {
    colorVar: 'var(--ctf-diff-medium)',
    badgeClass: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400',
    icon: 'AlertTriangle',
  },
  HARD: {
    colorVar: 'var(--ctf-diff-hard)',
    badgeClass: 'border-red-500/40 bg-red-500/10 text-red-400',
    icon: 'Skull',
  },
  INSANE: {
    colorVar: 'var(--ctf-diff-insane)',
    badgeClass: 'border-purple-500/40 bg-purple-500/10 text-purple-400',
    icon: 'Skull',
  },
};

const NEUTRAL_CATEGORY: CategoryConfig = {
  colorVar: 'var(--ctf-accent)',
  badgeClass: 'border-[var(--ctf-accent-border)] bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)]',
  icon: 'Code',
};

const NEUTRAL_DIFFICULTY: DifficultyConfig = {
  colorVar: 'var(--ctf-text-support)',
  badgeClass: 'border-[var(--ctf-border-support)] bg-[var(--ctf-bg-support)] text-[var(--ctf-text-support)]',
  icon: 'AlertTriangle',
};

export const DIFFICULTY_ORDER: DifficultyKey[] = ['EASY', 'MEDIUM', 'HARD', 'INSANE'];

export function difficultyRank(difficulty?: string): number {
  const idx = DIFFICULTY_ORDER.indexOf((difficulty || '').trim().toUpperCase() as DifficultyKey);
  return idx === -1 ? DIFFICULTY_ORDER.length : idx;
}

export function getCategoryConfig(category?: string): CategoryConfig {
  const key = (category || '').trim().toUpperCase();
  return CATEGORY_CONFIG[key as CategoryKey] ?? NEUTRAL_CATEGORY;
}

export function getDifficultyConfig(difficulty?: string): DifficultyConfig {
  const key = (difficulty || '').trim().toUpperCase();
  return DIFFICULTY_CONFIG[key as DifficultyKey] ?? NEUTRAL_DIFFICULTY;
}
