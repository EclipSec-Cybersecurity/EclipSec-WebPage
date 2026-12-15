import { useState, useEffect, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
    Trophy,
    Award,
    Clock,
    LogOut,
    ArrowLeft,
    Loader2,
    CheckCircle2,
    Globe,
    Crown,
    UserCheck,
    Zap,
    LayoutGrid,
    TrendingUp,
    ShieldCheck,
    KeyRound,
    Upload,
    Download,
    Link2,
    ExternalLink,
    Edit3,
    Lock,
    Home,
} from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import {
    COUNTRY_LIST,
    getAcademyState,
    logoutAcademy,
    getCountryFlag,
    formatDate,
} from '../lib/ctfAcademy';
import {
    CLI_INSTALLERS,
    downloadCliInstaller,
    downloadCliLinkFile,
} from '../lib/cliLink';
import {
    isLoggedIn,
    getUserProfile,
    updateFullProfile,
    setupMfa,
    enableMfa,
    disableMfa,
    type CtfUser,
    type UserProfileResponse,
    type RecentSolve,
} from '../services/auth';

const RANK_COLORS: Record<string, { color: string; border: string; bg: string }> = {
    Omniscient: { color: '#ff00ff', border: 'rgba(255,0,255,0.4)', bg: 'rgba(255,0,255,0.1)' },
    Guru: { color: '#a855f7', border: 'rgba(168,85,247,0.4)', bg: 'rgba(168,85,247,0.1)' },
    'Elite Hacker': { color: '#ef4444', border: 'rgba(239,68,68,0.4)', bg: 'rgba(239,68,68,0.1)' },
    'Pro Hacker': { color: '#3b82f6', border: 'rgba(59,130,246,0.4)', bg: 'rgba(59,130,246,0.1)' },
    Hacker: { color: '#00ff41', border: 'rgba(0,255,65,0.4)', bg: 'rgba(0,255,65,0.1)' },
    'Script Kiddie': { color: '#eab308', border: 'rgba(234,179,8,0.4)', bg: 'rgba(234,179,8,0.1)' },
    Noob: { color: '#9ca3af', border: 'rgba(156,163,175,0.4)', bg: 'rgba(156,163,175,0.1)' },
};

const CATEGORY_COLORS: Record<string, string> = {
    WEB: '#3b82f6',
    CRYPTO: '#eab308',
    FORENSICS: '#10b981',
    PWN: '#ef4444',
    MISC: '#a855f7',
};

type ProfileTab = 'overview' | 'edit' | 'security';

function resizeAvatarToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Formato de imagen inválido.'));
            img.onload = () => {
                const size = 256;
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas no disponible.'));
                    return;
                }
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    });
}

const CTFProfile = () => {
    const { username: paramUsername } = useParams<{ username?: string }>();
    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState<CtfUser | null>(null);
    const [profileData, setProfileData] = useState<UserProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [loggingOut, setLoggingOut] = useState(false);
    const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

    // Edit profile state
    const [fullName, setFullName] = useState('');
    const [headline, setHeadline] = useState('');
    const [bio, setBio] = useState('');
    const [nationality, setNationality] = useState('CL');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [skillsText, setSkillsText] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileFeedback, setProfileFeedback] = useState<{ ok: boolean; text: string } | null>(
        null
    );

    // Security & MFA state
    const [mfaQrDataUrl, setMfaQrDataUrl] = useState('');
    const [mfaSecret, setMfaSecret] = useState('');
    const [mfaEnableCode, setMfaEnableCode] = useState('');
    const [mfaBackupCodes, setMfaBackupCodes] = useState<string[]>([]);
    const [mfaDisablePassword, setMfaDisablePassword] = useState('');
    const [mfaDisableCode, setMfaDisableCode] = useState('');
    const [mfaBusy, setMfaBusy] = useState(false);
    const [mfaFeedback, setMfaFeedback] = useState<{ ok: boolean; text: string } | null>(null);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [linkNotice, setLinkNotice] = useState('');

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

    const syncFormFromProfile = (p: UserProfileResponse) => {
        setFullName(p.full_name || p.fullName || '');
        setHeadline(p.headline || '');
        setBio(p.bio || p.description || '');
        setNationality(p.nationality || 'CL');
        setAvatarUrl(p.avatar_url || p.avatarUrl || '');
        setSkillsText((p.skills || []).join(', '));
        setGithubUrl(p.github_url || p.githubUrl || '');
        setLinkedinUrl(p.linkedin_url || p.linkedinUrl || '');
        setWebsiteUrl(p.website_url || p.websiteUrl || '');
    };

    // Fetch session & profile data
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
                    setLoading(false);
                    return;
                }

                try {
                    const profile = await getUserProfile(targetUser);
                    setProfileData(profile);
                    syncFormFromProfile(profile);
                } catch {
                    if (me && me.username.toLowerCase() === targetUser.toLowerCase()) {
                        const fallback: UserProfileResponse = {
                            username: me.username,
                            role: me.role || 'user',
                            nationality: me.nationality || 'CL',
                            score: me.score || 0,
                            rankName: me.rankName || 'Noob',
                            nextRankName: me.nextRankName,
                            nextRankPoints: me.nextRankPoints,
                            globalRank: me.globalRank ?? null,
                            solvesCount:
                                me.solvesCount ??
                                me.solves_count ??
                                me.completedChallengeIds?.length ??
                                0,
                            totalChallenges: me.totalChallenges,
                            createdAt: me.createdAt || me.created_at,
                            description: me.description,
                            full_name: me.full_name || me.fullName,
                            headline: me.headline,
                            bio: me.bio || me.description,
                            avatar_url: me.avatar_url || me.avatarUrl,
                            skills: me.skills || [],
                            github_url: me.github_url || me.githubUrl,
                            linkedin_url: me.linkedin_url || me.linkedinUrl,
                            website_url: me.website_url || me.websiteUrl,
                            mfa_enabled: me.mfa_enabled ?? me.mfaEnabled ?? false,
                            badges: me.badges || [],
                        };
                        setProfileData(fallback);
                        syncFormFromProfile(fallback);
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

    const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const dataUrl = await resizeAvatarToDataUrl(file);
            setAvatarUrl(dataUrl);
            setProfileFeedback(null);
        } catch (err: unknown) {
            setProfileFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'Error procesando imagen',
            });
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);
        setProfileFeedback(null);
        try {
            const parsedSkills = skillsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            const res = await updateFullProfile({
                full_name: fullName.trim(),
                headline: headline.trim(),
                bio: bio.trim(),
                nationality,
                avatar_url: avatarUrl.trim(),
                skills: parsedSkills,
                github_url: githubUrl.trim(),
                linkedin_url: linkedinUrl.trim(),
                website_url: websiteUrl.trim(),
            });

            if (res.data?.currentUser) {
                setCurrentUser(res.data.currentUser);
            }
            if (profileData) {
                setProfileData({
                    ...profileData,
                    full_name: fullName.trim(),
                    headline: headline.trim(),
                    bio: bio.trim(),
                    nationality,
                    avatar_url: avatarUrl.trim(),
                    skills: parsedSkills,
                    github_url: githubUrl.trim(),
                    linkedin_url: linkedinUrl.trim(),
                    website_url: websiteUrl.trim(),
                });
            }
            setProfileFeedback({ ok: true, text: 'Perfil actualizado correctamente.' });
        } catch (err: unknown) {
            setProfileFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'Error al actualizar el perfil.',
            });
        } finally {
            setSavingProfile(false);
        }
    };

    const handleStartMfaSetup = async () => {
        setMfaBusy(true);
        setMfaFeedback(null);
        try {
            const res = await setupMfa();
            setMfaSecret(res.secret);
            const qrUrl = await QRCode.toDataURL(res.otpauth_url, {
                width: 220,
                margin: 2,
                color: { dark: '#000000', light: '#ffffff' },
            });
            setMfaQrDataUrl(qrUrl);
        } catch (err: unknown) {
            setMfaFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'No se pudo iniciar configuración MFA.',
            });
        } finally {
            setMfaBusy(false);
        }
    };

    const handleEnableMfa = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mfaEnableCode.trim()) return;
        setMfaBusy(true);
        setMfaFeedback(null);
        try {
            const res = await enableMfa(mfaEnableCode.trim());
            setMfaBackupCodes(res.backup_codes || []);
            setMfaQrDataUrl('');
            setMfaSecret('');
            setMfaEnableCode('');
            if (profileData) {
                setProfileData({ ...profileData, mfa_enabled: true, mfaEnabled: true });
            }
            setMfaFeedback({
                ok: true,
                text: 'MFA activado. Guarda tus códigos de respaldo en un lugar seguro.',
            });
        } catch (err: unknown) {
            setMfaFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'Código MFA inválido.',
            });
        } finally {
            setMfaBusy(false);
        }
    };

    const handleDisableMfa = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mfaDisablePassword) return;
        setMfaBusy(true);
        setMfaFeedback(null);
        try {
            await disableMfa(mfaDisablePassword, mfaDisableCode.trim() || undefined);
            setMfaDisablePassword('');
            setMfaDisableCode('');
            setMfaBackupCodes([]);
            if (profileData) {
                setProfileData({ ...profileData, mfa_enabled: false, mfaEnabled: false });
            }
            setMfaFeedback({ ok: true, text: 'MFA desactivado correctamente.' });
        } catch (err: unknown) {
            setMfaFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'No se pudo desactivar MFA.',
            });
        } finally {
            setMfaBusy(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setMfaBusy(true);
        setMfaFeedback(null);
        try {
            await updateFullProfile({
                current_password: currentPassword,
                new_password: newPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setMfaFeedback({ ok: true, text: 'Contraseña actualizada correctamente.' });
        } catch (err: unknown) {
            setMfaFeedback({
                ok: false,
                text: err instanceof Error ? err.message : 'Error al cambiar contraseña.',
            });
        } finally {
            setMfaBusy(false);
        }
    };

    const handleDownloadLink = () => {
        const ok = downloadCliLinkFile();
        setLinkNotice(
            ok
                ? 'Archivo eclipsec-link.json descargado. Ejecuta `eclipsec auth link` en tu terminal.'
                : 'No se encontró sesión activa para vincular.'
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] text-[#00ff41] font-mono flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-[#00ff41]" />
                    <p className="text-sm tracking-widest uppercase">Cargando Perfil...</p>
                </div>
            </div>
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
                  nextRankName: currentUser.nextRankName,
                  nextRankPoints: currentUser.nextRankPoints,
                  globalRank: currentUser.globalRank ?? currentUser.global_rank ?? null,
                  solvesCount: currentUser.solvesCount ?? currentUser.solves_count ?? 0,
                  createdAt: currentUser.createdAt || currentUser.created_at,
                  description: currentUser.description,
                  full_name: currentUser.full_name || currentUser.fullName,
                  headline: currentUser.headline,
                  bio: currentUser.bio || currentUser.description,
                  avatar_url: currentUser.avatar_url || currentUser.avatarUrl,
                  skills: currentUser.skills || [],
                  github_url: currentUser.github_url || currentUser.githubUrl,
                  linkedin_url: currentUser.linkedin_url || currentUser.linkedinUrl,
                  website_url: currentUser.website_url || currentUser.websiteUrl,
                  mfa_enabled: currentUser.mfa_enabled ?? currentUser.mfaEnabled ?? false,
                  badges: currentUser.badges || [],
              }
            : null);

    if (error || !displayUser) {
        return (
            <div className="min-h-screen bg-[#050505] text-[#00ff41] font-mono flex flex-col items-center justify-center p-4">
                <div className="border border-red-500/40 bg-red-950/20 rounded-xl p-6 max-w-md w-full text-center">
                    <p className="text-red-400 font-bold mb-4">{error || 'Perfil no encontrado'}</p>
                    <Link
                        to={NAV_ROUTES.ctfLobby}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] rounded-lg hover:bg-[#00ff41]/20 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Volver al Lobby
                    </Link>
                </div>
            </div>
        );
    }

    const isOwnProfile =
        Boolean(currentUser) &&
        currentUser?.username.toLowerCase() === displayUser.username.toLowerCase();

    const rawGlobalRank = displayUser.globalRank ?? displayUser.global_rank;
    const displayRank =
        typeof rawGlobalRank === 'number' ? `#${rawGlobalRank}` : rawGlobalRank || 'Sin clasificar';

    const isAdmin = displayUser.role?.toLowerCase() === 'admin';
    const flagEmoji = getCountryFlag(displayUser.nationality);
    const rankStyle = RANK_COLORS[displayUser.rankName] || RANK_COLORS.Noob;
    const displayAvatar = displayUser.avatar_url || displayUser.avatarUrl;
    const displayFullName = displayUser.full_name || displayUser.fullName;
    const displayBio = displayUser.bio || displayUser.description;
    const isMfaActive = Boolean(displayUser.mfa_enabled ?? displayUser.mfaEnabled);
    const userSkills = displayUser.skills || [];
    const userBadges = displayUser.badges || [];
    const nextRankPts = displayUser.nextRankPoints ?? null;
    const xpProgressPct = nextRankPts
        ? Math.min(100, Math.round((displayUser.score / nextRankPts) * 100))
        : 100;

    const categorySource = displayUser.solves_by_category || displayUser.categoryBreakdown;
    const categoriesList: { category: string; count: number; points: number }[] = Array.isArray(
        categorySource
    )
        ? categorySource.map((item) => ({
              category: item.category.toUpperCase(),
              count: item.count,
              points: item.points ?? 0,
          }))
        : categorySource
          ? Object.entries(categorySource).map(([cat, val]) => ({
                category: cat.toUpperCase(),
                count: val.count,
                points: val.points,
            }))
          : [];

    const recentSolves: RecentSolve[] =
        displayUser.recentSolves || displayUser.recent_solves || [];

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

            <div className="relative z-10 max-w-6xl mx-auto px-4 py-6">
                {/* Top Navbar Bar */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-wrap items-center justify-between border-b border-[#00ff41]/20 pb-4 mb-8 gap-4"
                >
                    <div className="flex items-center gap-3">
                        <Link
                            to={NAV_ROUTES.ctfLobby}
                            className="p-2 border border-[#00ff41]/40 rounded-lg hover:bg-[#00ff41]/10 text-[#00ff41] transition-colors"
                            title="Ir al Lobby de Retos"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#0a0a0a] border border-[#00ff41]/30">
                            <img
                                src="/images/EclipSecLogo.png"
                                alt="Logo EclipSec"
                                className="w-7 h-7 object-contain"
                            />
                            <span className="text-xs text-gray-500 font-bold">×</span>
                            <img
                                src="/images/ucn-colaboracion.png"
                                alt="Logo UCN"
                                className="h-7 w-auto object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-black tracking-widest uppercase text-white">
                                OPERATOR PROFILE
                            </h1>
                            <p className="text-xs text-gray-400">EclipSec CTF Academy Platform</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            to={NAV_ROUTES.home}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-700 bg-black/60 rounded text-xs text-gray-200 hover:border-[#00ff41]/60 hover:text-[#00ff41] transition-all"
                        >
                            <Home className="w-3.5 h-3.5" /> eclipsec.cl
                        </Link>
                        <Link
                            to={NAV_ROUTES.ctfLobby}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#00ff41]/40 bg-[#00ff41]/5 rounded text-xs text-[#00ff41] hover:bg-[#00ff41]/20 transition-all"
                        >
                            <LayoutGrid className="w-3.5 h-3.5" /> Lobby de Retos
                        </Link>

                        {currentUser && (
                            <button
                                onClick={handleLogout}
                                disabled={loggingOut}
                                className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500/40 bg-red-950/20 text-red-400 rounded text-xs hover:bg-red-900/30 transition-all disabled:opacity-50"
                            >
                                {loggingOut ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <LogOut className="w-3.5 h-3.5" />
                                )}
                                Salir
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* Main Profile Header Box */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-[#00ff41]/30 bg-[#0a0a0a]/95 backdrop-blur rounded-2xl p-6 mb-6 shadow-[0_0_30px_rgba(0,255,65,0.08)] relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00ff41]/60 via-emerald-400 to-transparent" />

                    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                            <div className="relative shrink-0">
                                {displayAvatar ? (
                                    <img
                                        src={displayAvatar}
                                        alt={`Avatar de ${displayUser.username}`}
                                        className="w-24 h-24 rounded-2xl border-2 object-cover shadow-lg"
                                        style={{ borderColor: isAdmin ? '#ef4444' : '#00ff41' }}
                                    />
                                ) : (
                                    <div
                                        className="w-24 h-24 rounded-2xl border-2 flex items-center justify-center text-3xl font-black shadow-lg"
                                        style={{
                                            borderColor: isAdmin ? '#ef4444' : '#00ff41',
                                            backgroundColor: 'rgba(10,10,10,0.8)',
                                            color: isAdmin ? '#ef4444' : '#00ff41',
                                        }}
                                    >
                                        {displayUser.username.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <div className="absolute -bottom-2 -right-2 text-xl bg-black border border-white/20 px-1.5 py-0.5 rounded-md shadow-md">
                                    {flagEmoji}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                                    <h2 className="text-2xl font-black text-white tracking-wider">
                                        {displayFullName || displayUser.username}
                                    </h2>
                                    <span className="text-xs text-gray-400">
                                        @{displayUser.username}
                                    </span>

                                    {isAdmin ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600/20 border border-red-500 text-red-400">
                                            <Crown className="w-3 h-3 text-amber-400" /> ADMIN
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#00ff41]/10 border border-[#00ff41]/50 text-[#00ff41]">
                                            <UserCheck className="w-3 h-3" /> PARTICIPANTE
                                        </span>
                                    )}

                                    {isMfaActive && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                                            <ShieldCheck className="w-3 h-3" /> MFA ACTIVO
                                        </span>
                                    )}
                                </div>

                                {displayUser.headline && (
                                    <p className="text-sm text-emerald-300 font-semibold">
                                        {displayUser.headline}
                                    </p>
                                )}

                                {displayBio && (
                                    <p className="text-xs text-gray-300 max-w-xl leading-relaxed">
                                        {displayBio}
                                    </p>
                                )}

                                <p className="text-xs text-gray-400 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                    <span>
                                        País:{' '}
                                        <strong className="text-gray-200">
                                            {displayUser.nationality}
                                        </strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                        Miembro desde:{' '}
                                        <strong className="text-gray-200">
                                            {displayUser.createdAt
                                                ? formatDate(displayUser.createdAt)
                                                : 'Reciente'}
                                        </strong>
                                    </span>
                                </p>

                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                                    <div
                                        className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold tracking-wider"
                                        style={{
                                            color: rankStyle.color,
                                            borderColor: rankStyle.border,
                                            backgroundColor: rankStyle.bg,
                                        }}
                                    >
                                        <Award className="w-4 h-4" /> RANGO:{' '}
                                        {displayUser.rankName.toUpperCase()}
                                    </div>

                                    {displayUser.github_url && (
                                        <a
                                            href={displayUser.github_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-700 text-xs text-gray-300 hover:border-[#00ff41] hover:text-[#00ff41]"
                                        >
                                            GitHub <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                    {displayUser.linkedin_url && (
                                        <a
                                            href={displayUser.linkedin_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-700 text-xs text-gray-300 hover:border-[#00ff41] hover:text-[#00ff41]"
                                        >
                                            LinkedIn <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                    {displayUser.website_url && (
                                        <a
                                            href={displayUser.website_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-700 text-xs text-gray-300 hover:border-[#00ff41] hover:text-[#00ff41]"
                                        >
                                            Web <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="w-full lg:w-64 shrink-0 bg-black/60 border border-[#00ff41]/20 rounded-xl p-4 space-y-2.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400 uppercase tracking-widest">
                                    Ranking Global
                                </span>
                                <span className="text-lg font-black text-emerald-400">
                                    {displayRank}
                                </span>
                            </div>
                            <div className="space-y-1">
                                <div className="flex justify-between text-[11px] text-gray-400">
                                    <span>Progreso de rango</span>
                                    <span>
                                        {displayUser.score}
                                        {nextRankPts ? ` / ${nextRankPts} PTS` : ' PTS'}
                                    </span>
                                </div>
                                <div className="h-2 rounded-full bg-gray-900 border border-gray-800 overflow-hidden">
                                    <div
                                        className="h-full bg-[#00ff41] transition-all duration-500"
                                        style={{ width: `${xpProgressPct}%` }}
                                    />
                                </div>
                                {displayUser.nextRankName && (
                                    <p className="text-[10px] text-gray-500">
                                        Siguiente rango: {displayUser.nextRankName}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Own Profile Tabs */}
                {isOwnProfile && (
                    <div className="flex flex-wrap gap-2 mb-6" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'overview'}
                            onClick={() => setActiveTab('overview')}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                                activeTab === 'overview'
                                    ? 'bg-[#00ff41] text-black border-[#00ff41]'
                                    : 'bg-[#0a0a0a] border-[#00ff41]/25 text-gray-300 hover:border-[#00ff41]'
                            }`}
                        >
                            <Trophy className="w-3.5 h-3.5" /> Resumen
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'edit'}
                            onClick={() => setActiveTab('edit')}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                                activeTab === 'edit'
                                    ? 'bg-[#00ff41] text-black border-[#00ff41]'
                                    : 'bg-[#0a0a0a] border-[#00ff41]/25 text-gray-300 hover:border-[#00ff41]'
                            }`}
                        >
                            <Edit3 className="w-3.5 h-3.5" /> Editar Perfil & Foto
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'security'}
                            onClick={() => setActiveTab('security')}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                                activeTab === 'security'
                                    ? 'bg-[#00ff41] text-black border-[#00ff41]'
                                    : 'bg-[#0a0a0a] border-[#00ff41]/25 text-gray-300 hover:border-[#00ff41]'
                            }`}
                        >
                            <Lock className="w-3.5 h-3.5" /> Seguridad MFA & CLI
                        </button>
                    </div>
                )}

                {activeTab === 'overview' && (
                    <>
                        {/* Highlight Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 p-5 rounded-xl flex items-center gap-4">
                                <div className="p-3 bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg text-[#00ff41]">
                                    <Trophy className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400 uppercase tracking-widest">
                                        Puntaje Total
                                    </div>
                                    <div className="text-2xl font-black text-white">
                                        {displayUser.score}{' '}
                                        <span className="text-xs font-normal text-[#00ff41]">
                                            PTS
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="border bg-[#0a0a0a]/80 p-5 rounded-xl flex items-center gap-4"
                                style={{ borderColor: rankStyle.border }}
                            >
                                <div
                                    className="p-3 rounded-lg border"
                                    style={{
                                        backgroundColor: rankStyle.bg,
                                        borderColor: rankStyle.border,
                                        color: rankStyle.color,
                                    }}
                                >
                                    <Zap className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400 uppercase tracking-widest">
                                        Rango Hacker
                                    </div>
                                    <div
                                        className="text-lg font-black"
                                        style={{ color: rankStyle.color }}
                                    >
                                        {displayUser.rankName}
                                    </div>
                                </div>
                            </div>

                            <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 p-5 rounded-xl flex items-center gap-4">
                                <div className="p-3 bg-cyan-950/40 border border-cyan-500/40 rounded-lg text-cyan-400">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs">Puesto Global</div>
                                    <div className="text-emerald-400 font-bold text-lg">
                                        {displayRank}
                                    </div>
                                </div>
                            </div>

                            <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 p-5 rounded-xl flex items-center gap-4">
                                <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-400">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400 uppercase tracking-widest">
                                        Retos Resueltos
                                    </div>
                                    <div className="text-2xl font-black text-white">
                                        {displayUser.solvesCount}{' '}
                                        <span className="text-xs font-normal text-gray-400">
                                            SOLVES
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Skills & Badges */}
                        {(userSkills.length > 0 || userBadges.length > 0) && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                                <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 rounded-2xl p-6 space-y-3">
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                                        Especialidades y Skills
                                    </h3>
                                    {userSkills.length === 0 ? (
                                        <p className="text-xs text-gray-500">
                                            Sin skills registradas aún.
                                        </p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {userSkills.map((sk) => (
                                                <span
                                                    key={sk}
                                                    className="px-2.5 py-1 rounded-lg text-xs border border-[#00ff41]/30 bg-[#00ff41]/10 text-[#00ff41]"
                                                >
                                                    {sk}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 rounded-2xl p-6 space-y-3">
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                                        Insignias Obtenidas
                                    </h3>
                                    {userBadges.length === 0 ? (
                                        <p className="text-xs text-gray-500">
                                            Resuelve retos o activa MFA para desbloquear insignias.
                                        </p>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {userBadges.map((b) => (
                                                <div
                                                    key={b.id}
                                                    className="p-2.5 rounded-xl bg-black/60 border border-[#00ff41]/25"
                                                >
                                                    <p className="text-xs font-bold text-[#00ff41]">
                                                        {b.name}
                                                    </p>
                                                    <p className="text-[11px] text-gray-400">
                                                        {b.description}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Category Breakdown & Recent Solves */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/80 rounded-2xl p-6 flex flex-col justify-between">
                                <div>
                                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Globe className="w-5 h-5 text-[#00ff41]" /> Desglose por
                                        Categoría
                                    </h3>

                                    {categoriesList.length === 0 ? (
                                        <div className="space-y-4">
                                            {['WEB', 'CRYPTO', 'FORENSICS', 'PWN', 'MISC'].map(
                                                (cat) => {
                                                    const catColor =
                                                        CATEGORY_COLORS[cat] || '#00ff41';
                                                    return (
                                                        <div key={cat} className="space-y-1">
                                                            <div className="flex justify-between text-xs font-semibold">
                                                                <span style={{ color: catColor }}>
                                                                    {cat}
                                                                </span>
                                                                <span className="text-gray-400">
                                                                    0 pts
                                                                </span>
                                                            </div>
                                                            <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800">
                                                                <div
                                                                    className="h-full rounded-full w-0"
                                                                    style={{
                                                                        backgroundColor: catColor,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {categoriesList.map((item) => {
                                                const catColor =
                                                    CATEGORY_COLORS[item.category.toUpperCase()] ||
                                                    '#00ff41';
                                                return (
                                                    <div key={item.category} className="space-y-1">
                                                        <div className="flex justify-between text-xs font-semibold">
                                                            <span style={{ color: catColor }}>
                                                                {item.category.toUpperCase()}
                                                            </span>
                                                            <span className="text-gray-300">
                                                                {item.count} solves (
                                                                {item.points} pts)
                                                            </span>
                                                        </div>
                                                        <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800">
                                                            <div
                                                                className="h-full rounded-full transition-all duration-500"
                                                                style={{
                                                                    backgroundColor: catColor,
                                                                    width: `${Math.min(100, item.count * 25)}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-[#00ff41]/20 text-xs text-gray-400">
                                    Completa retos en las 5 categorías usando la EclipSec CLI.
                                </div>
                            </div>

                            <div className="lg:col-span-2 border border-[#00ff41]/30 bg-[#0a0a0a]/80 rounded-2xl p-6">
                                <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-[#00ff41]" /> Últimas
                                    Resoluciones (Solves)
                                </h3>

                                {recentSolves.length === 0 ? (
                                    <div className="border border-dashed border-[#00ff41]/20 rounded-xl p-8 text-center text-gray-500">
                                        <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                                        <p className="text-sm font-semibold">
                                            Sin resoluciones registradas aún.
                                        </p>
                                        <p className="text-xs text-gray-600 mt-1">
                                            Accede al Lobby para iniciar tu primer reto local.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                                        {recentSolves.map((solve, idx) => {
                                            const catColor =
                                                CATEGORY_COLORS[solve.category?.toUpperCase()] ||
                                                '#00ff41';
                                            const pts =
                                                solve.points_awarded ?? solve.points ?? 0;
                                            return (
                                                <div
                                                    key={solve.challenge_id || idx}
                                                    className="border border-[#00ff41]/20 bg-black/50 p-3.5 rounded-xl flex items-center justify-between hover:border-[#00ff41]/50 transition-colors"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className="p-2 rounded-lg border bg-black/60"
                                                            style={{
                                                                borderColor: catColor,
                                                                color: catColor,
                                                            }}
                                                        >
                                                            <CheckCircle2 className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-white">
                                                                {solve.challenge_title}
                                                            </div>
                                                            <div className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                                                                <span
                                                                    className="font-semibold uppercase px-1.5 py-0.5 rounded text-[10px] bg-black border"
                                                                    style={{
                                                                        borderColor: catColor,
                                                                        color: catColor,
                                                                    }}
                                                                >
                                                                    {solve.category}
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    {solve.solved_at
                                                                        ? formatDate(
                                                                              solve.solved_at
                                                                          )
                                                                        : 'Reciente'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="text-right">
                                                        <span className="text-sm font-black text-[#00ff41] bg-[#00ff41]/10 px-2.5 py-1 rounded-md border border-[#00ff41]/30">
                                                            +{pts} PTS
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {isOwnProfile && activeTab === 'edit' && (
                    <form
                        onSubmit={handleSaveProfile}
                        className="border border-[#00ff41]/30 bg-[#0a0a0a]/90 rounded-2xl p-6 space-y-5"
                    >
                        <h3 className="text-lg font-bold text-white">
                            Personalizar Perfil de Participante
                        </h3>

                        {profileFeedback && (
                            <div
                                className={`p-3 rounded-xl text-xs border ${
                                    profileFeedback.ok
                                        ? 'bg-[#00ff41]/10 border-[#00ff41]/40 text-[#00ff41]'
                                        : 'bg-red-500/10 border-red-500/40 text-red-400'
                                }`}
                            >
                                {profileFeedback.text}
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4 border-b border-[#00ff41]/15">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt="Vista previa avatar"
                                    className="w-20 h-20 rounded-xl object-cover border border-[#00ff41]/50"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-xl bg-black border border-[#00ff41]/30 flex items-center justify-center text-xl font-black">
                                    {displayUser.username.substring(0, 2).toUpperCase()}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00ff41]/10 border border-[#00ff41] text-xs font-bold text-[#00ff41] cursor-pointer hover:bg-[#00ff41]/20">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>Subir foto de perfil</span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleAvatarUpload}
                                        className="hidden"
                                    />
                                </label>
                                <p className="text-[11px] text-gray-400">
                                    Se optimiza automáticamente a 256×256 px en tu navegador.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Nombre completo
                                </label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Ej. Camila Rojas"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Titular profesional
                                </label>
                                <input
                                    type="text"
                                    value={headline}
                                    onChange={(e) => setHeadline(e.target.value)}
                                    placeholder="Ej. Analista Junior AppSec / UCN"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">País</label>
                                <select
                                    value={nationality}
                                    onChange={(e) => setNationality(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                >
                                    {COUNTRY_LIST.map((c) => (
                                        <option key={c.code} value={c.code}>
                                            {c.flag} {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Skills (separadas por coma)
                                </label>
                                <input
                                    type="text"
                                    value={skillsText}
                                    onChange={(e) => setSkillsText(e.target.value)}
                                    placeholder="Web Pentesting, Python, Linux, Forensics"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Biografía</label>
                            <textarea
                                rows={3}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Cuéntanos sobre tu interés en ciberseguridad o retos favoritos..."
                                className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    GitHub URL
                                </label>
                                <input
                                    type="url"
                                    value={githubUrl}
                                    onChange={(e) => setGithubUrl(e.target.value)}
                                    placeholder="https://github.com/usuario"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    LinkedIn URL
                                </label>
                                <input
                                    type="url"
                                    value={linkedinUrl}
                                    onChange={(e) => setLinkedinUrl(e.target.value)}
                                    placeholder="https://linkedin.com/in/usuario"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Sitio Web
                                </label>
                                <input
                                    type="url"
                                    value={websiteUrl}
                                    onChange={(e) => setWebsiteUrl(e.target.value)}
                                    placeholder="https://tusitio.cl"
                                    className="w-full px-3.5 py-2.5 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="px-6 py-2.5 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/80 transition-colors disabled:opacity-50"
                            >
                                {savingProfile ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                )}

                {isOwnProfile && activeTab === 'security' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* MFA & Session */}
                        <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/90 rounded-2xl p-6 space-y-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <KeyRound className="w-5 h-5 text-[#00ff41]" />
                                    <h3 className="text-base font-bold text-white">
                                        Autenticación Multifactor (MFA)
                                    </h3>
                                </div>
                                <span
                                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                        isMfaActive
                                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                                            : 'bg-gray-800 border-gray-700 text-gray-400'
                                    }`}
                                >
                                    {isMfaActive ? 'ACTIVO' : 'INACTIVO'}
                                </span>
                            </div>

                            <p className="text-xs text-gray-400 leading-relaxed">
                                Las sesiones utilizan JWT firmados con expiración automática de{' '}
                                <strong className="text-white">4 horas</strong>. Protege tu cuenta
                                vinculando una aplicación TOTP (Google Authenticator, Authy, 1Password).
                            </p>

                            {mfaFeedback && (
                                <div
                                    className={`p-3 rounded-xl text-xs border ${
                                        mfaFeedback.ok
                                            ? 'bg-[#00ff41]/10 border-[#00ff41]/40 text-[#00ff41]'
                                            : 'bg-red-500/10 border-red-500/40 text-red-400'
                                    }`}
                                >
                                    {mfaFeedback.text}
                                </div>
                            )}

                            {!isMfaActive ? (
                                !mfaQrDataUrl ? (
                                    <button
                                        type="button"
                                        disabled={mfaBusy}
                                        onClick={handleStartMfaSetup}
                                        className="px-5 py-2.5 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/80 transition-colors"
                                    >
                                        Configurar MFA (QR)
                                    </button>
                                ) : (
                                    <form onSubmit={handleEnableMfa} className="space-y-4">
                                        <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/70 border border-[#00ff41]/25 rounded-xl p-4">
                                            <img
                                                src={mfaQrDataUrl}
                                                alt="Código QR para configurar MFA"
                                                className="w-40 h-40 rounded-lg bg-white p-1"
                                            />
                                            <div className="space-y-2 text-xs">
                                                <p className="text-gray-300">
                                                    Escanea el QR con tu app autenticadora o
                                                    ingresa la clave manual:
                                                </p>
                                                <code className="block p-2 rounded bg-[#0a0a0a] border border-gray-800 text-[#00ff41] break-all">
                                                    {mfaSecret}
                                                </code>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={mfaEnableCode}
                                                onChange={(e) => setMfaEnableCode(e.target.value)}
                                                placeholder="Código de 6 dígitos"
                                                className="flex-1 px-3.5 py-2 bg-black border border-[#00ff41]/30 rounded-lg text-sm text-white"
                                            />
                                            <button
                                                type="submit"
                                                disabled={mfaBusy}
                                                className="px-4 py-2 rounded-lg text-xs font-black bg-[#00ff41] text-black"
                                            >
                                                Activar
                                            </button>
                                        </div>
                                    </form>
                                )
                            ) : (
                                <form onSubmit={handleDisableMfa} className="space-y-3">
                                    <p className="text-xs text-gray-400">
                                        Para desactivar MFA, confirma tu contraseña actual:
                                    </p>
                                    <input
                                        type="password"
                                        value={mfaDisablePassword}
                                        onChange={(e) => setMfaDisablePassword(e.target.value)}
                                        placeholder="Contraseña actual"
                                        className="w-full px-3.5 py-2 bg-black border border-red-500/30 rounded-lg text-sm text-white"
                                    />
                                    <input
                                        type="text"
                                        value={mfaDisableCode}
                                        onChange={(e) => setMfaDisableCode(e.target.value)}
                                        placeholder="Código TOTP actual (opcional)"
                                        className="w-full px-3.5 py-2 bg-black border border-red-500/30 rounded-lg text-sm text-white"
                                    />
                                    <button
                                        type="submit"
                                        disabled={mfaBusy}
                                        className="px-4 py-2 rounded-lg text-xs font-bold border border-red-500/50 text-red-400 hover:bg-red-950/30"
                                    >
                                        Desactivar MFA
                                    </button>
                                </form>
                            )}

                            {mfaBackupCodes.length > 0 && (
                                <div className="p-4 rounded-xl bg-black border border-yellow-500/40 space-y-2">
                                    <p className="text-xs font-bold text-yellow-400">
                                        Códigos de respaldo (guárdalos ahora, no volverán a mostrarse):
                                    </p>
                                    <div className="grid grid-cols-2 gap-1.5 font-mono text-xs text-white">
                                        {mfaBackupCodes.map((c) => (
                                            <span key={c} className="bg-[#0a0a0a] px-2 py-1 rounded">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <form
                                onSubmit={handleChangePassword}
                                className="pt-4 border-t border-[#00ff41]/15 space-y-3"
                            >
                                <p className="text-xs font-bold text-white uppercase tracking-wider">
                                    Cambiar contraseña
                                </p>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Contraseña actual"
                                    className="w-full px-3.5 py-2 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white"
                                />
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Nueva contraseña (mín. 6 caracteres)"
                                    className="w-full px-3.5 py-2 bg-black border border-[#00ff41]/25 rounded-lg text-sm text-white"
                                />
                                <button
                                    type="submit"
                                    disabled={mfaBusy}
                                    className="px-4 py-2 rounded-lg text-xs font-bold border border-[#00ff41]/40 text-[#00ff41] hover:bg-[#00ff41]/15"
                                >
                                    Actualizar contraseña
                                </button>
                            </form>
                        </div>

                        {/* CLI Linking & Installers */}
                        <div className="border border-[#00ff41]/30 bg-[#0a0a0a]/90 rounded-2xl p-6 space-y-4">
                            <h3 className="text-base font-bold text-white">
                                Vinculación directa con EclipSec CLI
                            </h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                                Instala la CLI oficial en Windows o Linux y descarga tu archivo de
                                vinculación rápida para conectar automáticamente tu sesión actual
                                con tus retos locales.
                            </p>

                            <div className="flex flex-wrap gap-2.5">
                                <a
                                    href={CLI_INSTALLERS.windowsBat}
                                    download
                                    onClick={(e) => {
                                        e.preventDefault();
                                        void downloadCliInstaller('windows').then((mode) => {
                                            if (mode === 'generic') {
                                                window.location.assign(CLI_INSTALLERS.windowsBat);
                                            }
                                        });
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-black border border-[#00ff41]/40 text-[#00ff41] hover:bg-[#00ff41]/15"
                                >
                                    <Download className="w-4 h-4" /> Instalador Windows (.bat)
                                </a>
                                <a
                                    href={CLI_INSTALLERS.linuxSh}
                                    download
                                    onClick={(e) => {
                                        e.preventDefault();
                                        void downloadCliInstaller('linux').then((mode) => {
                                            if (mode === 'generic') {
                                                window.location.assign(CLI_INSTALLERS.linuxSh);
                                            }
                                        });
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-black border border-[#00ff41]/40 text-[#00ff41] hover:bg-[#00ff41]/15"
                                >
                                    <Download className="w-4 h-4" /> Instalador Linux (.sh)
                                </a>
                            </div>

                            <button
                                type="button"
                                onClick={handleDownloadLink}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/80 transition-colors"
                            >
                                <Link2 className="w-4 h-4" /> Descargar eclipsec-link.json
                            </button>

                            {linkNotice && (
                                <p className="text-xs text-[#00ff41] bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg p-3">
                                    {linkNotice}
                                </p>
                            )}

                            <div className="bg-black border border-gray-800 rounded-xl p-4 text-xs text-gray-300 space-y-1.5">
                                <p className="font-bold text-white">Flujo en terminal:</p>
                                <code className="block text-[#00ff41]">
                                    eclipsec auth link
                                </code>
                                <code className="block text-[#00ff41]">
                                    eclipsec challenge start web-sqli-001
                                </code>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CTFProfile;
