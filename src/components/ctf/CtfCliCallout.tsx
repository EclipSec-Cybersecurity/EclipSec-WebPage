import { useState } from 'react';
import { Check, Copy, Download, Link2, Terminal } from 'lucide-react';
import {
  CLI_INSTALLERS,
  downloadCliInstaller,
  downloadCliLinkFile,
  type InstallerPlatform,
} from '../../lib/cliLink';
import { isLoggedIn } from '../../services/auth';

export interface CtfCliCalloutProps {
  challengeId: string;
}

/**
 * Local workflow callout: shows CLI launch command, installer downloads, and account link helper.
 */
export function CtfCliCallout({ challengeId }: CtfCliCalloutProps) {
  const [copied, setCopied] = useState(false);
  const [linkedMsg, setLinkedMsg] = useState('');
  const command = `eclipsec challenge start ${challengeId}`;
  const loggedIn = isLoggedIn();

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // jsdom and non-secure contexts have no clipboard API: fail silently.
    }
  };

  const handleLink = () => {
    const ok = downloadCliLinkFile({ challengeId });
    setLinkedMsg(
      ok
        ? 'eclipsec-link.json descargado. Ejecuta `eclipsec auth link` para vincular tu sesión e iniciar el reto.'
        : 'Inicia sesión en CTF Academy para generar tu vínculo directo.'
    );
  };

  return (
    <div className="bg-[#0a0a0a]/95 border border-[#00ff41]/25 p-5 flex flex-col gap-3 rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#00ff41]" />
          <h2 className="text-sm font-black tracking-widest uppercase text-white">EclipSec CLI</h2>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ff41]/10 border border-[#00ff41]/30 text-[#00ff41]">
          LOCAL DOCKER + BRIDGE
        </span>
      </div>

      <p className="text-xs text-gray-300 leading-relaxed">
        Este challenge se ejecuta <strong className="text-[#00ff41]">localmente</strong> con
        Docker mediante la EclipSec CLI e incluye un apartado de validación integrado que envía
        tu flag directamente a la CLI para aprobarlo en tu cuenta.
      </p>

      <div className="flex items-start gap-2">
        <pre className="flex-1 bg-black border border-[#00ff41]/30 rounded-xl p-3 text-xs overflow-x-auto">
          <code className="text-[#00ff41]">{command}</code>
        </pre>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copiar comando"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <a
          href={CLI_INSTALLERS.windowsBat}
          download
          onClick={(e) => {
            if (!loggedIn) return;
            e.preventDefault();
            void downloadCliInstaller('windows' as InstallerPlatform, { challengeId }).then((mode) => {
              if (mode === 'generic') window.location.assign(CLI_INSTALLERS.windowsBat);
            });
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#00ff41]/35 bg-black text-[#00ff41] hover:bg-[#00ff41]/15"
        >
          <Download className="w-3.5 h-3.5" /> Windows (.bat)
        </a>
        <a
          href={CLI_INSTALLERS.linuxSh}
          download
          onClick={(e) => {
            if (!loggedIn) return;
            e.preventDefault();
            void downloadCliInstaller('linux' as InstallerPlatform, { challengeId }).then((mode) => {
              if (mode === 'generic') window.location.assign(CLI_INSTALLERS.linuxSh);
            });
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#00ff41]/35 bg-black text-[#00ff41] hover:bg-[#00ff41]/15"
        >
          <Download className="w-3.5 h-3.5" /> Linux (.sh)
        </a>
        {loggedIn && (
          <button
            type="button"
            onClick={handleLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85"
          >
            <Link2 className="w-3.5 h-3.5" /> Vincular usuario y reto
          </button>
        )}
      </div>

      {linkedMsg && <p className="text-xs text-[#00ff41]">{linkedMsg}</p>}
    </div>
  );
}
