import { CheckCircle2, ChevronRight, Users } from 'lucide-react';
import type { BackendChallenge } from '../../services/challenges';
import { Button, Card } from '../ui';
import { CategoryBadge, DifficultyBadge } from './ChallengeMetaBadges';
import { getDifficultyConfig } from './challengeMeta';

export interface CtfChallengeCardProps {
  challenge: BackendChallenge;
  onSelect: (challenge: BackendChallenge) => void;
}

export function CtfChallengeCard({ challenge, onSelect }: CtfChallengeCardProps) {
  const diffConfig = getDifficultyConfig(challenge.difficulty);

  return (
    <Card
      as="article"
      tone={challenge.is_solved ? 'ctf-active' : 'ctf'}
      padding="md"
      className="group flex flex-col justify-between relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--ctf-accent-border)]"
    >
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-full w-1"
        style={{
          backgroundColor: diffConfig.colorVar,
          opacity: challenge.is_solved ? 1 : 0.65,
        }}
      />

      <div className="flex items-center justify-between gap-2 mb-3 pl-2">
        <CategoryBadge category={challenge.category} />
        <DifficultyBadge difficulty={challenge.difficulty} />
      </div>

      <div className="mb-4 pl-2">
        <h3 className="text-base font-bold text-[var(--ctf-text-primary)] mb-1.5 line-clamp-1 flex items-center gap-2 group-hover:text-[var(--ctf-accent)] transition-colors">
          {challenge.is_solved && (
            <CheckCircle2
              className="w-4 h-4 text-[var(--ctf-accent)] shrink-0"
              aria-label="Resuelto"
            />
          )}
          <span>{challenge.title}</span>
        </h3>
        <p className="text-sm text-[var(--ctf-text-support)] line-clamp-2 leading-relaxed prose-measure">
          {challenge.description}
        </p>
      </div>

      <div className="pt-3 pl-2 border-t border-[var(--ctf-border-support)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-xs text-[var(--ctf-text-muted)] uppercase tracking-wider">
              Recompensa
            </div>
            <div className="text-base font-black text-[var(--ctf-text-primary)]">
              +{challenge.points} <span className="text-xs text-[var(--ctf-accent)]">PTS</span>
            </div>
          </div>

          <div
            className="flex items-center gap-1 text-xs text-[var(--ctf-text-support)]"
            title="Jugadores que lo resolvieron"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>{challenge.solves_count || 0}</span>
          </div>
        </div>

        <Button
          variant={challenge.is_solved ? 'ctf-ghost' : 'ctf-primary'}
          size="md"
          onClick={() => onSelect(challenge)}
          rightIcon={<ChevronRight className="w-4 h-4" aria-hidden="true" />}
        >
          {challenge.is_solved ? 'Ver reto' : 'Lanzar reto'}
        </Button>
      </div>
    </Card>
  );
}
