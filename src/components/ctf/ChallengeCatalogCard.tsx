import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ctfChallengeRoute } from '../../config/site';
import type { CtfCatalogChallenge } from '../../services/ctfCatalog';
import { buttonClasses, Card } from '../ui';
import { CategoryBadge, DifficultyBadge } from './ChallengeMetaBadges';

export interface ChallengeCatalogCardProps {
  challenge: CtfCatalogChallenge;
  index?: number;
}

export function ChallengeCatalogCard({ challenge }: ChallengeCatalogCardProps) {
  return (
    <Card
      as="article"
      padding="lg"
      className="flex flex-col justify-between transition-all duration-200 hover:border-[var(--ctf-accent-border)]"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <CategoryBadge category={challenge.category} />
          <DifficultyBadge difficulty={challenge.difficulty} />
        </div>

        <h2 className="text-lg font-bold text-[var(--ctf-text-primary)] tracking-wide mb-2">
          {challenge.name}
        </h2>

        {challenge.description && (
          <p className="text-sm text-[var(--ctf-text-support)] leading-relaxed line-clamp-3 prose-measure">
            {challenge.description}
          </p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--ctf-border-support)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs font-mono">
          {challenge.points !== undefined && (
            <span className="text-[var(--ctf-accent)] font-black">+{challenge.points} PTS</span>
          )}
          {challenge.version && (
            <span className="text-[var(--ctf-text-muted)]">v{challenge.version}</span>
          )}
        </div>

        <Link
          to={ctfChallengeRoute(challenge.slug || challenge.id)}
          className={buttonClasses('ctf-primary', 'md')}
        >
          Ver challenge <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
