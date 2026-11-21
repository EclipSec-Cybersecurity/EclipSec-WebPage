import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Globe,
  LayoutGrid,
  Lightbulb,
  LogOut,
  Shield,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { formatDate, getAcademyState, getCountryFlag, logoutAcademy } from '../lib/ctfAcademy';
import {
  getUserProfile,
  isLoggedIn,
  type CtfUser,
  type RecentSolve,
  type UserProfileResponse,
} from '../services/auth';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { CtfErrorState, CtfLoadingState } from '../components/ctf/CtfStateViews';
import { getCategoryConfig } from '../components/ctf/challengeMeta';
import { Badge, Button, buttonClasses, Card } from '../components/ui';

const RANK_BADGE_CLASS: Record<string, string> = {
  Omniscient: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-400',
  Guru: 'border-purple-500/40 bg-purple-500/10 text-purple-400',
  'Elite Hacker': 'border-red-500/40 bg-red-500/10 text-red-400',
  'Pro Hacker': 'border-blue-500/40 bg-blue-500/10 text-blue-400',
  Hacker: 'border-[var(--ctf-accent-border)] bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)]',
  'Script Kiddie': 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400',
  Noob: 'border-[var(--ctf-border-support)] bg-[var(--ctf-bg-support)] text-[var(--ctf-text-support)]',
};

const CTFProfile = () => {
  const { username: paramUsername } = useParams<{ username?: string }>();
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<CtfUser | null>(null);
  const [profileData, setProfileData] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isLoggedIn() && !paramUsername) {
      navigate(NAV_ROUTES.ctf, { replace: true });
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError('');

      try {
        const academyState = await getAcademyState();
        const me = academyState.currentUser;
        setCurrentUser(me);

        const targetUser = paramUsername || me?.username;
        if (!targetUser) {
          setError('Usuario no especificado.');
          return;
        }

        try {
          const profile = await getUserProfile(targetUser);
          setProfileData(profile);
        } catch {
          if (me && me.username.toLowerCase() === targetUser.toLowerCase()) {
            setProfileData({
              username: me.username,
              role: me.role || 'user',
              nationality: me.nationality || 'CL',
              score: me.score || 0,
              rankName: me.rankName || 'Noob',
              globalRank: me.globalRank ?? me.global_rank ?? null,
              global_rank: me.global_rank ?? me.globalRank ?? null,
              solvesCount:
                me.solvesCount ?? me.solves_count ?? me.completedChallengeIds?.length ?? 0,
              createdAt: me.createdAt || me.created_at,
              description: me.description,
            });
          } else {
            setError(`No se pudo cargar el perfil de @${targetUser}.`);
          }
        }
      } catch {
        setError('Error al comunicarse con el servidor CTF.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [paramUsername, navigate]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutAcademy();
    } finally {
      navigate(NAV_ROUTES.ctf, { replace: true });
    }
  };

  if (loading) {
    return (
      <CtfPageShell maxWidth="6xl">
        <CtfLoadingState message="Cargando Perfil..." cards={4} />
      </CtfPageShell>
    );
  }

  const displayUser: UserProfileResponse | null =
    profileData ||
    (currentUser
      ? {
          username: currentUser.username,
          role: currentUser.role || 'user',
          nationality: currentUser.nationality || 'CL',
          score: currentUser.score || 0,
          rankName: currentUser.rankName || 'Noob',
          globalRank: currentUser.globalRank ?? currentUser.global_rank ?? null,
          global_rank: currentUser.global_rank ?? currentUser.globalRank ?? null,
          solvesCount: currentUser.solvesCount ?? currentUser.solves_count ?? 0,
          createdAt: currentUser.createdAt || currentUser.created_at,
          description: currentUser.description,
        }
      : null);

  if (error || !displayUser) {
    return (
      <CtfPageShell maxWidth="6xl">
        <CtfErrorState message={error || 'Perfil no encontrado'} />
        <div className="mt-4 flex justify-center">
          <Link to={NAV_ROUTES.ctfLobby} className={buttonClasses('ctf-ghost', 'md')}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver al Lobby
          </Link>
        </div>
      </CtfPageShell>
    );
  }

  const rawGlobalRank = displayUser.globalRank ?? displayUser.global_rank;
  const displayRank =
    typeof rawGlobalRank === 'number' ? `#${rawGlobalRank}` : rawGlobalRank || 'Sin clasificar';
  const isAdmin = displayUser.role?.toLowerCase() === 'admin';
  const countryCode = getCountryFlag(displayUser.nationality);
  const rankBadgeClass = RANK_BADGE_CLASS[displayUser.rankName] || RANK_BADGE_CLASS.Noob;

  const categoryMap = displayUser.categoryBreakdown;
  const categoriesList: { category: string; count: number; points: number }[] = Array.isArray(
    categoryMap
  )
    ? categoryMap
    : categoryMap
      ? Object.entries(categoryMap).map(([cat, val]) => ({
          category: cat.toUpperCase(),
          count: val.count,
          points: val.points,
        }))
      : [];

  const recentSolves: RecentSolve[] = displayUser.recentSolves || [];

  return (
    <CtfPageShell maxWidth="6xl">
      <header className="flex flex-wrap items-center justify-between border-b border-[var(--ctf-border-support)] pb-4 mb-8 gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={NAV_ROUTES.ctfLobby}
            className="p-2 border border-[var(--ctf-border-support)] rounded-lg hover:bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] transition-colors"
            title="Ir al Lobby de Retos"
            aria-label="Ir al Lobby de Retos"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </Link>
          <div className="p-2 border-2 border-[var(--ctf-accent)] rounded-lg">
            <Shield className="w-6 h-6 text-[var(--ctf-accent)]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-widest uppercase text-[var(--ctf-text-primary)] flex items-center gap-2">
              HACKER PROFILE
            </h1>
            <p className="text-xs text-[var(--ctf-text-support)]">EclipSec CTF Academy Platform</p>
          </div>
        </div>

        <nav aria-label="Navegación de perfil" className="flex items-center gap-3">
          <Link to={NAV_ROUTES.ctfLobby} className={buttonClasses('ctf-ghost', 'sm')}>
            <LayoutGrid className="w-4 h-4" aria-hidden="true" /> Lobby de Retos
          </Link>

          {currentUser && (
            <Button
              variant="danger"
              size="sm"
              isLoading={loggingOut}
              onClick={handleLogout}
              leftIcon={<LogOut className="w-4 h-4" aria-hidden="true" />}
            >
              Cerrar Sesión
            </Button>
          )}
        </nav>
      </header>

      <Card as="section" tone="ctf-active" padding="lg" className="mb-8">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="relative">
              <div
                className={`w-24 h-24 rounded-2xl border-2 flex items-center justify-center text-3xl font-black bg-[var(--ctf-bg-dominant)] ${
                  isAdmin
                    ? 'border-[var(--ctf-danger)] text-[var(--ctf-danger)]'
                    : 'border-[var(--ctf-accent)] text-[var(--ctf-accent)]'
                }`}
              >
                {displayUser.username.substring(0, 2).toUpperCase()}
              </div>
              <span className="absolute -bottom-2 -right-2 text-xs font-mono font-bold bg-[var(--ctf-bg-support)] border border-[var(--ctf-border-support)] text-[var(--ctf-text-primary)] px-2 py-0.5 rounded-md">
                {countryCode}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                <h2 className="text-2xl font-black text-[var(--ctf-text-primary)] tracking-wider">
                  {displayUser.username}
                </h2>
                <Badge variant={isAdmin ? 'danger' : 'accent'}>
                  {isAdmin ? 'ADMIN' : 'USER'}
                </Badge>
              </div>

              <p className="text-xs text-[var(--ctf-text-support)] mb-3">
                Nacionalidad: <strong className="text-[var(--ctf-text-primary)]">{displayUser.nationality}</strong>
                {' · '}
                Registrado:{' '}
                <strong className="text-[var(--ctf-text-primary)]">
                  {displayUser.createdAt ? formatDate(displayUser.createdAt) : 'Reciente'}
                </strong>
              </p>

              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold tracking-wider ${rankBadgeClass}`}
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                RANGO: {displayUser.rankName.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end justify-center text-right">
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-widest mb-1">
              Status Global
            </div>
            <div className="text-2xl font-black text-[var(--ctf-accent)]">{displayRank}</div>
          </div>
        </div>
      </Card>

      <section aria-label="Indicadores de rendimiento" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card padding="md" className="flex items-center gap-4">
          <div className="p-3 bg-[var(--ctf-accent-surface)] border border-[var(--ctf-accent-border)] rounded-lg text-[var(--ctf-accent)]">
            <Trophy className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Puntaje Total
            </div>
            <div className="text-2xl font-black text-[var(--ctf-text-primary)]">
              {displayUser.score} <span className="text-xs font-normal text-[var(--ctf-accent)]">PTS</span>
            </div>
          </div>
        </Card>

        <Card padding="md" className="flex items-center gap-4">
          <div className={`p-3 rounded-lg border ${rankBadgeClass}`}>
            <Zap className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Rango Hacker
            </div>
            <div className="text-lg font-black text-[var(--ctf-text-primary)]">{displayUser.rankName}</div>
          </div>
        </Card>

        <Card padding="md" className="flex items-center gap-4 ranking-badge">
          <div className="p-3 bg-[var(--ctf-bg-support)] border border-[var(--ctf-border-support)] rounded-lg text-[var(--ctf-accent)]">
            <TrendingUp className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Puesto Global
            </div>
            <div className="text-lg font-bold text-[var(--ctf-accent)]">{displayRank}</div>
          </div>
        </Card>

        <Card padding="md" className="flex items-center gap-4">
          <div className="p-3 bg-[var(--ctf-accent-surface)] border border-[var(--ctf-accent-border)] rounded-lg text-[var(--ctf-accent)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-[var(--ctf-text-support)] uppercase tracking-wider">
              Retos Resueltos
            </div>
            <div className="text-2xl font-black text-[var(--ctf-text-primary)]">
              {displayUser.solvesCount}{' '}
              <span className="text-xs font-normal text-[var(--ctf-text-support)]">SOLVES</span>
            </div>
          </div>
        </Card>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card as="section" padding="lg" className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--ctf-text-primary)] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-[var(--ctf-accent)]" aria-hidden="true" />
              Desglose por Categoría
            </h2>

            {categoriesList.length === 0 ? (
              <div className="space-y-4">
                {['WEB', 'CRYPTO', 'FORENSICS', 'PWN', 'MISC'].map((cat) => {
                  const cfg = getCategoryConfig(cat);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span style={{ color: cfg.colorVar }}>{cat}</span>
                        <span className="text-[var(--ctf-text-support)]">0 pts</span>
                      </div>
                      <div className="w-full bg-[var(--ctf-bg-dominant)] rounded-full h-2 overflow-hidden border border-[var(--ctf-border-support)]">
                        <div className="h-full rounded-full w-0" style={{ backgroundColor: cfg.colorVar }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {categoriesList.map((item) => {
                  const cfg = getCategoryConfig(item.category);
                  return (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span style={{ color: cfg.colorVar }}>{item.category.toUpperCase()}</span>
                        <span className="text-[var(--ctf-text-primary)]">
                          {item.count} solves ({item.points} pts)
                        </span>
                      </div>
                      <div className="w-full bg-[var(--ctf-bg-dominant)] rounded-full h-2 overflow-hidden border border-[var(--ctf-border-support)]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            backgroundColor: cfg.colorVar,
                            width: `${Math.min(100, item.count * 20)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--ctf-border-support)] text-xs text-[var(--ctf-text-support)] flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-[var(--ctf-warning)] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="prose-measure">
              Demuestra tus habilidades resolviendo retos de distintas categorías en el Lobby.
            </span>
          </div>
        </Card>

        <Card as="section" padding="lg" className="lg:col-span-2">
          <h2 className="text-base font-bold text-[var(--ctf-text-primary)] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[var(--ctf-accent)]" aria-hidden="true" />
            Últimas Resoluciones (Solves)
          </h2>

          {recentSolves.length === 0 ? (
            <div className="border border-dashed border-[var(--ctf-border-support)] rounded-xl p-8 text-center text-[var(--ctf-text-support)]">
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-[var(--ctf-text-muted)]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[var(--ctf-text-primary)]">
                Sin resoluciones recientes registradas.
              </p>
              <p className="text-xs text-[var(--ctf-text-support)] mt-1">
                Accede al Lobby para resolver tu primer desafío.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {recentSolves.map((solve, idx) => {
                const catCfg = getCategoryConfig(solve.category);
                return (
                  <div
                    key={solve.challenge_id || idx}
                    className="ctf-panel p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-lg border ${catCfg.badgeClass}`}>
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--ctf-text-primary)] truncate">
                          {solve.challenge_title}
                        </div>
                        <div className="text-xs text-[var(--ctf-text-support)] flex flex-wrap items-center gap-2 mt-0.5">
                          <Badge>{solve.category}</Badge>
                          <span>{solve.solved_at ? formatDate(solve.solved_at) : 'Reciente'}</span>
                        </div>
                      </div>
                    </div>

                    <Badge variant="accent">+{solve.points} PTS</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </CtfPageShell>
  );
};

export default CTFProfile;
