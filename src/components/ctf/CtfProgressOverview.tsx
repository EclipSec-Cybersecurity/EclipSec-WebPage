import { Target } from 'lucide-react';
import { Card } from '../ui';
import { CategoryIcon } from './ChallengeMetaBadges';
import { getCategoryConfig } from './challengeMeta';

export interface ProgressSummary {
  solvedCount: number;
  total: number;
  totalPoints: number;
  earnedPoints: number;
  percent: number;
  categories: [string, { total: number; solved: number }][];
}

export interface CtfProgressOverviewProps {
  progress: ProgressSummary;
  globalRank?: number | string | null;
  selectedCategory: string;
  onToggleCategory: (category: string) => void;
}

export function CtfProgressOverview({
  progress,
  globalRank,
  selectedCategory,
  onToggleCategory,
}: CtfProgressOverviewProps) {
  return (
    <Card as="section" aria-label="Progreso del jugador" padding="lg" className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-3">
          <Target className="w-8 h-8 text-[var(--ctf-accent)] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-black text-[var(--ctf-text-primary)] tracking-wide">
              Tu progreso en la arena
            </h2>
            <p className="text-xs text-[var(--ctf-text-support)]">
              {progress.total > 0
                ? `${progress.total} retos activos · ${progress.totalPoints} PTS en juego`
                : 'Aún no hay retos activos.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 text-center md:text-right">
          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Resueltos
            </div>
            <div className="text-xl font-black text-[var(--ctf-accent)]">
              {progress.solvedCount}
              <span className="text-[var(--ctf-text-muted)] text-sm"> / {progress.total}</span>
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Puntos
            </div>
            <div className="text-xl font-black text-[var(--ctf-text-primary)]">
              {progress.earnedPoints}
              <span className="text-[var(--ctf-text-muted)] text-sm"> / {progress.totalPoints}</span>
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Ranking
            </div>
            <div className="text-xl font-black text-[var(--ctf-text-primary)]">
              {globalRank ?? '—'}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          aria-label="Retos resueltos"
          className="h-2.5 w-full rounded-full bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] overflow-hidden"
        >
          <div
            className="h-full bg-[var(--ctf-accent)] transition-all duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="mt-1.5 text-xs text-[var(--ctf-text-muted)] text-right">
          {progress.percent}% completado
        </div>
      </div>

      {progress.categories.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {progress.categories.map(([cat, { total, solved }]) => {
            const active = selectedCategory.toLowerCase() === cat.toLowerCase();
            const catConfig = getCategoryConfig(cat);
            return (
              <button
                type="button"
                key={cat}
                onClick={() => onToggleCategory(active ? '' : cat)}
                aria-pressed={active}
                aria-label={`${cat}: ${solved} de ${total} resueltos`}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-bold uppercase tracking-wider transition-all ${catConfig.badgeClass} ${
                  active ? 'ring-1 ring-[var(--ctf-accent)]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <CategoryIcon category={cat} className="w-3.5 h-3.5" />
                <span>{cat}</span>
                <span className="font-mono text-[var(--ctf-text-primary)]">
                  {solved}/{total}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
