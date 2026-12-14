import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Terminal,
    User,
    Lock,
    AlertCircle,
    Loader2,
    UserPlus,
    ShieldCheck,
    KeyRound,
} from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { loginAcademyUser, registerAcademyUser, verifyAcademyMfa } from '../lib/ctfAcademy';
import { isLoggedIn } from '../services/auth';

type FormMode = 'login' | 'register';

const CTF = () => {
    const [mode, setMode] = useState<FormMode>('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [mfaToken, setMfaToken] = useState<string | null>(null);
    const [mfaCode, setMfaCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const navigate = useNavigate();

    // Redirect if already logged in
    useEffect(() => {
        if (isLoggedIn()) {
            navigate(NAV_ROUTES.ctfLobby, { replace: true });
        }
    }, [navigate]);

    // Force dark theme for CTF pages
    useEffect(() => {
        const body = document.body;
        const html = document.documentElement;
        const root = document.getElementById('root');

        const origBodyBg = body.style.backgroundColor;
        const origBodyColor = body.style.color;
        const origHtmlBg = html.style.backgroundColor;
        const origRootBg = root?.style.backgroundColor || '';
        const origOverflow = body.style.overflow;

        body.style.backgroundColor = '#050505';
        body.style.color = '#00ff41';
        html.style.backgroundColor = '#050505';
        body.style.overflow = 'auto';
        if (root) root.style.backgroundColor = '#050505';

        return () => {
            body.style.backgroundColor = origBodyBg;
            body.style.color = origBodyColor;
            html.style.backgroundColor = origHtmlBg;
            body.style.overflow = origOverflow;
            if (root) root.style.backgroundColor = origRootBg;
        };
    }, []);

    const clearForm = () => {
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setMfaToken(null);
        setMfaCode('');
        setError('');
        setSuccessMsg('');
    };

    const switchMode = (next: FormMode) => {
        clearForm();
        setMode(next);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        if (mfaToken) {
            if (!mfaCode.trim()) {
                setError('Ingresa el código TOTP de 6 dígitos o un código de respaldo.');
                return;
            }
            setLoading(true);
            try {
                const res = await verifyAcademyMfa(mfaToken, mfaCode.trim());
                if (!res.ok) {
                    setError(res.message);
                    return;
                }
                setSuccessMsg(res.message);
                setTimeout(() => navigate(NAV_ROUTES.ctfLobby), 450);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'Error verificando MFA');
            } finally {
                setLoading(false);
            }
            return;
        }

        if (!username.trim() || !password.trim()) {
            setError('Usuario y contraseña son requeridos.');
            return;
        }

        if (mode === 'register') {
            if (username.length < 3 || username.length > 24) {
                setError('El usuario debe tener entre 3 y 24 caracteres.');
                return;
            }
            if (password.length < 6) {
                setError('La contraseña debe tener al menos 6 caracteres.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Las contraseñas no coinciden.');
                return;
            }
        }

        setLoading(true);

        try {
            const action = mode === 'login' ? loginAcademyUser : registerAcademyUser;
            const result = await action({ username: username.trim(), password });

            if (!result.ok) {
                setError(result.message);
                return;
            }

            if (result.mfaRequired && result.mfaToken) {
                setMfaToken(result.mfaToken);
                setSuccessMsg('Credenciales válidas. Completa el segundo factor (MFA).');
                return;
            }

            setSuccessMsg(result.message);
            setTimeout(() => navigate(NAV_ROUTES.ctfLobby), 500);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Error desconocido';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-[#00ff41] font-mono relative flex flex-col overflow-x-hidden">
            {/* Cyber Grid Background */}
            <div
                className="fixed inset-0 z-0 opacity-[0.06] pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(#00ff41 1px, transparent 1px), linear-gradient(90deg, #00ff41 1px, transparent 1px)`,
                    backgroundSize: '30px 30px',
                }}
            />
            {/* Scanline Effect */}
            <div
                className="fixed inset-0 z-[1] pointer-events-none opacity-[0.04]"
                style={{
                    backgroundImage: 'linear-gradient(transparent 50%, rgba(0,0,0,0.4) 50%)',
                    backgroundSize: '100% 4px',
                }}
            />
            {/* Subtle radial accent */}
            <div
                aria-hidden="true"
                className="fixed -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-[#00ff41]/[0.06] blur-3xl pointer-events-none z-0"
            />

            {/* Top Navigation Bar */}
            <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-4">
                <Link
                    to={NAV_ROUTES.home}
                    className="inline-flex items-center gap-2 text-[#00ff41]/80 hover:text-[#00ff41] transition-colors text-xs border border-[#00ff41]/30 bg-black/80 px-3.5 py-2 rounded-xl"
                >
                    <ArrowLeft className="w-3.5 h-3.5" /> Volver a eclipsec.cl
                </Link>
            </header>

            {/* Main 2-Column Landing Layout */}
            <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-14 flex items-center">
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    {/* Left Column: Brand Hero & Academia UCN Origin */}
                    <motion.section
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.45 }}
                        className="lg:col-span-7 space-y-7 text-center lg:text-left"
                    >
                        {/* Extra-large collaborative badge */}
                        <div className="inline-flex items-center gap-6 sm:gap-8 px-8 sm:px-10 py-5 sm:py-6 rounded-3xl bg-[#0a0a0a]/95 border border-[#00ff41]/35 shadow-[0_0_40px_rgba(0,255,65,0.18)]">
                            <img
                                src="/images/EclipSecLogo.png"
                                alt="Logo EclipSec"
                                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                            />
                            <span className="text-gray-500 text-2xl sm:text-3xl font-bold select-none">
                                ×
                            </span>
                            <img
                                src="/images/ucn-colaboracion.png"
                                alt="Logo Academia de Ciberseguridad UCN"
                                className="h-16 sm:h-20 w-auto object-contain"
                            />
                        </div>

                        <div className="space-y-4">
                            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-[1.08]">
                                UCN <span className="text-[#00ff41]">CTF</span> ACADEMY
                            </h1>
                            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                                Esta CTF Academy nace en base a la creación de la{' '}
                                <strong className="text-white">
                                    Academia de Ciberseguridad UCN
                                </strong>
                                , impulsada junto a EclipSec para brindar un entorno práctico donde
                                estudiantes y entusiastas entrenan en seguridad ofensiva, análisis
                                forense, criptografía y explotación mediante retos reales.
                            </p>
                        </div>

                        {/* Landing-style feature pillars */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 max-w-xl mx-auto lg:mx-0">
                            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left">
                                <div className="text-xs font-bold text-[#00ff41] uppercase tracking-wider">
                                    5 Categorías
                                </div>
                                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                                    Web, Crypto, Forensics, Pwn y Misc con dificultad progresiva.
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left">
                                <div className="text-xs font-bold text-[#00ff41] uppercase tracking-wider">
                                    Entorno Local CLI
                                </div>
                                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                                    Descarga retos en Docker y valida flags directo desde tu equipo.
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left">
                                <div className="text-xs font-bold text-[#00ff41] uppercase tracking-wider">
                                    Perfil y Ranking
                                </div>
                                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                                    Registra tus avances, medallas y posición en el scoreboard UCN.
                                </p>
                            </div>
                        </div>
                    </motion.section>

                    {/* Right Column: Auth Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto"
                    >
                        {/* Card */}
                        <div className="border border-[#00ff41]/30 bg-black/85 backdrop-blur rounded-2xl overflow-hidden shadow-[0_0_45px_rgba(0,255,65,0.1)]">
                    {/* Tab bar */}
                    {!mfaToken && (
                        <div className="flex border-b border-[#00ff41]/20">
                            {(['login', 'register'] as FormMode[]).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => switchMode(tab)}
                                    className={`flex-1 py-3 text-xs font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-2 ${
                                        mode === tab
                                            ? 'bg-[#00ff41]/10 text-[#00ff41] border-b-2 border-[#00ff41]'
                                            : 'text-[#00ff41]/40 hover:text-[#00ff41]/70'
                                    }`}
                                >
                                    {tab === 'login' ? (
                                        <>
                                            <Terminal className="w-3 h-3" /> Iniciar Sesión
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="w-3 h-3" /> Registrarse
                                        </>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Form */}
                    <div className="p-6">
                        <AnimatePresence mode="wait">
                            <motion.form
                                key={mfaToken ? 'mfa' : mode}
                                initial={{ opacity: 0, x: mode === 'login' ? -10 : 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onSubmit={handleSubmit}
                                className="space-y-4"
                            >
                                {mfaToken ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-white text-sm font-bold">
                                            <ShieldCheck className="w-5 h-5 text-[#00ff41]" />
                                            <span>Verificación Multifactor (MFA)</span>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed">
                                            Ingresa el código de 6 dígitos de tu app autenticadora
                                            o uno de tus códigos de respaldo.
                                        </p>
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="ctf-mfa-code"
                                                className="text-[10px] text-[#00ff41]/60 uppercase tracking-widest"
                                            >
                                                Código MFA
                                            </label>
                                            <div className="relative">
                                                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ff41]/40" />
                                                <input
                                                    id="ctf-mfa-code"
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="one-time-code"
                                                    value={mfaCode}
                                                    onChange={(e) => setMfaCode(e.target.value)}
                                                    disabled={loading}
                                                    placeholder="123456"
                                                    className="w-full bg-black/60 border border-[#00ff41]/30 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white tracking-widest placeholder:text-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMfaToken(null);
                                                setMfaCode('');
                                                setError('');
                                                setSuccessMsg('');
                                            }}
                                            className="text-xs text-gray-400 hover:text-white underline"
                                        >
                                            ← Volver al inicio de sesión
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {/* Username */}
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="ctf-username"
                                                className="text-[10px] text-[#00ff41]/60 uppercase tracking-widest"
                                            >
                                                Usuario
                                            </label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ff41]/40" />
                                                <input
                                                    id="ctf-username"
                                                    type="text"
                                                    autoComplete="username"
                                                    value={username}
                                                    onChange={(e) => setUsername(e.target.value)}
                                                    disabled={loading}
                                                    placeholder="operator_handle"
                                                    className="w-full bg-black/60 border border-[#00ff41]/20 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]/60 transition-all disabled:opacity-50"
                                                />
                                            </div>
                                        </div>

                                        {/* Password */}
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="ctf-password"
                                                className="text-[10px] text-[#00ff41]/60 uppercase tracking-widest"
                                            >
                                                Contraseña
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ff41]/40" />
                                                <input
                                                    id="ctf-password"
                                                    type="password"
                                                    autoComplete={
                                                        mode === 'login'
                                                            ? 'current-password'
                                                            : 'new-password'
                                                    }
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    disabled={loading}
                                                    placeholder="••••••••"
                                                    className="w-full bg-black/60 border border-[#00ff41]/20 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]/60 transition-all disabled:opacity-50"
                                                />
                                            </div>
                                        </div>

                                        {/* Confirm Password (register only) */}
                                        <AnimatePresence>
                                            {mode === 'register' && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="space-y-1.5 overflow-hidden"
                                                >
                                                    <label
                                                        htmlFor="ctf-confirm-password"
                                                        className="text-[10px] text-[#00ff41]/60 uppercase tracking-widest"
                                                    >
                                                        Confirmar Contraseña
                                                    </label>
                                                    <div className="relative">
                                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ff41]/40" />
                                                        <input
                                                            id="ctf-confirm-password"
                                                            type="password"
                                                            autoComplete="new-password"
                                                            value={confirmPassword}
                                                            onChange={(e) =>
                                                                setConfirmPassword(e.target.value)
                                                            }
                                                            disabled={loading}
                                                            placeholder="••••••••"
                                                            className="w-full bg-black/60 border border-[#00ff41]/20 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]/60 transition-all disabled:opacity-50"
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </>
                                )}

                                {/* Error message */}
                                <AnimatePresence>
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            role="alert"
                                            className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg p-3"
                                        >
                                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                            <span className="text-red-400 text-xs leading-relaxed">
                                                {error}
                                            </span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Success message */}
                                <AnimatePresence>
                                    {successMsg && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-start gap-2 bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg p-3"
                                        >
                                            <span className="text-[#00ff41] text-xs leading-relaxed">
                                                {successMsg}
                                            </span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Submit */}
                                <button
                                    id="ctf-submit"
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#00ff41]/10 border border-[#00ff41]/40 hover:bg-[#00ff41]/20 hover:border-[#00ff41]/70 hover:shadow-[0_0_20px_rgba(0,255,65,0.15)] text-[#00ff41] font-bold py-3 rounded-lg text-sm tracking-widest uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" /> Procesando...
                                        </>
                                    ) : mfaToken ? (
                                        '[ VERIFICAR MFA ]'
                                    ) : mode === 'login' ? (
                                        '[ AUTENTICAR ]'
                                    ) : (
                                        '[ REGISTRARSE ]'
                                    )}
                                </button>
                            </motion.form>
                        </AnimatePresence>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-[#00ff41]/30 text-[10px] mt-4 tracking-widest uppercase">
                    © {new Date().getFullYear()} EclipSec // Academia de Ciberseguridad UCN
                </p>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default CTF;
