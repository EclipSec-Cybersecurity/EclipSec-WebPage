import React, { useState } from 'react';
import {
    Lightbulb,
    ShieldCheck,
    Lock,
    ExternalLink,
    BookOpen,
    ChevronDown,
    Sparkles,
    Copy,
    Check,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import type { BackendChallenge } from '../../services/challenges';

interface ChallengeLearningPanelProps {
    challenge: BackendChallenge;
}

export const ChallengeLearningPanel: React.FC<ChallengeLearningPanelProps> = ({
    challenge,
}) => {
    const [unlockedLevel, setUnlockedLevel] = useState(0);
    const [showLegacyHint, setShowLegacyHint] = useState(false);
    const [copiedPrompt, setCopiedPrompt] = useState(false);

    const tiered = challenge.tiered_hints ?? [];
    const hasTiered = tiered.length > 0;

    const handleCopyMentorPrompt = async () => {
        const promptText = `Hola Mentor, estoy trabajando en el reto "${challenge.title}" (${challenge.slug}) y hasta ahora probé: `;
        try {
            await navigator.clipboard.writeText(promptText);
            setCopiedPrompt(true);
            setTimeout(() => setCopiedPrompt(false), 1800);
        } catch {
            /* ignore clipboard errors */
        }
    };

    return (
        <div className="space-y-3 mb-4">
            {/* Classification badges (CWE + OWASP) */}
            {(challenge.cwe || challenge.owasp_category) && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {challenge.cwe && (
                        <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-300 font-bold">
                            {challenge.cwe}
                        </span>
                    )}
                    {challenge.owasp_category && (
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/15 text-slate-300">
                            {challenge.owasp_category}
                        </span>
                    )}
                </div>
            )}

            {/* Progressive Tiered Hints (OWASP Juice Shop style) */}
            {hasTiered ? (
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/[0.04] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-300">
                            <Lightbulb className="w-3.5 h-3.5" />
                            Ayudas progresivas ({unlockedLevel}/{tiered.length})
                        </span>
                        {unlockedLevel < tiered.length && (
                            <button
                                type="button"
                                onClick={() => setUnlockedLevel((lvl) => Math.min(tiered.length, lvl + 1))}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-yellow-500/15 border border-yellow-400/40 text-[11px] font-bold text-yellow-200 hover:bg-yellow-500/25 transition-colors"
                            >
                                Desbloquear nivel {unlockedLevel + 1}
                                <ChevronDown className="w-3 h-3" />
                            </button>
                        )}
                    </div>

                    {unlockedLevel > 0 ? (
                        <div className="space-y-2">
                            {tiered.slice(0, unlockedLevel).map((h) => (
                                <div
                                    key={h.level}
                                    className="rounded-lg bg-black/60 border border-yellow-500/20 p-2.5 text-xs space-y-1"
                                >
                                    <div className="font-bold text-yellow-300">
                                        Nivel {h.level} — {h.title}
                                    </div>
                                    <p className="text-gray-300 leading-relaxed">{h.content}</p>
                                    {h.reference_url && (
                                        <a
                                            href={h.reference_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 underline pt-0.5"
                                        >
                                            <BookOpen className="w-3 h-3" />
                                            Documentación oficial / OWASP
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[11px] text-yellow-200/70">
                            Si te atascas, desbloquea pistas progresivas desde orientación inicial hasta referencia oficial OWASP.
                        </p>
                    )}
                </div>
            ) : (
                challenge.hints && (
                    <div>
                        <button
                            type="button"
                            onClick={() => setShowLegacyHint((v) => !v)}
                            className="inline-flex items-center gap-1.5 text-xs text-yellow-400 hover:text-yellow-300 font-bold"
                        >
                            <Lightbulb className="w-3.5 h-3.5" />
                            {showLegacyHint ? 'Ocultar pista' : 'Ver pista'}
                        </button>
                        {showLegacyHint && (
                            <p className="mt-2 text-xs text-yellow-200/90 bg-yellow-500/5 border border-yellow-500/30 rounded-xl p-3 leading-relaxed">
                                {challenge.hints}
                            </p>
                        )}
                    </div>
                )
            )}

            {/* Gemini Gem AI Mentor Assistance Card */}
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.05] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
                        <Sparkles className="w-3.5 h-3.5" />
                        ¿Muy atascado? Consulta al Mentor IA
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                        Asistente guiado de 4 niveles en Gemini para destrabarte sin revelar la flag.
                    </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={() => void handleCopyMentorPrompt()}
                        title="Copiar mensaje inicial con el ID del reto"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-400/35 bg-black/70 text-[11px] font-bold text-sky-200 hover:bg-sky-500/15 transition-colors"
                    >
                        {copiedPrompt ? (
                            <>
                                <Check className="w-3 h-3 text-[#00ff41]" /> Copiado
                            </>
                        ) : (
                            <>
                                <Copy className="w-3 h-3" /> Copiar reto
                            </>
                        )}
                    </button>
                    <a
                        href={SITE_CONFIG.ctfMentorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 text-black text-[11px] font-black hover:bg-sky-400 transition-colors"
                    >
                        Abrir Mentor IA
                        <ExternalLink className="w-3 h-3" />
                    </a>
                </div>
            </div>

            {/* Post-Solve Defensive Remediation Card */}
            {challenge.remediation ? (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/[0.06] p-3.5 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300 uppercase tracking-wider">
                        <ShieldCheck className="w-4 h-4" />
                        Análisis y Remediación Defensiva
                    </div>
                    <p className="text-xs text-gray-200 leading-relaxed">
                        <strong className="text-white">Causa raíz:</strong> {challenge.remediation.summary}
                    </p>
                    <p className="text-xs text-emerald-200/90 bg-black/60 border border-emerald-500/25 rounded-lg p-2.5 leading-relaxed">
                        <strong className="text-emerald-300">Cómo mitigarlo:</strong>{' '}
                        {challenge.remediation.secure_fix}
                    </p>
                    {challenge.remediation.reference_url && (
                        <a
                            href={challenge.remediation.reference_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:text-emerald-200 underline"
                        >
                            Guía de remediación OWASP / CWE <ExternalLink className="w-3 h-3" />
                        </a>
                    )}
                </div>
            ) : (
                hasTiered && (
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-slate-400">
                        <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                        <span>
                            La ficha de <strong className="text-slate-200">Análisis y Remediación</strong> se desbloquea automáticamente al validar la flag vía EclipSec CLI.
                        </span>
                    </div>
                )
            )}
        </div>
    );
};
