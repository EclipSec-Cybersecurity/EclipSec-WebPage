import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilterX, LayoutGrid, LogOut, Shield, Trophy } from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { getAcademyState, logoutAcademy } from '../lib/ctfAcademy';
import { getChallenges, type BackendChallenge } from '../services/challenges';
import { isLoggedIn, type CtfUser } from '../services/auth';
import { CategorySidebarFilter } from '../components/ctf/CategorySidebarFilter';
import { RecentChallengesScoreboard } from '../components/ctf/RecentChallengesScoreboard';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { CtfEmptyState, CtfErrorState, CtfLoadingState } from '../components/ctf/CtfStateViews';
import {
  CtfProgressOverview,
  type ProgressSummary,
} from '../components/ctf/CtfProgressOverview';
import {
  CtfFilterToolbar,
  type SortKey,
  type StatusFilter,
} from '../components/ctf/CtfFilterToolbar';
import { CtfChallengeCard } from '../components/ctf/CtfChallengeCard';
import { CtfChallengeModal } from '../components/ctf/CtfChallengeModal';
import { difficultyRank } from '../components/ctf/challengeMeta';
import { Button, buttonClasses, Card } from '../components/ui';

function sortChallenges(list: BackendChallenge[], sort: SortKey): BackendChallenge[] {
  const copy = [...list];
  switch (sort) {
    case 'POINTS_ASC':
      return copy.sort((a, b) => a.points - b.points);
    case 'POINTS_DESC':
      return copy.sort((a, b) => b.points - a.points);
    case 'SOLVES_DESC':
      return copy.sort((a, b) => (b.solves_count || 0) - (a.solves_count || 0));
    case 'DIFFICULTY':
      return copy.sort(
        (a, b) =>
          difficultyRank(a.difficulty) - difficultyRank(b.difficulty) || a.points - b.points
      );
    case 'RECOMMENDED':
    default:
      return copy.sort(
        (a, b) =>
          Number(a.is_solved) - Number(b.is_solved) ||
          difficultyRank(a.difficulty) - difficultyRank(b.difficulty) ||
          a.points - b.points
      );
  }
}

const CTFLobby = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<CtfUser | null>(null);
  const [challenges, setChallenges] = useState<BackendChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [sort, setSort] = useState<SortKey>('RECOMMENDED');
  const [selectedChallenge, setSelectedChallenge] = useState<BackendChallenge | null>(null);

  const loadLobby = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const [stateResult, challengesResult] = await Promise.allSettled([
      getAcademyState(),
      getChallenges(),
    ]);

    if (stateResult.status === 'fulfilled') {
      setCurrentUser(stateResult.value.currentUser);
    } else {
      console.error('Failed to load academy state:', stateResult.reason);
    }

    if (challengesResult.status === 'fulfilled') {
      setChallenges(challengesResult.value);
    } else {
      console.error('Failed to load challenges:', challengesResult.reason);
      setLoadError(
        challengesResult.reason instanceof Error
          ? challengesResult.reason.message
          : 'No se pudo cargar el catálogo de retos.'
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate(NAV_ROUTES.ctf, { replace: true });
      return;
    }
    void loadLobby();
  }, [navigate, loadLobby]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutAcademy();
    } finally {
      navigate(NAV_ROUTES.ctf, { replace: true });
    }
  };

  const handleSidebarFilterChange = (filters: { category: string; difficulty: string }) => {
    setCategory(filters.category);
    setDifficulty(filters.difficulty);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCategory('');
    setDifficulty('');
    setStatus('ALL');
  };

  const handleChallengeSolved = (challengeRef: string, newTotalScore: number) => {
    setChallenges((prev) =>
      prev.map((item) =>
        item.slug === challengeRef || item.id === challengeRef
          ? { ...item, is_solved: true, solves_count: (item.solves_count || 0) + 1 }
          : item
      )
    );
    setCurrentUser((prev) => (prev ? { ...prev, score: newTotalScore } : prev));
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || category !== '' || difficulty !== '' || status !== 'ALL';

  const visibleChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = challenges.filter((ch) => {
      const matchesSearch =
        q === '' ||
        ch.title.toLowerCase().includes(q) ||
        ch.description.toLowerCase().includes(q) ||
        ch.category.toLowerCase().includes(q);
      const matchesCategory =
        !category || ch.category.toLowerCase() === category.toLowerCase();
      const matchesDifficulty =
        !difficulty || ch.difficulty.toUpperCase() === difficulty.toUpperCase();
      const matchesStatus =
        status === 'ALL' || (status === 'SOLVED' ? ch.is_solved : !ch.is_solved);
      return matchesSearch && matchesCategory && matchesDifficulty && matchesStatus;
    });
    return sortChallenges(filtered, sort);
  }, [challenges, searchQuery, category, difficulty, status, sort]);

  const progress = useMemo<ProgressSummary>(() => {
    const solved = challenges.filter((c) => c.is_solved);
    const totalPoints = challenges.reduce((acc, c) => acc + c.points, 0);
    const earnedPoints = solved.reduce((acc, c) => acc + c.points, 0);

    const byCategory = new Map<string, { total: number; solved: number }>();
    challenges.forEach((c) => {
      const key = c.category.toUpperCase();
      const entry = byCategory.get(key) ?? { total: 0, solved: 0 };
      entry.total += 1;
      if (c.is_solved) entry.solved += 1;
      byCategory.set(key, entry);
    });

    return {
      solvedCount: solved.length,
      total: challenges.length,
      totalPoints,
      earnedPoints,
      percent: challenges.length ? Math.round((solved.length / challenges.length) * 100) : 0,
      categories: [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0])),
    };
  }, [challenges]);

  if (loading) {
    return (
      <CtfPageShell maxWidth="wide">
        <CtfLoadingState message="Cargando Lobby de Desafíos CTF..." cards={4} />
      </CtfPageShell>
    );
  }

  return (
    <CtfPageShell maxWidth="wide">
      <div className="w-full grid grid-cols-1 xl:grid-cols-[16rem_minmax(0,1fr)_20rem] gap-6 xl:gap-8 items-start">
        <div className="order-2 xl:order-1 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
          <CategorySidebarFilter
            category={category}
            difficulty={difficulty}
            onFilterChange={handleSidebarFilterChange}
          />
        </div>

        <div className="order-1 xl:order-2 min-w-0">
          <header className="flex flex-wrap items-center justify-between border-b border-[var(--ctf-border-support)] pb-4 mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-[var(--ctf-accent)] rounded-lg">
                <Shield className="w-7 h-7 text-[var(--ctf-accent)]" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-widest uppercase text-[var(--ctf-text-primary)] flex items-center gap-2">
                  <span>CHALLENGE LOBBY</span>
                  <span className="text-xs font-semibold text-[var(--ctf-accent)] border border-[var(--ctf-accent-border)] bg-[var(--ctf-accent-surface)] px-2 py-0.5 rounded">
                    CTF ARENA
                  </span>
                </h1>
                <p className="text-xs text-[var(--ctf-text-support)]">
                  EclipSec Cyber Range Platform
                </p>
              </div>
            </div>

            {currentUser && (
              <nav aria-label="Navegación CTF" className="flex flex-wrap items-center gap-3">
                <Link to={NAV_ROUTES.ctfChallenges} className={buttonClasses('ctf-ghost', 'sm')}>
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" /> Catálogo
                </Link>

                <Link to={NAV_ROUTES.ctfLeaderboard} className={buttonClasses('ctf-ghost', 'sm')}>
                  <Trophy className="w-4 h-4" aria-hidden="true" /> Leaderboard
                </Link>

                <Link
                  to={NAV_ROUTES.ctfProfile}
                  className="flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[var(--ctf-bg-support)] border border-[var(--ctf-accent-border)] hover:border-[var(--ctf-accent)] transition-all"
                >
                  <span className="w-8 h-8 rounded-full bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] flex items-center justify-center font-bold text-xs uppercase border border-[var(--ctf-accent-border)]">
                    {currentUser.username?.[0] || 'U'}
                  </span>
                  <span className="flex flex-col text-left">
                    <span className="text-xs font-semibold text-[var(--ctf-text-primary)]">
                      {currentUser.username} ({currentUser.role || 'USER'})
                    </span>
                    <span className="text-xs text-[var(--ctf-text-support)]">
                      <strong className="text-[var(--ctf-accent)]">{currentUser.score || 0}</strong>{' '}
                      PTS · {currentUser.rankName || 'Noob'}
                    </span>
                  </span>
                </Link>

                <Button
                  variant="danger"
                  size="sm"
                  isLoading={loggingOut}
                  onClick={handleLogout}
                  title="Cerrar Sesión"
                  leftIcon={<LogOut className="w-4 h-4" aria-hidden="true" />}
                >
                  <span className="hidden sm:inline">Salir</span>
                </Button>
              </nav>
            )}
          </header>

          <CtfProgressOverview
            progress={progress}
            globalRank={currentUser?.globalRank}
            selectedCategory={category}
            onToggleCategory={setCategory}
          />

          <CtfFilterToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sort={sort}
            onSortChange={setSort}
            status={status}
            onStatusChange={setStatus}
            visibleCount={visibleChallenges.length}
            totalCount={challenges.length}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />

          {loadError ? (
            <CtfErrorState message={loadError} onRetry={() => void loadLobby()} />
          ) : challenges.length === 0 ? (
            <CtfEmptyState
              title="Aún no hay retos disponibles"
              hint="Pronto se publicarán nuevos desafíos en la plataforma."
            />
          ) : visibleChallenges.length === 0 ? (
            <Card padding="lg" className="border-dashed text-center space-y-4 py-12">
              <FilterX className="w-12 h-12 mx-auto text-[var(--ctf-accent)]" aria-hidden="true" />
              <p className="text-lg font-bold text-[var(--ctf-text-primary)]">
                Ningún reto coincide con tus filtros
              </p>
              <Button
                variant="ctf-ghost"
                onClick={clearFilters}
                leftIcon={<FilterX className="w-4 h-4" aria-hidden="true" />}
              >
                Limpiar filtros
              </Button>
            </Card>
          ) : (
            <section aria-label="Listado de retos" className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {visibleChallenges.map((ch) => (
                <CtfChallengeCard key={ch.id || ch.slug} challenge={ch} onSelect={setSelectedChallenge} />
              ))}
            </section>
          )}
        </div>

        <div className="order-3 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
          <RecentChallengesScoreboard />
        </div>
      </div>

      <CtfChallengeModal
        key={selectedChallenge?.slug || selectedChallenge?.id || 'modal'}
        challenge={selectedChallenge}
        onClose={() => setSelectedChallenge(null)}
        onSolved={handleChallengeSolved}
      />
    </CtfPageShell>
  );
};

export default CTFLobby;
