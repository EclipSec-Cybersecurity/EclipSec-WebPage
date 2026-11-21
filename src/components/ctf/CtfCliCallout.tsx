import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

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
      // Clipboard API is unavailable in insecure contexts or jsdom
    }
  };

  return (
    <div className="bg-[#0a0a0a]/95 border border-[#00ff41]/20 p-4 flex flex-col gap-3 rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-2">
        <Terminal className="w-4 h-4 text-[#00ff41]" />
        <h2 className="text-sm font-black tracking-widest uppercase text-white">EclipSec CLI</h2>
      </div>

      <p className="text-xs text-gray-400 leading-relaxed">
        Puedes ejecutar el entorno localmente con <strong className="text-[#00ff41]">eclipsec-cli</strong> y
        validar la flag tanto desde la terminal como desde el formulario de este challenge.
      </p>

      <div className="flex items-start gap-2">
        <pre className="flex-1 bg-black border border-[#00ff41]/30 rounded-xl p-3 text-xs overflow-x-auto">
          <code className="text-[#00ff41]">{startCommand}</code>
        </pre>
        <button
          type="button"
          onClick={() => handleCopy(startCommand, 'start')}
          aria-label="Copiar comando de inicio"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20"
        >
          {copiedCommand === 'start' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedCommand === 'start' ? 'Copiado' : 'Copiar'}
        </button>
      </div>

      <div className="flex items-start gap-2">
        <pre className="flex-1 bg-black border border-[#00ff41]/30 rounded-xl p-3 text-xs overflow-x-auto">
          <code className="text-[#00ff41]">{submitCommand}</code>
        </pre>
        <button
          type="button"
          onClick={() => handleCopy(submitCommand, 'submit')}
          aria-label="Copiar comando de envío"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20"
        >
          {copiedCommand === 'submit' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedCommand === 'submit' ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  );
}
