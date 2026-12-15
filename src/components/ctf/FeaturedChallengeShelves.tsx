import React, { useMemo, useState } from 'react';
import {
    Bookmark,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Globe,
    Key,
    Search,
    Bug,
    Code,
    Shield,
    Swords,
    Terminal,
} from 'lucide-react';
import type { BackendChallenge } from '../../services/challenges';

interface FeaturedChallengeShelvesProps {
    challenges: BackendChallenge[];
    onOpenChallenge: (challenge: BackendChallenge) => void;
}

const PAGE_SIZE = 4;

const DIFFICULTY_ES: Record<string, string> = {
    EASY: 'Fácil',
    MEDIUM: 'Media',
    HARD: 'Difícil',
    INSANE: 'Experto',
};

const CATEGORY_VISUAL: Record<
    string,
    {
        label: string;
        color: string;
        icon: React.ReactNode;
        accentType: 'offensive' | 'defensive';
    }
> = {
    WEB: {
        label: 'Web',
        color: '#38bdf8',
        icon: <Globe className="w-7 h-7" />,
        accentType: 'offensive',
    },
    CRYPTO: {
        label: 'Crypto',
        color: '#facc15',
        icon: <Key className="w-7 h-7" />,
        accentType: 'defensive',
    },
    FORENSICS: {
        label: 'Forensics',
        color: '#34d399',
        icon: <Search className="w-7 h-7" />,
        accentType: 'defensive',
    },
    PWN: {
        label: 'Pwn',
        color: '#f87171',
        icon: <Bug className="w-7 h-7" />,
        accentType: 'offensive',
    },
    MISC: {
        label: 'Misc',
        color: '#c084fc',
        icon: <Code className="w-7 h-7" />,
        accentType: 'defensive',
    },
};

const FALLBACK_VISUAL = {
    label: 'CTF',
    color: '#00ff41',
    icon: <Terminal className="w-7 h-7" />,
    accentType: 'offensive' as const,
};

interface ShelfRowProps {
    title: string;
    subtitle: string;
    items: BackendChallenge[];
    onOpenChallenge: (challenge: BackendChallenge) => void;
}

const ShelfRow: React.FC<ShelfRowProps> = ({
    title,
    subtitle,
    items,
    onOpenChallenge,
}) => {
    const [page, setPage] = useState(0);
    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages - 1);
    const visible = items.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

    if (items.length === 0) return null;

    return (
        <section aria-label={title} className="space-y-3.5">
            <div className="flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                        {title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
                </div>

                {totalPages > 1 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.max(0, p - 1))}
                            disabled={safePage === 0}
                            aria-label={`Anterior en ${title}`}
                            className="p-1.5 rounded-lg border border-white/10 bg-[#111622] text-slate-300 hover:border-white/30 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                            disabled={safePage >= totalPages - 1}
                            aria-label={`Siguiente en ${title}`}
                            className="p-1.5 rounded-lg border border-white/10 bg-[#111622] text-slate-300 hover:border-white/30 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {visible.map((ch) => {
                    const visual = CATEGORY_VISUAL[ch.category.toUpperCase()] ?? FALLBACK_VISUAL;
                    const diffLabel = DIFFICULTY_ES[ch.difficulty.toUpperCase()] ?? ch.difficulty;
                    const isLocalCli = Boolean(ch.repository && ch.path);

                    return (
                        <button
                            key={ch.id || ch.slug}
                            type="button"
                            onClick={() => onOpenChallenge(ch)}
                            className="group text-left rounded-2xl bg-[#111622] border border-white/[0.08] hover:border-white/25 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 shadow-[0_12px_28px_rgba(0,0,0,0.4)] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#00ff41]/60"
                        >
                            {/* Top Visual Banner */}
                            <div
                                className="h-28 w-full relative flex items-center justify-center overflow-hidden border-b border-white/[0.06]"
                                style={{
                                    background: `radial-gradient(circle at 50% 45%, ${visual.color}22 0%, #161d2e 68%)`,
                                }}
                            >
                                <div
                                    className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg transition-transform duration-200 group-hover:scale-105"
                                    style={{
                                        backgroundColor: `${visual.color}16`,
                                        borderColor: `${visual.color}45`,
                                        color: visual.color,
                                        boxShadow: `0 0 24px ${visual.color}22`,
                                    }}
                                    aria-hidden="true"
                                >
                                    {visual.icon}
                                </div>

                                <span
                                    className="absolute top-3 right-3 text-slate-400"
                                    aria-hidden="true"
                                >
                                    {ch.is_solved ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    ) : (
                                        <Bookmark className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                                    )}
                                </span>
                            </div>

                            {/* Bottom Card Body */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                                <div>
                                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                                        <span>{diffLabel}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{ch.points} PTS</span>
                                    </div>
                                    <h4 className="text-sm font-bold text-white group-hover:text-[#00ff41] transition-colors mt-1 truncate">
                                        {ch.title}
                                    </h4>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-white/15 bg-white/[0.04] text-slate-200">
                                            {visual.label}
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-white/10 bg-white/[0.02] text-slate-400">
                                            {isLocalCli ? 'Local CLI' : 'Web Lab'}
                                        </span>
                                    </div>

                                    <span
                                        aria-hidden="true"
                                        className={
                                            visual.accentType === 'offensive'
                                                ? 'text-rose-400/90'
                                                : 'text-sky-400/90'
                                        }
                                    >
                                        {visual.accentType === 'offensive' ? (
                                            <Swords className="w-4 h-4" />
                                        ) : (
                                            <Shield className="w-4 h-4" />
                                        )}
                                    </span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
};

export const FeaturedChallengeShelves: React.FC<FeaturedChallengeShelvesProps> = ({
    challenges,
    onOpenChallenge,
}) => {
    const { easyItems, testItems } = useMemo(() => {
        const sorted = [...challenges].sort(
            (a, b) => Number(a.is_solved) - Number(b.is_solved) || a.points - b.points
        );
        return {
            easyItems: sorted.filter((c) => c.difficulty.toUpperCase() === 'EASY'),
            testItems: sorted.filter((c) => c.difficulty.toUpperCase() !== 'EASY'),
        };
    }, [challenges]);

    if (challenges.length === 0) return null;

    return (
        <div className="space-y-8 pt-1">
            <ShelfRow
                title="Aprende con guía"
                subtitle="Retos iniciales recomendados para practicar paso a paso con EclipSec CLI."
                items={easyItems}
                onOpenChallenge={onOpenChallenge}
            />
            <ShelfRow
                title="Ponte a prueba"
                subtitle="Desafíos intermedios y avanzados para validar tus habilidades sin guía."
                items={testItems}
                onOpenChallenge={onOpenChallenge}
            />
        </div>
    );
};
