import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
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

const GHOST_BUTTON =
  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20';

const isSafeHttpUrl = (url?: string): url is string =>
  Boolean(url && /^https?:\/\//i.test(url.trim()));

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-wrap items-baseline gap-2 text-xs">
    <span className="text-gray-500 uppercase tracking-widest">{label}</span>
    <span className="font-mono text-white break-all">{value}</span>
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
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-center justify-between border-b border-[#00ff41]/20 pb-4 mb-8 gap-4"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 border-2 border-[#00ff41] rounded-lg shadow-[0_0_15px_rgba(0,255,65,0.3)]">
          <Shield className="w-5 h-5 text-[#00ff41]" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-widest uppercase text-white flex items-center gap-2">
            {challenge?.name || 'CHALLENGE'}
            {isSolved && <CheckCircle2 className="w-5 h-5 text-[#00ff41]" aria-label="Resuelto" />}
          </h1>
          <p className="text-xs text-gray-400 font-mono">{challengeId || '—'}</p>
        </div>
      </div>

      <Link to={NAV_ROUTES.ctfChallenges} className={GHOST_BUTTON}>
        <ArrowLeft className="w-4 h-4" /> Volver al catálogo
      </Link>
    </motion.div>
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
        <CtfLoadingState message="Cargando challenge..." />
      ) : error ? (
        <CtfErrorState message="No fue posible cargar el challenge." onRetry={reload} />
      ) : !challenge ? (
        <CtfErrorState message="Challenge no encontrado." onRetry={reload} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="bg-[#0a0a0a]/95 border border-[#00ff41]/20 p-4 flex flex-col rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)]">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <CategoryBadge category={challenge.category} />
              <DifficultyBadge difficulty={challenge.difficulty} />
              {challenge.points !== undefined && (
                <span className="text-xs font-mono font-black text-[#00ff41]">
                  +{challenge.points} PTS
                </span>
              )}
              {challenge.solves_count !== undefined && (
                <span className="inline-flex items-center gap-1 text-xs font-mono text-gray-400">
                  <Users className="w-3.5 h-3.5" /> {challenge.solves_count} solves
                </span>
              )}
              {challenge.version && (
                <span className="text-xs font-mono text-gray-500">v{challenge.version}</span>
              )}
            </div>

            <p className="text-sm text-gray-300 leading-relaxed">
              {challenge.description || 'Este challenge todavía no tiene descripción publicada.'}
            </p>

            {challenge.hints && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-400 hover:text-yellow-300"
                >
                  <Lightbulb className="w-4 h-4" />
                  {showHint ? 'Ocultar pista' : 'Ver pista'}
                </button>
                {showHint && (
                  <p className="mt-2 text-xs text-yellow-200/90 bg-yellow-500/5 border border-yellow-500/30 rounded-xl p-3 leading-relaxed">
                    {challenge.hints}
                  </p>
                )}
              </div>
            )}

            {isSafeHttpUrl(challenge.target_url) && (
              <div className="mt-4">
                <a
                  href={challenge.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={GHOST_BUTTON}
                >
                  <ExternalLink className="w-4 h-4" /> Abrir laboratorio web
                </a>
              </div>
            )}

            {(challenge.repository || challenge.path) && (
              <div className="mt-4 pt-4 border-t border-[#00ff41]/10 flex flex-col gap-2">
                {challenge.repository && (
                  <MetaRow label="Repositorio" value={challenge.repository} />
                )}
                {challenge.path && <MetaRow label="Ruta" value={challenge.path} />}
              </div>
            )}
          </div>

          <CtfCliCallout challengeId={challengeRef} />

          <div className="bg-[#0a0a0a]/95 border border-[#00ff41]/20 p-4 flex flex-col gap-4 rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-[#00ff41]" />
              <h2 className="text-sm font-black tracking-widest uppercase text-white">
                Enviar Flag
              </h2>
            </div>

            {!authenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-300">
                <p>Inicia sesión en el portal CTF para validar tu flag y sumar puntos.</p>
                <Link to={NAV_ROUTES.ctf} className={GHOST_BUTTON}>
                  Iniciar sesión
                </Link>
              </div>
            ) : (
              <form onSubmit={handleFlagSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  aria-label="Flag del challenge"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  placeholder="EclipSec{...}"
                  disabled={submitting}
                  className="flex-1 bg-black border border-[#00ff41]/30 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder-gray-500 focus:outline-none focus:border-[#00ff41]"
                />
                <button
                  type="submit"
                  disabled={submitting || !flagInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00ff41] text-black hover:bg-[#00ff41]/85 transition-all disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Validando...' : 'Validar flag'}
                </button>
              </form>
            )}

            {submitStatus && (
              <p
                role="status"
                className={`text-xs font-bold px-3 py-2 rounded-xl border ${
                  submitStatus.ok
                    ? 'bg-[#00ff41]/10 border-[#00ff41]/40 text-[#00ff41]'
                    : 'bg-red-950/20 border-red-500/40 text-red-400'
                }`}
              >
                {submitStatus.message}
              </p>
            )}
          </div>
        </div>
      )}
    </CtfPageShell>
  );
};

export default CTFChallengeDetail;
