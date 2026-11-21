import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { getRecentChallenges, type BackendChallenge } from '../../services/challenges';
import { Badge, Card, Skeleton } from '../ui';

export function RecentChallengesScoreboard() {
  const [recent, setRecent] = useState<BackendChallenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getRecentChallenges(5)
      .then((data) => {
        if (mounted) setRecent(data);
      })
      .catch(() => {
        if (mounted) setRecent([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Card
      as="aside"
      aria-label="Retos recientes"
      padding="sm"
      className="w-full xl:w-80 flex flex-col space-y-4"
    >
      <h3 className="text-xs font-black uppercase tracking-widest text-[var(--ctf-text-primary)] flex items-center gap-2 pb-2 border-b border-[var(--ctf-border-support)]">
        <Zap className="w-4 h-4 text-[var(--ctf-accent)]" aria-hidden="true" />
        <span>Retos Recientes</span>
      </h3>

      {loading ? (
        <div className="space-y-2">
          <Skeleton variant="row" className="h-16" />
          <Skeleton variant="row" className="h-16" />
          <Skeleton variant="row" className="h-16" />
        </div>
      ) : recent.length === 0 ? (
        <p className="text-xs text-[var(--ctf-text-muted)] py-2">Sin retos recientes</p>
      ) : (
        <div className="flex flex-col space-y-2">
          {recent.map((ch) => (
            <div
              key={ch.id || ch.slug}
              className="p-3 bg-[var(--ctf-bg-dominant)] rounded-xl border border-[var(--ctf-border-support)] hover:border-[var(--ctf-accent-border)] transition-colors flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ctf-accent)] uppercase tracking-wider">
                  {ch.category}
                </span>
                <Badge variant="outline">{ch.difficulty}</Badge>
              </div>
              <span className="text-sm font-bold text-[var(--ctf-text-primary)] line-clamp-1">
                {ch.title}
              </span>
              <span className="text-xs text-[var(--ctf-text-support)] font-mono">
                +{ch.points} PTS
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
