import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search,
    Trophy,
    CheckCircle2,
    LogOut,
    Zap,
    Skull,
    AlertTriangle,
    Globe,
    Key,
    Bug,
    Code,
    Loader2,
    ExternalLink,
    ChevronRight,
    LayoutGrid,
    List,
    Users,
    RefreshCw,
    FilterX,
    Target,
    Terminal,
    Download,
    Link2,
    Copy,
    Check,
    Home,
    Shield,
    Calendar,
    Sparkles,
} from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { getAcademyState, logoutAcademy } from '../lib/ctfAcademy';
import {
    CLI_INSTALLERS,
    downloadCliInstaller,
    downloadCliLinkFile,
    type InstallerPlatform,
} from '../lib/cliLink';
import { getChallenges, type BackendChallenge } from '../services/challenges';
import { getEvents } from '../services/events';
import { isLoggedIn, type CtfUser } from '../services/auth';
import { CategorySidebarFilter } from '../components/ctf/CategorySidebarFilter';
import { RecentChallengesScoreboard } from '../components/ctf/RecentChallengesScoreboard';
import { CTFEventsSection } from '../components/ctf/CTFEventsSection';
import { FeaturedChallengeShelves } from '../components/ctf/FeaturedChallengeShelves';
import { ChallengeLearningPanel } from '../components/ctf/ChallengeLearningPanel';
import { MentorChatDrawer } from '../components/ctf/MentorChatDrawer';

type Difficulty = BackendChallenge['difficulty'];
type StatusFilter = 'ALL' | 'PENDING' | 'SOLVED';
type SortKey = 'RECOMMENDED' | 'POINTS_ASC' | 'POINTS_DESC' | 'SOLVES_DESC' | 'DIFFICULTY';

const DIFFICULTY_ORDER: Difficulty[] = ['EASY', 'MEDIUM', 'HARD', 'INSANE'];

const DIFFICULTY_CONFIG: Record<
    Difficulty,
    { color: string; border: string; bg: string; icon: React.ReactNode }
> = {
    EASY: {
        color: '#00ff41',
        border: 'rgba(0,255,65,0.4)',
        bg: 'rgba(0,255,65,0.08)',
        icon: <Zap className="w-3.5 h-3.5" />,
    },
    MEDIUM: {
        color: '#eab308',
        border: 'rgba(234,179,8,0.4)',
        bg: 'rgba(234,179,8,0.08)',
        icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    HARD: {
        color: '#ef4444',
        border: 'rgba(239,68,68,0.4)',
        bg: 'rgba(239,68,68,0.08)',
        icon: <Skull className="w-3.5 h-3.5" />,
    },
    INSANE: {
        color: '#a855f7',
        border: 'rgba(168,85,247,0.4)',
        bg: 'rgba(168,85,247,0.08)',
        icon: <Skull className="w-3.5 h-3.5" />,
    },
};

const CATEGORY_CONFIG: Record<string, { color: string; icon: React.ReactNode }> = {
    WEB: { color: '#3b82f6', icon: <Globe className="w-4 h-4" /> },
    CRYPTO: { color: '#eab308', icon: <Key className="w-4 h-4" /> },
    FORENSICS: { color: '#10b981', icon: <Search className="w-4 h-4" /> },
    PWN: { color: '#ef4444', icon: <Bug className="w-4 h-4" /> },
    MISC: { color: '#a855f7', icon: <Code className="w-4 h-4" /> },
};

const FALLBACK_CATEGORY = {
    color: '#00ff41',
    icon: <Globe className="w-4 h-4" />,
};

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
    { key: 'RECOMMENDED', label: 'Recomendado (pendientes primero)' },
    { key: 'POINTS_ASC', label: 'Puntos: menor a mayor' },
    { key: 'POINTS_DESC', label: 'Puntos: mayor a menor' },
    { key: 'DIFFICULTY', label: 'Dificultad' },
    { key: 'SOLVES_DESC', label: 'Más resueltos' },
];

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
    { key: 'ALL', label: 'Todos' },
    { key: 'PENDING', label: 'Pendientes' },
    { key: 'SOLVED', label: 'Resueltos' },
];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
    EASY: 'Fácil',
    MEDIUM: 'Media',
    HARD: 'Difícil',
    INSANE: 'Experto',
};

const DIFFICULTY_BARS: Record<Difficulty, number[]> = {
    EASY: [45, 70, 95, 55, 22, 12, 10, 10, 10, 10],
    MEDIUM: [25, 45, 85, 65, 95, 55, 24, 12, 10, 10],
    HARD: [14, 14, 22, 35, 52, 72, 92, 85, 95, 55],
    INSANE: [10, 10, 12, 14, 18, 25, 38, 60, 82, 100],
};

const BAR_COLORS = [
    '#84cc16',
    '#84cc16',
    '#a3e635',
    '#bef264',
    '#eab308',
    '#facc15',
    '#f59e0b',
    '#f97316',
    '#ef4444',
    '#dc2626',
];

const DifficultyBars: React.FC<{ difficulty: string }> = ({ difficulty }) => {
    const key = (difficulty.toUpperCase() as Difficulty) in DIFFICULTY_BARS
        ? (difficulty.toUpperCase() as Difficulty)
        : 'EASY';
    const heights = DIFFICULTY_BARS[key];
    return (
        <div
            className="inline-flex items-end gap-[3px] h-5"
            aria-label={`Nivel de dificultad ${DIFFICULTY_LABEL[key]}`}
            title={`Dificultad: ${DIFFICULTY_LABEL[key]}`}
        >
            {heights.map((h, i) => (
                <span
                    key={i}
                    aria-hidden="true"
                    className="w-[3px] rounded-full transition-all"
                    style={{
                        height: `${Math.max(16, h)}%`,
                        backgroundColor: BAR_COLORS[i],
                        opacity: h <= 14 ? 0.25 : 0.95,
                    }}
                />
            ))}
        </div>
    );
};

const isLaunchableUrl = (url: string) => /^https?:\/\//i.test(url);

const difficultyRank = (d: string) => {
    const idx = DIFFICULTY_ORDER.indexOf(d.toUpperCase() as Difficulty);
    return idx === -1 ? DIFFICULTY_ORDER.length : idx;
};

const diffStyle = (d: string) =>
    DIFFICULTY_CONFIG[d.toUpperCase() as Difficulty] ?? DIFFICULTY_CONFIG.EASY;

const catStyle = (c: string) => CATEGORY_CONFIG[c.toUpperCase()] ?? FALLBACK_CATEGORY;

const sortChallenges = (list: BackendChallenge[], sort: SortKey): BackendChallenge[] => {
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
                    difficultyRank(a.difficulty) - difficultyRank(b.difficulty) ||
                    a.points - b.points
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
};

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
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [activeSection, setActiveSection] = useState<'challenges' | 'events'>('challenges');
    const [eventsCount, setEventsCount] = useState<number>(0);

    const [selectedChallenge, setSelectedChallenge] = useState<BackendChallenge | null>(null);
    const [mentorOpen, setMentorOpen] = useState(false);
    const [mentorChallenge, setMentorChallenge] = useState<BackendChallenge | null>(null);
    const [copiedCmd, setCopiedCmd] = useState(false);
    const [linkFeedback, setLinkFeedback] = useState('');

    // Force dark theme
    useEffect(() => {
        const body = document.body;
        const html = document.documentElement;
        const root = document.getElementById('root');

        const origBodyBg = body.style.backgroundColor;
        const origBodyColor = body.style.color;
        const origHtmlBg = html.style.backgroundColor;
        const origRootBg = root?.style.backgroundColor || '';

        body.style.backgroundColor = '#050505';
        body.style.color = '#00ff41';
        html.style.backgroundColor = '#050505';
        body.style.overflow = 'auto';
        if (root) root.style.backgroundColor = '#050505';

        return () => {
            body.style.backgroundColor = origBodyBg;
            body.style.color = origBodyColor;
            html.style.backgroundColor = origHtmlBg;
            if (root) root.style.backgroundColor = origRootBg;
        };
    }, []);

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

        // Non-blocking background count for Events tab badge
        getEvents()
            .then((evs) => setEventsCount(evs.length))
            .catch(() => {
                /* keep silent if events endpoint unavailable */
            });

        setLoading(false);
    }, []);

    useEffect(() => {
        if (!isLoggedIn()) {
            navigate(NAV_ROUTES.ctf, { replace: true });
            return;
        }
        void loadLobby();
    }, [navigate, loadLobby]);

    useEffect(() => {
        if (!selectedChallenge) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelectedChallenge(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selectedChallenge]);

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

    const openChallenge = (ch: BackendChallenge) => {
        setCopiedCmd(false);
        setSelectedChallenge(ch);
    };

    const clearFilters = () => {
        setSearchQuery('');
        setCategory('');
        setDifficulty('');
        setStatus('ALL');
    };

    const handleInstallerDownload = async (
        e: React.MouseEvent<HTMLAnchorElement>,
        platform: InstallerPlatform
    ) => {
        e.preventDefault();
        const mode = await downloadCliInstaller(platform);
        if (mode === 'authenticated') {
            setLinkFeedback(
                `Instalador ${platform === 'windows' ? 'Windows (.bat)' : 'Linux (.sh)'} descargado con tu cuenta vinculada automáticamente. Al ejecutarlo quedará autenticado.`
            );
        } else {
            window.location.assign(
                platform === 'windows' ? CLI_INSTALLERS.windowsBat : CLI_INSTALLERS.linuxSh
            );
        }
    };

    const handleLinkCli = (challengeId?: string) => {
        const ok = downloadCliLinkFile(challengeId ? { challengeId } : undefined);
        setLinkFeedback(
            ok
                ? 'eclipsec-link.json descargado. Ejecuta `eclipsec auth link` para vincular tu sesión y lanzar el reto.'
                : 'Inicia sesión para generar tu archivo de vinculación CLI.'
        );
    };

    const handleCopyCliCommand = async (cmd: string) => {
        try {
            await navigator.clipboard?.writeText(cmd);
            setCopiedCmd(true);
            setTimeout(() => setCopiedCmd(false), 2000);
        } catch {
            // ignore clipboard failure
        }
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
            const matchesCategory = !category || ch.category.toLowerCase() === category.toLowerCase();
            const matchesDifficulty =
                !difficulty || ch.difficulty.toUpperCase() === difficulty.toUpperCase();
            const matchesStatus =
                status === 'ALL' || (status === 'SOLVED' ? ch.is_solved : !ch.is_solved);
            return matchesSearch && matchesCategory && matchesDifficulty && matchesStatus;
        });
        return sortChallenges(filtered, sort);
    }, [challenges, searchQuery, category, difficulty, status, sort]);

    const progress = useMemo(() => {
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
            <div className="min-h-screen bg-[#050505] text-[#00ff41] font-mono flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-[#00ff41]" />
                    <p className="text-sm tracking-widest uppercase">
                        Cargando Cyber Range EclipSec...
                    </p>
                </div>
            </div>
        );
    }

    const userAvatar = currentUser?.avatar_url || currentUser?.avatarUrl;

    return (
        <div className="min-h-screen bg-[#050505] text-[#00ff41] font-mono relative overflow-x-hidden">
            {/* Cyber Grid Background */}
            <div
                className="fixed inset-0 z-0 opacity-[0.04] pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(#00ff41 1px, transparent 1px), linear-gradient(90deg, #00ff41 1px, transparent 1px)`,
                    backgroundSize: '30px 30px',
                }}
            />
            <div
                className="fixed inset-0 z-[1] pointer-events-none opacity-[0.03]"
                style={{
                    backgroundImage: 'linear-gradient(transparent 50%, rgba(0,0,0,0.4) 50%)',
                    backgroundSize: '100% 4px',
                }}
            />

            {/* Top Command Header */}
            <header className="relative z-20 border-b border-[#00ff41]/20 bg-[#050505]/95 backdrop-blur-md">
                <div className="max-w-[1600px] mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#0a0a0a] border border-[#00ff41]/30 shadow-[0_0_15px_rgba(0,255,65,0.12)]">
                            <img
                                src="/images/EclipSecLogo.png"
                                alt="Logo EclipSec"
                                className="w-8 h-8 object-contain"
                            />
                            <span className="text-xs text-gray-500 font-bold" aria-hidden="true">
                                ×
                            </span>
                            <img
                                src="/images/ucn-colaboracion.png"
                                alt="Logo Academia de Ciberseguridad UCN"
                                className="h-8 w-auto max-w-[76px] object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-black tracking-widest uppercase text-white flex items-center gap-2">
                                ECLIPSEC CYBER RANGE{' '}
                                <span className="text-[#00ff41] text-[11px] font-normal border border-[#00ff41]/40 px-2 py-0.5 rounded">
                                    CTF ARENA
                                </span>
                            </h1>
                            <p className="text-xs text-gray-400">
                                EclipSec × Academia de Ciberseguridad UCN
                            </p>
                        </div>
                    </div>

                    {/* Return to eclipsec.cl + CTF navigation */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            to={NAV_ROUTES.home}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/40 bg-red-950/20 text-xs font-bold text-white hover:bg-red-600/30 transition-all"
                        >
                            <Home className="w-3.5 h-3.5 text-red-400" />
                            <span>Volver a eclipsec.cl</span>
                        </Link>
                        <Link
                            to={NAV_ROUTES.services}
                            className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-700 bg-black/60 text-xs text-gray-300 hover:border-white/40 hover:text-white transition-all"
                        >
                            Servicios
                        </Link>
                        <Link
                            to={NAV_ROUTES.quote}
                            className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-700 bg-black/60 text-xs text-gray-300 hover:border-white/40 hover:text-white transition-all"
                        >
                            Cotizar
                        </Link>

                        <Link
                            to={NAV_ROUTES.ctfChallenges}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#00ff41]/40 bg-[#00ff41]/5 rounded-lg text-xs text-[#00ff41] hover:bg-[#00ff41]/20 transition-all"
                        >
                            <LayoutGrid className="w-3.5 h-3.5" /> Catálogo
                        </Link>

                        <Link
                            to={NAV_ROUTES.ctfLeaderboard}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#00ff41]/40 bg-[#00ff41]/5 rounded-lg text-xs text-[#00ff41] hover:bg-[#00ff41]/20 transition-all"
                        >
                            <Trophy className="w-3.5 h-3.5" /> Ranking
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                setMentorChallenge(null);
                                setMentorOpen(true);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-sky-400/45 bg-sky-500/10 rounded-lg text-xs font-bold text-sky-300 hover:bg-sky-500/20 transition-all"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> Mentor IA
                        </button>

                        {currentUser && (
                            <>
                                <Link
                                    to={NAV_ROUTES.ctfProfile}
                                    className="flex items-center gap-2.5 px-3 py-1 rounded-xl bg-slate-900/90 border border-emerald-500/35 hover:border-emerald-400 transition-all"
                                >
                                    {userAvatar ? (
                                        <img
                                            src={userAvatar}
                                            alt={currentUser.username}
                                            className="w-7 h-7 rounded-full object-cover border border-emerald-400/60"
                                        />
                                    ) : (
                                        <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase border border-emerald-500/40">
                                            {currentUser.username?.[0] || 'U'}
                                        </div>
                                    )}
                                    <div className="text-left hidden md:block">
                                        <div className="text-xs font-bold text-white leading-tight">
                                            {currentUser.username}
                                        </div>
                                        <div className="text-[10px] text-emerald-400">
                                            {currentUser.score || 0} PTS
                                        </div>
                                    </div>
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500/40 bg-red-950/20 text-red-400 rounded-lg text-xs hover:bg-red-900/30 transition-all disabled:opacity-50"
                                    title="Cerrar Sesión"
                                >
                                    {loggingOut ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <LogOut className="w-3.5 h-3.5" />
                                    )}
                                    <span className="hidden sm:inline">Salir</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <div className="relative z-10 w-full max-w-[1600px] mx-auto px-4 py-6 space-y-6">
                {/* ── Operational Command Hero: Progress + CLI Quick-Start ── */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    {/* Player Progress Bento */}
                    <motion.section
                        aria-label="Progreso del jugador"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="xl:col-span-7 border border-[#00ff41]/30 bg-[#0a0a0a]/90 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between gap-5"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#00ff41]/80 via-emerald-400/40 to-transparent"
                        />

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Target className="w-7 h-7 text-[#00ff41] shrink-0" />
                                <div>
                                    <h2 className="text-lg font-black text-white tracking-wide">
                                        Tu progreso en la arena
                                    </h2>
                                    <p className="text-xs text-gray-400">
                                        {progress.total > 0
                                            ? `${progress.total} retos activos · ${progress.totalPoints} PTS en juego`
                                            : 'Aún no hay retos activos.'}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2.5">
                                <div className="rounded-xl bg-black/70 border border-[#00ff41]/20 px-3 py-2 text-center">
                                    <div className="text-[10px] text-gray-400 uppercase">
                                        Resueltos
                                    </div>
                                    <div className="text-base font-black text-[#00ff41]">
                                        {progress.solvedCount}/{progress.total}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-black/70 border border-[#00ff41]/20 px-3 py-2 text-center">
                                    <div className="text-[10px] text-gray-400 uppercase">
                                        Puntos
                                    </div>
                                    <div className="text-base font-black text-white">
                                        {progress.earnedPoints}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-black/70 border border-[#00ff41]/20 px-3 py-2 text-center">
                                    <div className="text-[10px] text-gray-400 uppercase">
                                        Ranking
                                    </div>
                                    <div className="text-base font-black text-white">
                                        {currentUser?.globalRank ?? '—'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div
                                role="progressbar"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progress.percent}
                                aria-label="Retos resueltos"
                                className="h-2.5 w-full rounded-full bg-black border border-[#00ff41]/25 overflow-hidden"
                            >
                                <div
                                    className="h-full bg-[#00ff41] shadow-[0_0_12px_rgba(0,255,65,0.6)] transition-all duration-500"
                                    style={{ width: `${progress.percent}%` }}
                                />
                            </div>
                            <div className="mt-1.5 text-[11px] text-gray-400 flex justify-between">
                                <span>Avance global</span>
                                <span>{progress.percent}% completado</span>
                            </div>
                        </div>

                        {progress.categories.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#00ff41]/15">
                                {progress.categories.map(([cat, { total, solved }]) => {
                                    const style = catStyle(cat);
                                    const active = category.toLowerCase() === cat.toLowerCase();
                                    return (
                                        <button
                                            key={cat}
                                            onClick={() => setCategory(active ? '' : cat)}
                                            aria-pressed={active}
                                            aria-label={`${cat}: ${solved} de ${total} resueltos`}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold uppercase tracking-wider transition-all"
                                            style={{
                                                borderColor: `${style.color}${active ? 'ff' : '50'}`,
                                                backgroundColor: `${style.color}${active ? '30' : '12'}`,
                                                color: style.color,
                                            }}
                                        >
                                            {style.icon}
                                            {cat}
                                            <span className="font-mono text-gray-300">
                                                {solved}/{total}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </motion.section>

                    {/* EclipSec CLI Quick-Start & Installers */}
                    <motion.section
                        aria-label="EclipSec CLI Quick-Start"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08 }}
                        className="xl:col-span-5 border border-[#00ff41]/30 bg-[#0a0a0a]/95 rounded-2xl p-6 flex flex-col justify-between gap-4"
                    >
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#00ff41]">
                                    <Terminal className="w-4 h-4" /> EclipSec CLI Local Runner
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded bg-[#00ff41]/10 border border-[#00ff41]/30 text-[#00ff41]">
                                    DOCKER + BRIDGE
                                </span>
                            </div>
                            <p className="text-xs text-gray-300 leading-relaxed">
                                Descarga e instala la CLI, vincula tu cuenta con un clic y valida
                                las flags directamente desde el ejercicio local hacia tu perfil.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <a
                                href={CLI_INSTALLERS.windowsBat}
                                download
                                onClick={(e) => void handleInstallerDownload(e, 'windows')}
                                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-black border border-[#00ff41]/35 text-[#00ff41] hover:bg-[#00ff41]/15 transition-colors"
                            >
                                <Download className="w-3.5 h-3.5" /> Windows (.bat)
                            </a>
                            <a
                                href={CLI_INSTALLERS.linuxSh}
                                download
                                onClick={(e) => void handleInstallerDownload(e, 'linux')}
                                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-black border border-[#00ff41]/35 text-[#00ff41] hover:bg-[#00ff41]/15 transition-colors"
                            >
                                <Download className="w-3.5 h-3.5" /> Linux (.sh)
                            </a>
                        </div>

                        <div className="space-y-2">
                            <button
                                type="button"
                                onClick={() => handleLinkCli()}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85 transition-colors"
                            >
                                <Link2 className="w-4 h-4" /> Vincular mi cuenta (eclipsec-link.json)
                            </button>
                            {linkFeedback && (
                                <p className="text-[11px] text-[#00ff41] bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg px-3 py-2">
                                    {linkFeedback}
                                </p>
                            )}
                        </div>
                    </motion.section>
                </div>

                {/* ── Section Switcher: Ejercicios Libres vs Eventos CTF (centered & prominent) ── */}
                <div className="flex justify-center pt-1 pb-2">
                    <div
                        role="tablist"
                        aria-label="Secciones de la arena"
                        className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 p-2 rounded-2xl bg-[#0a0d14]/95 border border-[#00ff41]/25 shadow-[0_12px_35px_rgba(0,0,0,0.45)]"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeSection === 'challenges'}
                            onClick={() => setActiveSection('challenges')}
                            className={`inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${
                                activeSection === 'challenges'
                                    ? 'bg-[#00ff41] text-black shadow-[0_0_24px_rgba(0,255,65,0.32)]'
                                    : 'bg-black/70 border border-[#00ff41]/25 text-gray-300 hover:border-[#00ff41]/60 hover:text-white'
                            }`}
                        >
                            <Target className="w-4 h-4 shrink-0" />
                            <span>Ejercicios Libres</span>
                            <span
                                className={`px-2 py-0.5 rounded-md text-xs font-black ${
                                    activeSection === 'challenges'
                                        ? 'bg-black/20 text-black'
                                        : 'bg-[#00ff41]/15 text-[#00ff41]'
                                }`}
                            >
                                {challenges.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeSection === 'events'}
                            onClick={() => setActiveSection('events')}
                            className={`inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${
                                activeSection === 'events'
                                    ? 'bg-[#00ff41] text-black shadow-[0_0_24px_rgba(0,255,65,0.32)]'
                                    : 'bg-black/70 border border-[#00ff41]/25 text-gray-300 hover:border-[#00ff41]/60 hover:text-white'
                            }`}
                        >
                            <Calendar className="w-4 h-4 shrink-0" />
                            <span>Eventos CTF</span>
                            <span
                                className={`px-2 py-0.5 rounded-md text-xs font-black ${
                                    activeSection === 'events'
                                        ? 'bg-black/20 text-black'
                                        : 'bg-[#00ff41]/15 text-[#00ff41]'
                                }`}
                            >
                                {eventsCount}
                            </span>
                            {currentUser?.role === 'admin' && (
                                <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                                        activeSection === 'events'
                                            ? 'bg-black text-[#00ff41]'
                                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                                    }`}
                                >
                                    Admin
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {activeSection === 'events' ? (
                    <CTFEventsSection
                        isAdmin={currentUser?.role === 'admin'}
                        allChallenges={challenges}
                        onOpenChallenge={openChallenge}
                        onEventsLoaded={(evs) => setEventsCount(evs.length)}
                    />
                ) : (
                    <div className="space-y-8">
                        {!loadError && challenges.length > 0 && (
                            <FeaturedChallengeShelves
                                challenges={challenges}
                                onOpenChallenge={openChallenge}
                            />
                        )}

                        {/* Main 3-Column Content Area */}
                        <div className="flex flex-col xl:flex-row gap-6 items-start">
                    {/* Left Sidebar */}
                    <div className="hidden xl:block sticky top-6 w-64 shrink-0">
                        <CategorySidebarFilter
                            category={category}
                            difficulty={difficulty}
                            onFilterChange={handleSidebarFilterChange}
                        />
                    </div>

                    {/* Center Feed */}
                    <div className="w-full flex-1 min-w-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden mb-6">
                            <CategorySidebarFilter
                                category={category}
                                difficulty={difficulty}
                                onFilterChange={handleSidebarFilterChange}
                            />
                            <RecentChallengesScoreboard />
                        </div>

                        {/* Controls Bar */}
                        <div className="bg-[#0a0a0a]/85 border border-[#00ff41]/25 rounded-2xl p-4 mb-6 space-y-4">
                            <div className="flex flex-col md:flex-row gap-4 justify-between md:items-center">
                                <div className="relative w-full md:w-80">
                                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        aria-label="Buscar retos"
                                        placeholder="Buscar por título, descripción o categoría..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 bg-black border border-[#00ff41]/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00ff41] transition-colors"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <label className="flex items-center gap-2 text-xs text-gray-300">
                                        <span className="uppercase tracking-wider text-gray-400 font-bold">
                                            Orden
                                        </span>
                                        <select
                                            value={sort}
                                            onChange={(e) => setSort(e.target.value as SortKey)}
                                            className="bg-black border border-[#00ff41]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                                        >
                                            {SORT_OPTIONS.map((o) => (
                                                <option key={o.key} value={o.key}>
                                                    {o.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <div
                                        role="group"
                                        aria-label="Vista de ejercicios"
                                        className="inline-flex items-center rounded-xl border border-[#00ff41]/30 bg-black p-0.5"
                                    >
                                        <button
                                            type="button"
                                            aria-label="Vista en lista"
                                            aria-pressed={viewMode === 'list'}
                                            onClick={() => setViewMode('list')}
                                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                                viewMode === 'list'
                                                    ? 'bg-[#00ff41] text-black'
                                                    : 'text-gray-400 hover:text-white'
                                            }`}
                                        >
                                            <List className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">Lista</span>
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Vista en cuadrícula"
                                            aria-pressed={viewMode === 'grid'}
                                            onClick={() => setViewMode('grid')}
                                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                                viewMode === 'grid'
                                                    ? 'bg-[#00ff41] text-black'
                                                    : 'text-gray-400 hover:text-white'
                                            }`}
                                        >
                                            <LayoutGrid className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">Cuadrícula</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#00ff41]/10">
                                <div
                                    role="group"
                                    aria-label="Estado"
                                    className="flex items-center gap-2"
                                >
                                    {STATUS_OPTIONS.map((o) => {
                                        const active = status === o.key;
                                        return (
                                            <button
                                                key={o.key}
                                                onClick={() => setStatus(o.key)}
                                                aria-pressed={active}
                                                className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                                                    active
                                                        ? 'bg-[#00ff41] text-black font-bold shadow-[0_0_10px_rgba(0,255,65,0.4)]'
                                                        : 'bg-black/60 border border-[#00ff41]/30 text-gray-300 hover:border-[#00ff41] hover:text-[#00ff41]'
                                                }`}
                                            >
                                                {o.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center gap-3 text-xs text-gray-400">
                                    <span aria-live="polite">
                                        Mostrando{' '}
                                        <strong className="text-white">
                                            {visibleChallenges.length}
                                        </strong>{' '}
                                        de {challenges.length}
                                    </span>
                                    {hasActiveFilters && (
                                        <button
                                            onClick={clearFilters}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#00ff41]/40 text-[#00ff41] hover:bg-[#00ff41]/10 transition-all"
                                        >
                                            <FilterX className="w-3.5 h-3.5" /> Limpiar filtros
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Challenge Cards Feed */}
                        {loadError ? (
                            <div
                                role="alert"
                                className="border border-red-500/40 rounded-2xl p-12 text-center bg-red-950/10"
                            >
                                <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
                                <p className="text-xl font-bold text-white">
                                    No se pudo cargar el catálogo
                                </p>
                                <p className="text-sm text-gray-400 mt-2 break-words">
                                    {loadError}
                                </p>
                                <button
                                    onClick={() => void loadLobby()}
                                    className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20 transition-all"
                                >
                                    <RefreshCw className="w-4 h-4" /> Reintentar
                                </button>
                            </div>
                        ) : challenges.length === 0 ? (
                            <div className="border border-dashed border-[#00ff41]/20 rounded-2xl p-12 text-center bg-[#0a0a0a]/50">
                                <Shield className="w-12 h-12 mx-auto mb-3 text-[#00ff41] animate-pulse" />
                                <p className="text-xl font-bold text-white">
                                    Aún no hay retos disponibles
                                </p>
                                <p className="text-sm text-gray-400 mt-2">
                                    ¡Pronto van a llegar nuevos desafíos! Mantente atento.
                                </p>
                            </div>
                        ) : visibleChallenges.length === 0 ? (
                            <div className="border border-dashed border-[#00ff41]/20 rounded-2xl p-12 text-center bg-[#0a0a0a]/50">
                                <FilterX className="w-12 h-12 mx-auto mb-3 text-[#00ff41]" />
                                <p className="text-xl font-bold text-white">
                                    Ningún reto coincide con tus filtros
                                </p>
                                <button
                                    onClick={clearFilters}
                                    className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20 transition-all"
                                >
                                    <FilterX className="w-4 h-4" /> Limpiar filtros
                                </button>
                            </div>
                        ) : viewMode === 'list' ? (
                            <div
                                aria-label="Listado de ejercicios"
                                className="rounded-2xl border border-white/[0.08] bg-[#0b0f17]/95 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                            >
                                {/* Table Header (HTB-inspired) */}
                                <div className="hidden md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,0.95fr)_minmax(0,1fr)_84px_92px_124px_118px] items-center gap-4 px-5 py-3.5 bg-white/[0.025] border-b border-white/[0.07] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    <span>Ejercicio</span>
                                    <span>Categoría</span>
                                    <span>Dificultad</span>
                                    <span>Puntos</span>
                                    <span>Resueltos</span>
                                    <span>Estado</span>
                                    <span className="text-right">Acción</span>
                                </div>

                                <div className="divide-y divide-white/[0.06]">
                                    {visibleChallenges.map((ch, idx) => {
                                        const diff = diffStyle(ch.difficulty);
                                        const cat = catStyle(ch.category);
                                        const isLocalCli = Boolean(ch.repository && ch.path);
                                        const diffKey = (ch.difficulty.toUpperCase() as Difficulty) in DIFFICULTY_LABEL
                                            ? (ch.difficulty.toUpperCase() as Difficulty)
                                            : 'EASY';

                                        return (
                                            <motion.article
                                                key={ch.id || ch.slug}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: Math.min(idx, 10) * 0.025 }}
                                                onClick={() => openChallenge(ch)}
                                                className={`group grid grid-cols-1 md:grid-cols-[minmax(0,2.2fr)_minmax(0,0.95fr)_minmax(0,1fr)_84px_92px_124px_118px] items-center gap-3.5 md:gap-4 px-5 py-4 transition-colors cursor-pointer ${
                                                    ch.is_solved
                                                        ? 'bg-emerald-500/[0.03] hover:bg-emerald-500/[0.06]'
                                                        : 'hover:bg-white/[0.03]'
                                                }`}
                                            >
                                                {/* Col 1: Emblem + Challenge Name + Subtext */}
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <div
                                                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-[#111827] border-2 shadow-inner"
                                                        style={{
                                                            borderColor: diff.color,
                                                            color: cat.color,
                                                            boxShadow: `0 0 12px ${diff.color}22`,
                                                        }}
                                                        aria-hidden="true"
                                                    >
                                                        {cat.icon}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <h3 className="text-sm font-bold text-slate-100 group-hover:text-white truncate transition-colors">
                                                                {ch.title}
                                                            </h3>
                                                            {isLocalCli && (
                                                                <span
                                                                    title="Reto local con EclipSec CLI"
                                                                    className="inline-flex items-center text-slate-400 shrink-0"
                                                                >
                                                                    <Terminal className="w-3.5 h-3.5" />
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                                                            <span style={{ color: diff.color }}>
                                                                {DIFFICULTY_LABEL[diffKey]}
                                                            </span>
                                                            <span aria-hidden="true">·</span>
                                                            <span>{isLocalCli ? 'Local CLI' : 'Web Lab'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Col 2: Category */}
                                                <div className="flex items-center md:block">
                                                    <span className="md:hidden text-[10px] uppercase tracking-wider text-slate-500 mr-2">
                                                        Categoría:
                                                    </span>
                                                    <span
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold uppercase tracking-wider"
                                                        style={{
                                                            borderColor: `${cat.color}45`,
                                                            backgroundColor: `${cat.color}14`,
                                                            color: cat.color,
                                                        }}
                                                    >
                                                        {cat.icon}
                                                        {ch.category}
                                                    </span>
                                                </div>

                                                {/* Col 3: HTB-style Difficulty Bars */}
                                                <div className="flex items-center gap-2.5">
                                                    <span className="md:hidden text-[10px] uppercase tracking-wider text-slate-500">
                                                        Dificultad:
                                                    </span>
                                                    <DifficultyBars difficulty={ch.difficulty} />
                                                </div>

                                                {/* Col 4: Points */}
                                                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100 tabular-nums">
                                                    <span className="md:hidden text-[10px] font-normal uppercase tracking-wider text-slate-500">
                                                        Puntos:
                                                    </span>
                                                    <span>+{ch.points}</span>
                                                    <span className="text-[10px] font-semibold text-slate-400">
                                                        PTS
                                                    </span>
                                                </div>

                                                {/* Col 5: Solves Count */}
                                                <div
                                                    className="flex items-center gap-1.5 text-sm font-medium text-slate-300 tabular-nums"
                                                    title="Cantidad de jugadores que resolvieron este ejercicio"
                                                >
                                                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                    <span>{ch.solves_count || 0}</span>
                                                    <span className="md:hidden text-xs text-slate-500">
                                                        resueltos
                                                    </span>
                                                </div>

                                                {/* Col 6: Status Badge */}
                                                <div>
                                                    {ch.is_solved ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/35 text-emerald-400">
                                                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                                            Resuelto
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-500/10 border border-blue-400/25 text-blue-300">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                                            Pendiente
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Col 7: Action Button */}
                                                <div className="flex md:justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openChallenge(ch);
                                                        }}
                                                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                                            ch.is_solved
                                                                ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20'
                                                                : 'bg-[#00ff41]/15 border border-[#00ff41]/50 text-[#00ff41] hover:bg-[#00ff41] hover:text-black'
                                                        }`}
                                                    >
                                                        {ch.is_solved ? 'Ver reto' : 'Lanzar reto'}
                                                        <ChevronRight className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </motion.article>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {visibleChallenges.map((ch, idx) => {
                                    const diff = diffStyle(ch.difficulty);
                                    const cat = catStyle(ch.category);
                                    const orderNumber = String(idx + 1).padStart(2, '0');
                                    const isLocalCli = Boolean(ch.repository && ch.path);

                                    return (
                                        <motion.article
                                            key={ch.id || ch.slug}
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: Math.min(idx, 8) * 0.03 }}
                                            className={`group border rounded-2xl p-5 bg-[#0a0a0a]/90 backdrop-blur relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between ${
                                                ch.is_solved
                                                    ? 'border-[#00ff41] shadow-[0_0_20px_rgba(0,255,65,0.15)]'
                                                    : 'border-[#00ff41]/20 hover:border-[#00ff41]/60 shadow-lg'
                                            }`}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="absolute top-0 left-0 h-0.5 w-16 group-hover:w-full transition-all duration-300"
                                                style={{
                                                    backgroundColor: diff.color,
                                                    opacity: ch.is_solved ? 1 : 0.75,
                                                }}
                                            />

                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-3">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-black border border-[#00ff41]/25 text-gray-400">
                                                            {orderNumber}
                                                        </span>
                                                        <div
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-bold uppercase tracking-wider"
                                                            style={{
                                                                borderColor: `${cat.color}60`,
                                                                backgroundColor: `${cat.color}15`,
                                                                color: cat.color,
                                                            }}
                                                        >
                                                            {cat.icon}
                                                            {ch.category}
                                                        </div>
                                                        {isLocalCli && (
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ff41]/10 border border-[#00ff41]/30 text-[#00ff41]">
                                                                LOCAL CLI
                                                            </span>
                                                        )}
                                                    </div>

                                                    <span
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border shrink-0"
                                                        style={{
                                                            borderColor: diff.border,
                                                            backgroundColor: diff.bg,
                                                            color: diff.color,
                                                        }}
                                                    >
                                                        {diff.icon}
                                                        {ch.difficulty}
                                                    </span>
                                                </div>

                                                <div className="mb-4">
                                                    <h3 className="text-base font-bold text-white mb-1.5 line-clamp-1 flex items-center gap-2 group-hover:text-[#00ff41] transition-colors">
                                                        {ch.is_solved && (
                                                            <CheckCircle2
                                                                className="w-4 h-4 text-[#00ff41] shrink-0"
                                                                aria-label="Resuelto"
                                                            />
                                                        )}
                                                        {ch.title}
                                                    </h3>
                                                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                                                        {ch.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-[#00ff41]/10 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">
                                                            Recompensa
                                                        </div>
                                                        <div className="text-base font-black text-white">
                                                            +{ch.points}{' '}
                                                            <span className="text-xs text-[#00ff41]">
                                                                PTS
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div
                                                        className="flex items-center gap-1 text-[11px] text-gray-400"
                                                        title="Jugadores que lo resolvieron"
                                                    >
                                                        <Users className="w-3.5 h-3.5" />
                                                        {ch.solves_count || 0}
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => openChallenge(ch)}
                                                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                                        ch.is_solved
                                                            ? 'bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20'
                                                            : 'bg-[#00ff41] text-black hover:bg-[#00ff41]/80 font-black shadow-[0_0_15px_rgba(0,255,65,0.3)]'
                                                    }`}
                                                >
                                                    {ch.is_solved ? 'Ver reto' : 'Lanzar reto'}
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </motion.article>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar */}
                    <div className="hidden xl:block sticky top-6 w-80 shrink-0">
                        <RecentChallengesScoreboard />
                    </div>
                </div>
                    </div>
                )}
            </div>

            {/* ── Challenge Quick Modal Detail ── */}
            <AnimatePresence>
                {selectedChallenge && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSelectedChallenge(null)}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-label={selectedChallenge.title}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0a0a0a] border-2 border-[#00ff41] rounded-2xl max-w-lg w-full p-6 shadow-[0_0_40px_rgba(0,255,65,0.2)] text-white relative max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <span className="text-xs font-bold text-[#00ff41] uppercase tracking-wider">
                                        {selectedChallenge.category} •{' '}
                                        {selectedChallenge.difficulty}
                                        {selectedChallenge.is_solved && ' • RESUELTO'}
                                    </span>
                                    <h3 className="text-xl font-black text-white mt-1">
                                        {selectedChallenge.title}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setSelectedChallenge(null)}
                                    aria-label="Cerrar"
                                    className="text-gray-400 hover:text-white text-xl font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="bg-black/60 border border-[#00ff41]/20 rounded-xl p-4 mb-4 text-xs text-gray-300 leading-relaxed max-h-40 overflow-y-auto">
                                {selectedChallenge.description}
                            </div>

                            <ChallengeLearningPanel
                                key={selectedChallenge.id || selectedChallenge.slug}
                                challenge={selectedChallenge}
                                onOpenMentor={(ch) => {
                                    setSelectedChallenge(null);
                                    setMentorChallenge(ch);
                                    setMentorOpen(true);
                                }}
                            />

                            <div className="flex items-center justify-between mb-5 text-xs text-gray-400">
                                <span>
                                    Puntos otorgados:{' '}
                                    <strong className="text-white">
                                        +{selectedChallenge.points} PTS
                                    </strong>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <Trophy className="w-3.5 h-3.5 text-[#00ff41]" />
                                    Resoluciones globales:{' '}
                                    <strong className="text-[#00ff41]">
                                        {selectedChallenge.solves_count || 0}
                                    </strong>
                                </span>
                            </div>

                            {/* Local CLI Launch Block */}
                            {selectedChallenge.repository && (
                                <div className="mb-5 p-4 rounded-xl bg-black/80 border border-[#00ff41]/30 space-y-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-[#00ff41] uppercase tracking-wider">
                                            Ejecución local con EclipSec CLI
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            Validación integrada en el ejercicio
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <pre className="flex-1 bg-[#050505] border border-[#00ff41]/25 rounded-lg p-2.5 text-xs text-[#00ff41] overflow-x-auto">
                                            <code>{`eclipsec challenge start ${selectedChallenge.slug}`}</code>
                                        </pre>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopyCliCommand(
                                                    `eclipsec challenge start ${selectedChallenge.slug}`
                                                )
                                            }
                                            className="px-3 py-2 rounded-lg border border-[#00ff41]/40 text-xs text-[#00ff41] hover:bg-[#00ff41]/15 shrink-0"
                                            aria-label="Copiar comando"
                                        >
                                            {copiedCmd ? (
                                                <Check className="w-3.5 h-3.5" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleLinkCli(selectedChallenge.slug)}
                                        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border border-[#00ff41]/40 bg-[#00ff41]/10 text-[#00ff41] hover:bg-[#00ff41]/20 transition-colors"
                                    >
                                        <Link2 className="w-3.5 h-3.5" /> Descargar vinculación CLI
                                        para este reto
                                    </button>
                                </div>
                            )}

                            {selectedChallenge.target_url &&
                                (isLaunchableUrl(selectedChallenge.target_url) ? (
                                    <a
                                        href={selectedChallenge.target_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mb-5 flex items-center justify-between gap-3 p-3 bg-[#00ff41]/10 border border-[#00ff41] rounded-xl text-xs hover:bg-[#00ff41]/20 transition-all"
                                    >
                                        <span className="text-gray-300 truncate">
                                            {selectedChallenge.target_url}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 text-[#00ff41] font-black shrink-0">
                                            Abrir reto <ExternalLink className="w-3.5 h-3.5" />
                                        </span>
                                    </a>
                                ) : (
                                    <p
                                        role="status"
                                        className="mb-5 p-3 text-xs text-yellow-200/90 bg-yellow-500/5 border border-yellow-500/30 rounded-xl"
                                    >
                                        El laboratorio de este reto aún no tiene una URL pública
                                        configurada.
                                    </p>
                                ))}

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setSelectedChallenge(null)}
                                    className="px-4 py-2 border border-gray-700 rounded-xl text-xs text-gray-300 hover:bg-gray-800"
                                >
                                    Cerrar
                                </button>
                                <Link
                                    to={`/ctf/challenges/${selectedChallenge.slug || selectedChallenge.id}`}
                                    className="px-4 py-2 bg-[#00ff41] text-black font-bold rounded-xl text-xs hover:bg-[#00ff41]/80 shadow-[0_0_15px_rgba(0,255,65,0.3)] inline-flex items-center gap-1"
                                >
                                    Abrir laboratorio CTF <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <MentorChatDrawer
                open={mentorOpen}
                challenge={mentorChallenge}
                onClose={() => setMentorOpen(false)}
            />
        </div>
    );
};

export default CTFLobby;
