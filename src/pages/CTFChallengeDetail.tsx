import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Flag,
  Lightbulb,
  Send,
  Shield,
  Users,
} from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { useChallengeDetail } from '../hooks/useCtfCatalog';
import { submitFlag } from '../services/challenges';
import { isLoggedIn } from '../services/auth';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { CtfCliCallout } from '../components/ctf/CtfCliCallout';
import { CategoryBadge, DifficultyBadge } from '../components/ctf/ChallengeMetaBadges';
import { CtfErrorState, CtfLoadingState } from '../components/ctf/CtfStateViews';
import { Button, buttonClasses, Card, Input } from '../components/ui';

const isSafeHttpUrl = (url?: string): url is string =>
  Boolean(url && /^https?:\/\//i.test(url.trim()));

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-wrap items-baseline gap-2 text-xs">
    <span className="text-[var(--ctf-text-muted)] uppercase tracking-wider">{label}</span>
    <span className="font-mono text-[var(--ctf-text-primary)] break-all">{value}</span>
  </div>
);

const CTFChallengeDetail = () => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const { challenge, loading, error, reload } = useChallengeDetail(challengeId);
  const authenticated = isLoggedIn();

  const [flagInput, setFlagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [solvedNow, setSolvedNow] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const challengeRef = challenge?.slug || challenge?.id || challengeId || '';
  const isSolved = Boolean(challenge?.is_solved || solvedNow);

  const handleFlagSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanedFlag = flagInput.trim();
    if (!challengeRef || !cleanedFlag) return;

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const result = await submitFlag(challengeRef, cleanedFlag);
      const rewardSuffix = result.points_awarded > 0 ? ` (+${result.points_awarded} PTS)` : '';
      setSubmitStatus({
        ok: result.is_correct,
        message: `${result.message}${rewardSuffix}`,
      });
      if (result.is_correct) {
        setSolvedNow(true);
        setFlagInput('');
      }
    } catch (err: unknown) {
      setSubmitStatus({
        ok: false,
        message: err instanceof Error ? err.message : 'No fue posible validar la flag.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const header = (
    <header className="flex flex-wrap items-center justify-between border-b border-[var(--ctf-border-support)] pb-4 mb-8 gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 border-2 border-[var(--ctf-accent)] rounded-lg">
          <Shield className="w-5 h-5 text-[var(--ctf-accent)]" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-widest uppercase text-[var(--ctf-text-primary)] flex items-center gap-2">
            <span>{challenge?.name || 'CHALLENGE'}</span>
            {isSolved && (
              <CheckCircle2 className="w-5 h-5 text-[var(--ctf-accent)]" aria-label="Resuelto" />
            )}
          </h1>
          <p className="text-xs text-[var(--ctf-text-support)] font-mono">{challengeId || '—'}</p>
        </div>
      </div>

      <Link to={NAV_ROUTES.ctfChallenges} className={buttonClasses('ctf-ghost', 'sm')}>
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver al catálogo
      </Link>
    </header>
  );

  if (!challengeId) {
    return (
      <CtfPageShell>
        {header}
        <CtfErrorState message="No se indicó ningún challenge." />
      </CtfPageShell>
    );
  }

  return (
    <CtfPageShell>
      {header}

      {loading ? (
        <CtfLoadingState message="Cargando challenge..." cards={2} />
      ) : error ? (
        <CtfErrorState message="No fue posible cargar el challenge." onRetry={reload} />
      ) : !challenge ? (
        <CtfErrorState message="Challenge no encontrado." onRetry={reload} />
      ) : (
        <div className="flex flex-col gap-6">
          <Card as="article" padding="lg" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={challenge.category} />
              <DifficultyBadge difficulty={challenge.difficulty} />
              {challenge.points !== undefined && (
                <span className="text-xs font-mono font-black text-[var(--ctf-accent)]">
                  +{challenge.points} PTS
                </span>
              )}
              {challenge.solves_count !== undefined && (
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--ctf-text-support)]">
                  <Users className="w-4 h-4" aria-hidden="true" /> {challenge.solves_count} solves
                </span>
              )}
              {challenge.version && (
                <span className="text-xs font-mono text-[var(--ctf-text-muted)]">
                  v{challenge.version}
                </span>
              )}
            </div>

            <p className="text-base text-[var(--ctf-text-primary)] leading-relaxed prose-measure">
              {challenge.description || 'Este challenge todavía no tiene descripción publicada.'}
            </p>

            {challenge.hints && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ctf-warning)] hover:opacity-80"
                >
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  {showHint ? 'Ocultar pista' : 'Ver pista'}
                </button>
                {showHint && (
                  <p className="mt-2 text-xs text-yellow-200 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 leading-relaxed prose-measure">
                    {challenge.hints}
                  </p>
                )}
              </div>
            )}

            {isSafeHttpUrl(challenge.target_url) && (
              <div>
                <a
                  href={challenge.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses('ctf-ghost', 'md')}
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" /> Abrir laboratorio web
                </a>
              </div>
            )}

            {(challenge.repository || challenge.path) && (
              <div className="pt-4 border-t border-[var(--ctf-border-support)] flex flex-col gap-2">
                {challenge.repository && (
                  <MetaRow label="Repositorio" value={challenge.repository} />
                )}
                {challenge.path && <MetaRow label="Ruta" value={challenge.path} />}
              </div>
            )}
          </Card>

          <CtfCliCallout challengeId={challengeRef} />

          <Card as="section" padding="lg" className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-[var(--ctf-accent)]" aria-hidden="true" />
              <h2 className="text-sm font-black tracking-widest uppercase text-[var(--ctf-text-primary)]">
                Enviar Flag
              </h2>
            </div>

            {!authenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--ctf-text-support)]">
                <p>Inicia sesión en el portal CTF para validar tu flag y sumar puntos.</p>
                <Link to={NAV_ROUTES.ctf} className={buttonClasses('ctf-ghost', 'md')}>
                  Iniciar sesión
                </Link>
              </div>
            ) : (
              <form onSubmit={handleFlagSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Input
                    type="text"
                    aria-label="Flag del challenge"
                    value={flagInput}
                    onChange={(e) => setFlagInput(e.target.value)}
                    placeholder="EclipSec{...}"
                    disabled={submitting}
                  />
                </div>
                <Button
                  type="submit"
                  variant="ctf-primary"
                  size="lg"
                  isLoading={submitting}
                  disabled={!flagInput.trim()}
                  leftIcon={<Send className="w-4 h-4" aria-hidden="true" />}
                >
                  {submitting ? 'Validando...' : 'Validar flag'}
                </Button>
              </form>
            )}

            {submitStatus && (
              <p
                role="status"
                className={`text-xs font-bold px-3 py-2 rounded-xl border ${
                  submitStatus.ok
                    ? 'bg-[var(--ctf-accent-surface)] border-[var(--ctf-accent-border)] text-[var(--ctf-accent)]'
                    : 'bg-red-950/20 border-[var(--ctf-danger)]/40 text-[var(--ctf-danger)]'
                }`}
              >
                {submitStatus.message}
              </p>
            )}
          </Card>
        </div>
      )}
    </CtfPageShell>
  );
};

export default CTFChallengeDetail;
