import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ExternalLink, Lightbulb, Send, Trophy } from 'lucide-react';
import { ctfChallengeRoute } from '../../config/site';
import { submitFlag, type BackendChallenge } from '../../services/challenges';
import { Button, buttonClasses, Input, Modal } from '../ui';

const isLaunchableUrl = (url?: string): url is string => Boolean(url && /^https?:\/\//i.test(url));

export interface CtfChallengeModalProps {
  challenge: BackendChallenge | null;
  onClose: () => void;
  onSolved: (challengeSlugOrId: string, newTotalScore: number) => void;
}

export function CtfChallengeModal({
  challenge,
  onClose,
  onSolved,
}: CtfChallengeModalProps) {
  const [showHints, setShowHints] = useState(false);
  const [flagInput, setFlagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!challenge) return null;

  const challengeRef = challenge.slug || challenge.id;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleaned = flagInput.trim();
    if (!cleaned) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await submitFlag(challengeRef, cleaned);
      const reward = result.points_awarded > 0 ? ` (+${result.points_awarded} PTS)` : '';
      setFeedback({ ok: result.is_correct, message: `${result.message}${reward}` });
      if (result.is_correct) {
        setFlagInput('');
        onSolved(challengeRef, result.new_total_score);
      }
    } catch (err: unknown) {
      setFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'No fue posible validar la flag.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(challenge)}
      onClose={onClose}
      eyebrow={`${challenge.category} · ${challenge.difficulty}${challenge.is_solved ? ' · RESUELTO' : ''}`}
      title={challenge.title}
      footer={
        <>
          <Button variant="ctf-ghost" onClick={onClose}>
            Cerrar
          </Button>
          <Link to={ctfChallengeRoute(challengeRef)} className={buttonClasses('ctf-primary', 'md')}>
            Abrir detalle y CLI <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <div className="ctf-panel p-4 text-sm text-[var(--ctf-text-support)] leading-relaxed max-h-40 overflow-y-auto prose-measure">
          {challenge.description}
        </div>

        {challenge.hints && (
          <div>
            <button
              type="button"
              onClick={() => setShowHints((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ctf-warning)] hover:opacity-80 font-bold"
            >
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
              {showHints ? 'Ocultar pista' : 'Ver pista'}
            </button>
            {showHints && (
              <p className="mt-2 text-xs text-yellow-200 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 leading-relaxed">
                {challenge.hints}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-[var(--ctf-text-support)]">
          <span>
            Puntos otorgados:{' '}
            <strong className="text-[var(--ctf-text-primary)]">+{challenge.points} PTS</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Trophy className="w-4 h-4 text-[var(--ctf-accent)]" aria-hidden="true" />
            Resoluciones globales:{' '}
            <strong className="text-[var(--ctf-accent)]">{challenge.solves_count || 0}</strong>
          </span>
        </div>

        {challenge.target_url &&
          (isLaunchableUrl(challenge.target_url) ? (
            <a
              href={challenge.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3 bg-[var(--ctf-accent-surface)] border border-[var(--ctf-accent)] rounded-xl text-xs hover:bg-[var(--ctf-accent)]/20 transition-all"
            >
              <span className="text-[var(--ctf-text-primary)] truncate">{challenge.target_url}</span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ctf-accent)] font-black shrink-0">
                Abrir reto <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </span>
            </a>
          ) : (
            <p
              role="status"
              className="p-3 text-xs text-yellow-200 bg-yellow-500/10 border border-yellow-500/30 rounded-xl"
            >
              El laboratorio de este reto aún no tiene una URL pública configurada.
            </p>
          ))}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
          <div className="flex-1">
            <Input
              type="text"
              aria-label="Enviar flag"
              value={flagInput}
              onChange={(e) => setFlagInput(e.target.value)}
              placeholder="EclipSec{...}"
              disabled={submitting}
            />
          </div>
          <Button
            type="submit"
            variant="ctf-primary"
            isLoading={submitting}
            disabled={!flagInput.trim()}
            leftIcon={<Send className="w-4 h-4" aria-hidden="true" />}
          >
            Validar flag
          </Button>
        </form>

        {feedback && (
          <p
            role="status"
            className={`text-xs font-bold px-3 py-2 rounded-xl border ${
              feedback.ok
                ? 'bg-[var(--ctf-accent-surface)] border-[var(--ctf-accent-border)] text-[var(--ctf-accent)]'
                : 'bg-red-950/20 border-red-500/40 text-red-400'
            }`}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </Modal>
  );
}
