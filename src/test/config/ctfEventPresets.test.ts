import { describe, it, expect } from 'vitest';
import {
  CTF_EVENT_PRESETS,
  selectChallengesByCriteria,
  summarizeChallenges,
} from '../../config/ctfEventPresets';
import type { BackendChallenge } from '../../services/challenges';

const makeCh = (
  id: string,
  category: string,
  difficulty: BackendChallenge['difficulty'],
  points = 100
): BackendChallenge => ({
  id,
  slug: id,
  title: `Reto ${id}`,
  description: 'desc',
  category,
  difficulty,
  points,
  solves_count: 0,
  is_solved: false,
});

const POOL: BackendChallenge[] = [
  makeCh('e-web', 'web', 'EASY', 100),
  makeCh('e-crypto', 'crypto', 'EASY', 100),
  makeCh('e-for', 'forensics', 'EASY', 100),
  makeCh('e-pwn', 'pwn', 'EASY', 150),
  makeCh('m-web', 'web', 'MEDIUM', 250),
  makeCh('m-crypto', 'crypto', 'MEDIUM', 200),
  makeCh('m-for', 'forensics', 'MEDIUM', 200),
  makeCh('m-misc', 'misc', 'MEDIUM', 250),
  makeCh('h-web', 'web', 'HARD', 400),
  makeCh('h-pwn', 'pwn', 'HARD', 450),
  makeCh('i-misc', 'misc', 'INSANE', 500),
];

describe('ctfEventPresets', () => {
  it('defines presets for EASY, MEDIUM, HARD and MIXED modes', () => {
    const modes = CTF_EVENT_PRESETS.map((p) => p.mode);
    expect(modes).toEqual(['EASY', 'MEDIUM', 'HARD', 'MIXED']);
  });

  it('filters strictly by EASY, MEDIUM, and HARD (including INSANE) and spreads categories', () => {
    const easy = selectChallengesByCriteria(POOL, { mode: 'EASY', count: 3 });
    expect(easy.selectedIds).toHaveLength(3);
    expect(easy.shortfall).toBe(0);
    const easyCats = easy.selectedIds.map((id) => POOL.find((c) => c.id === id)!.category);
    expect(new Set(easyCats).size).toBe(3);

    const med = selectChallengesByCriteria(POOL, { mode: 'MEDIUM', count: 2 });
    expect(med.selectedIds).toHaveLength(2);
    expect(med.selectedIds.every((id) => POOL.find((c) => c.id === id)!.difficulty === 'MEDIUM')).toBe(
      true
    );

    const hard = selectChallengesByCriteria(POOL, { mode: 'HARD', count: 3 });
    expect(hard.selectedIds).toHaveLength(3);
    expect(hard.selectedIds).toContain('i-misc');
  });

  it('reports shortfall accurately when requesting more challenges than available', () => {
    const res = selectChallengesByCriteria(POOL, { mode: 'HARD', count: 6 });
    expect(res.availableCount).toBe(3);
    expect(res.selectedIds).toHaveLength(3);
    expect(res.shortfall).toBe(3);
  });

  it('mixes difficulties proportionally in MIXED mode and summarizes points & counts', () => {
    const mixed = selectChallengesByCriteria(POOL, { mode: 'MIXED', count: 6 });
    expect(mixed.selectedIds).toHaveLength(6);

    const summary = summarizeChallenges(POOL, mixed.selectedIds);
    expect(summary.count).toBe(6);
    expect(summary.byDifficulty.EASY).toBeGreaterThanOrEqual(1);
    expect(summary.byDifficulty.MEDIUM).toBeGreaterThanOrEqual(1);
    expect(summary.byDifficulty.HARD + summary.byDifficulty.INSANE).toBeGreaterThanOrEqual(1);
    expect(summary.totalPoints).toBeGreaterThan(0);
  });
});
