import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, LayoutGrid, Lock, Shield, Terminal, User, UserPlus } from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { loginAcademyUser, registerAcademyUser } from '../lib/ctfAcademy';
import { isLoggedIn } from '../services/auth';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { Button, buttonClasses, Card, Input } from '../components/ui';

type FormMode = 'login' | 'register';

const CTF = () => {
  const [mode, setMode] = useState<FormMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn()) {
      navigate(NAV_ROUTES.ctfLobby, { replace: true });
    }
  }, [navigate]);

  const switchMode = (next: FormMode) => {
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccessMsg('');
    setMode(next);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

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

      setSuccessMsg(result.message);
      setTimeout(() => navigate(NAV_ROUTES.ctfLobby), 500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CtfPageShell maxWidth="5xl">
      <div className="min-h-[calc(100vh-3rem)] flex flex-col justify-between">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link to={NAV_ROUTES.home} className={buttonClasses('ctf-ghost', 'sm')}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a EclipSec
          </Link>

          <Link to={NAV_ROUTES.ctfChallenges} className={buttonClasses('ctf-ghost', 'sm')}>
            <LayoutGrid className="w-4 h-4" aria-hidden="true" /> Ver catálogo de challenges
          </Link>
        </header>

        <section aria-label="Portal de autenticación CTF" className="w-full max-w-md mx-auto my-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 border-2 border-[var(--ctf-accent)] rounded-xl mb-4 bg-[var(--ctf-accent-surface)]">
              <Shield className="w-7 h-7 text-[var(--ctf-accent)]" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ctf-text-primary)]">
              UCN <span className="text-[var(--ctf-accent)]">CTF</span> ACADEMY
            </h1>
            <p className="text-xs text-[var(--ctf-text-support)] mt-1 tracking-widest uppercase">
              Secure Authentication Portal
            </p>
          </div>

          <Card padding="none" className="overflow-hidden border-[var(--ctf-accent-border)]">
            <div className="flex border-b border-[var(--ctf-border-support)]" role="tablist">
              {(['login', 'register'] as FormMode[]).map((tab) => {
                const active = mode === tab;
                return (
                  <button
                    type="button"
                    key={tab}
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMode(tab)}
                    className={`flex-1 py-3 text-xs font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-2 ${
                      active
                        ? 'bg-[var(--ctf-accent-surface)] text-[var(--ctf-accent)] border-b-2 border-[var(--ctf-accent)]'
                        : 'text-[var(--ctf-text-support)] hover:text-[var(--ctf-text-primary)]'
                    }`}
                  >
                    {tab === 'login' ? (
                      <>
                        <Terminal className="w-4 h-4" aria-hidden="true" /> Login
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" aria-hidden="true" /> Register
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Input
                id="ctf-username"
                label="Username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                placeholder="operator_handle"
                leftIcon={<User className="w-4 h-4" />}
              />

              <Input
                id="ctf-password"
                label="Password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
              />

              {mode === 'register' && (
                <Input
                  id="ctf-confirm-password"
                  label="Confirm Password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  placeholder="••••••••"
                  leftIcon={<Lock className="w-4 h-4" />}
                />
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 bg-red-950/30 border border-[var(--ctf-danger)]/40 rounded-lg p-3"
                >
                  <AlertCircle className="w-4 h-4 text-[var(--ctf-danger)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-[var(--ctf-danger)] text-xs leading-relaxed">{error}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="bg-[var(--ctf-accent-surface)] border border-[var(--ctf-accent-border)] rounded-lg p-3"
                >
                  <span className="text-[var(--ctf-accent)] text-xs leading-relaxed">
                    {successMsg}
                  </span>
                </div>
              )}

              <Button
                id="ctf-submit"
                type="submit"
                variant="ctf-primary"
                size="lg"
                isLoading={loading}
                className="w-full uppercase tracking-widest"
              >
                {loading
                  ? 'Procesando...'
                  : mode === 'login'
                    ? 'Autenticar'
                    : 'Registrar'}
              </Button>
            </form>
          </Card>
        </section>

        <footer className="text-center text-xs text-[var(--ctf-text-muted)] tracking-widest uppercase">
          © {new Date().getFullYear()} EclipSec · UCN Hacking Academy
        </footer>
      </div>
    </CtfPageShell>
  );
};

export default CTF;
