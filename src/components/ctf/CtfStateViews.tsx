import { AlertTriangle, RefreshCw, Shield } from 'lucide-react';
import { Button, Card, SkeletonCard } from '../ui';

export interface CtfLoadingStateProps {
  message?: string;
  cards?: number;
}

export function CtfLoadingState({ message = 'Cargando ...', cards = 4 }: CtfLoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className="space-y-6 py-4">
      <div className="flex items-center gap-3 text-[var(--ctf-accent)]">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--ctf-accent)] animate-pulse" />
        <p className="text-xs font-bold tracking-widest uppercase">{message}</p>
      </div>
      <SkeletonCard count={cards} />
    </div>
  );
}

export interface CtfErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function CtfErrorState({ message, onRetry }: CtfErrorStateProps) {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <Card
        role="alert"
        padding="lg"
        className="border-[var(--ctf-danger)]/50 bg-red-950/20 max-w-md w-full text-center space-y-4"
      >
        <AlertTriangle className="w-10 h-10 mx-auto text-[var(--ctf-danger)]" />
        <p className="text-[var(--ctf-danger)] font-bold text-sm">{message}</p>
        {onRetry && (
          <Button
            variant="ctf-ghost"
            onClick={onRetry}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Reintentar
          </Button>
        )}
      </Card>
    </div>
  );
}

export interface CtfEmptyStateProps {
  title: string;
  hint?: string;
}

export function CtfEmptyState({ title, hint }: CtfEmptyStateProps) {
  return (
    <Card
      padding="lg"
      className="border-dashed text-center flex flex-col items-center justify-center py-12"
    >
      <Shield className="w-12 h-12 mx-auto mb-3 text-[var(--ctf-accent)]" />
      <p className="text-sm font-bold tracking-widest uppercase text-[var(--ctf-text-primary)]">
        {title}
      </p>
      {hint && (
        <p className="mt-2 text-xs text-[var(--ctf-text-support)] prose-measure">{hint}</p>
      )}
    </Card>
  );
}
