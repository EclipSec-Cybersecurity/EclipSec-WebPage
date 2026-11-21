import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trophy, Users } from 'lucide-react';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { CtfEmptyState, CtfErrorState } from '../components/ctf/CtfStateViews';
import { buttonClasses, Card, SkeletonTableRows } from '../components/ui';
import { getLeaderboard, type LeaderboardEntry } from '../services/leaderboard';
import { getCountryFlag } from '../lib/ctfAcademy';
import { NAV_ROUTES } from '../config/site';

const RANK_ACCENT: Record<number, string> = {
  1: 'var(--ctf-gold)',
  2: 'var(--ctf-silver)',
  3: 'var(--ctf-bronze)',
};

export default function CTFLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [totalPlayers, setTotalPlayers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLeaderboard(100);
      setEntries(data.leaderboard);
      setTotalPlayers(data.total_players);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el ranking.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <CtfPageShell>
      <header className="flex flex-wrap items-center justify-between border-b border-[var(--ctf-border-support)] pb-4 mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 border-2 border-[var(--ctf-accent)] rounded-lg">
            <Trophy className="w-5 h-5 text-[var(--ctf-accent)]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-widest uppercase text-[var(--ctf-text-primary)]">
              Leaderboard
            </h1>
            <p className="text-xs text-[var(--ctf-text-support)] uppercase tracking-widest flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{totalPlayers} jugadores</span>
            </p>
          </div>
        </div>

        <Link to={NAV_ROUTES.ctfLobby} className={buttonClasses('ctf-ghost', 'sm')}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver al lobby
        </Link>
      </header>

      {loading ? (
        <div role="status" aria-live="polite" className="space-y-4">
          <p className="text-xs font-bold tracking-widest uppercase text-[var(--ctf-accent)]">
            Cargando ranking ...
          </p>
          <SkeletonTableRows rows={6} />
        </div>
      ) : error ? (
        <CtfErrorState message={error} onRetry={load} />
      ) : entries.length === 0 ? (
        <CtfEmptyState
          title="Aún no hay jugadores en el ranking"
          hint="Resuelve un challenge para aparecer aquí."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider border-b border-[var(--ctf-border-support)]">
                <th className="text-left px-4 py-3 font-semibold">#</th>
                <th className="text-left px-4 py-3 font-semibold">Jugador</th>
                <th className="text-right px-4 py-3 font-semibold">Solves</th>
                <th className="text-right px-4 py-3 font-semibold">Puntos</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const accent = RANK_ACCENT[entry.rank];
                return (
                  <tr
                    key={entry.user_id}
                    className="border-b border-[var(--ctf-border-support)]/40 last:border-0 hover:bg-[var(--ctf-accent-surface)] transition-colors"
                  >
                    <td className="px-4 py-3 font-black" style={accent ? { color: accent } : undefined}>
                      {entry.rank}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`${NAV_ROUTES.ctfProfile}/${encodeURIComponent(entry.username)}`}
                        className="inline-flex items-center gap-2 text-[var(--ctf-text-primary)] hover:text-[var(--ctf-accent)] transition-colors"
                      >
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] text-[var(--ctf-text-support)]">
                          {getCountryFlag(entry.nationality)}
                        </span>
                        <span className="font-bold">{entry.username}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--ctf-text-support)]">
                      {entry.solves_count}
                    </td>
                    <td className="px-4 py-3 text-right font-black text-[var(--ctf-accent)]">
                      {entry.score}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </CtfPageShell>
  );
}
