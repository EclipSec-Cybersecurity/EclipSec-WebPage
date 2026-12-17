import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Send, RotateCcw, Loader2, ShieldAlert } from 'lucide-react';
import type { BackendChallenge } from '../../services/challenges';
import { sendMentorMessage, type MentorMessage } from '../../services/mentor';

interface MentorChatDrawerProps {
  open: boolean;
  challenge: BackendChallenge | null;
  onClose: () => void;
}

function buildWelcomeMessage(challenge: BackendChallenge | null): MentorMessage {
  if (challenge) {
    return {
      role: 'model',
      content:
        `[Reto: ${challenge.title} | Nivel de pista: 1/4]\n` +
        `Estoy conectado al contexto del reto "${challenge.title}" (${challenge.slug}). ` +
        'Cuéntame qué probaste o qué resultado observaste para darte una pista sin spoilear la flag.',
    };
  }
  return {
    role: 'model',
    content:
      '[Reto: General | Nivel de pista: 1/4]\n' +
      'Hola, soy el Mentor IA de EclipSec CTF Academy. Indícame el nombre del reto y qué probaste hasta ahora; avanzaremos paso a paso hasta 4 niveles de pista sin revelar la flag.',
  };
}

export const MentorChatDrawer: React.FC<MentorChatDrawerProps> = ({
  open,
  challenge,
  onClose,
}) => {
  const [messages, setMessages] = useState<MentorMessage[]>(() => [
    buildWelcomeMessage(challenge),
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([buildWelcomeMessage(challenge)]);
    setInput('');
    setError(null);
  }, [challenge?.slug, challenge]);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, open, sending]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleReset = () => {
    setMessages([buildWelcomeMessage(challenge)]);
    setInput('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const userMsg: MentorMessage = { role: 'user', content: trimmed };
    const nextConversation = [...messages, userMsg];
    setMessages(nextConversation);
    setInput('');
    setError(null);
    setSending(true);

    try {
      // Send only real conversation turns (skip client-only welcome message)
      const apiMessages = nextConversation.slice(1);
      const res = await sendMentorMessage(apiMessages, challenge?.slug);
      setMessages((prev) => [...prev, { role: 'model', content: res.reply }]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo contactar al Mentor IA. Intenta nuevamente.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mentor IA EclipSec"
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-lg h-full bg-[#0d0d11] border-l border-white/10 shadow-2xl text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10 bg-black/50">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
              <h2 className="text-sm font-black tracking-wide text-white">
                Mentor IA EclipSec
              </h2>
            </div>
            <p className="text-[11px] text-slate-400">
              Sistema progresivo de 4 niveles · Sin spoilers de flags
            </p>
            {challenge && (
              <div className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-[11px] font-bold text-sky-300">
                <span>Reto activo: {challenge.title}</span>
                <span className="text-sky-400/70 font-mono">({challenge.slug})</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              title="Nuevo chat"
              aria-label="Nuevo chat"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-[11px] font-semibold text-slate-300 hover:bg-white/[0.08] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Nuevo chat
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar Mentor IA"
              className="p-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={idx}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-sky-500/20 border border-sky-400/40 text-sky-50 rounded-br-sm'
                      : 'bg-white/[0.04] border border-white/10 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs bg-white/[0.04] border border-white/10 text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                Analizando tu avance...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-white/10 bg-black/60 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Cuéntame qué probaste o qué resultado viste..."
            aria-label="Mensaje para Mentor IA"
            disabled={sending}
            maxLength={2000}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 text-black text-xs font-black hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
};
