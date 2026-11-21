import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { Button, Card } from '../ui';

export interface CtfCliCalloutProps {
  challengeId: string;
}

export function CtfCliCallout({ challengeId }: CtfCliCalloutProps) {
  const [copiedCommand, setCopiedCommand] = useState<'start' | 'submit' | null>(null);
  const startCommand = `eclipsec challenge start ${challengeId}`;
  const submitCommand = `eclipsec challenge submit ${challengeId} "EclipSec{...}"`;

  const handleCopy = async (command: string, kind: 'start' | 'submit') => {
    try {
      await navigator.clipboard?.writeText(command);
      setCopiedCommand(kind);
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch {
      // Clipboard API may be unavailable in non-secure contexts
    }
  };

  return (
    <Card padding="sm" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Terminal className="w-4 h-4 text-[var(--ctf-accent)]" aria-hidden="true" />
        <h2 className="text-sm font-black tracking-widest uppercase text-[var(--ctf-text-primary)]">
          EclipSec CLI
        </h2>
      </div>

      <p className="text-sm text-[var(--ctf-text-support)] leading-relaxed prose-measure">
        Ejecuta el entorno localmente con{' '}
        <strong className="text-[var(--ctf-accent)]">eclipsec-cli</strong> y valida la flag
        desde tu terminal o directamente desde esta página.
      </p>

      <div className="flex items-center gap-2">
        <pre className="flex-1 bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] rounded-xl p-3 text-xs overflow-x-auto">
          <code className="text-[var(--ctf-accent)]">{startCommand}</code>
        </pre>
        <Button
          variant="ctf-ghost"
          size="md"
          onClick={() => handleCopy(startCommand, 'start')}
          aria-label="Copiar comando de inicio"
          leftIcon={
            copiedCommand === 'start' ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )
          }
        >
          {copiedCommand === 'start' ? 'Copiado' : 'Copiar'}
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <pre className="flex-1 bg-[var(--ctf-bg-dominant)] border border-[var(--ctf-border-support)] rounded-xl p-3 text-xs overflow-x-auto">
          <code className="text-[var(--ctf-accent)]">{submitCommand}</code>
        </pre>
        <Button
          variant="ctf-ghost"
          size="md"
          onClick={() => handleCopy(submitCommand, 'submit')}
          aria-label="Copiar comando de envío"
          leftIcon={
            copiedCommand === 'submit' ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )
          }
        >
          {copiedCommand === 'submit' ? 'Copiado' : 'Copiar'}
        </Button>
      </div>
    </Card>
  );
}
