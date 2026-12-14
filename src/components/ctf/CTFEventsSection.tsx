import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    CalendarClock,
    Lock,
    Globe,
    Users,
    Plus,
    Pencil,
    Trash2,
    KeyRound,
    CheckCircle2,
    ChevronRight,
    ArrowLeft,
    Trophy,
    Copy,
    Check,
    Loader2,
    AlertTriangle,
    RefreshCw,
    X,
    Terminal,
} from 'lucide-react';
import type { BackendChallenge } from '../../services/challenges';
import {
    getEvents,
    getEventDetail,
    joinEvent,
    adminGetEvents,
    adminCreateEvent,
    adminUpdateEvent,
    adminDeleteEvent,
    adminGetEventParticipants,
    adminRemoveEventParticipant,
    type CtfEventPublic,
    type CtfEventAdmin,
    type CtfEventDetail,
    type CtfEventParticipant,
    type CtfEventPayload,
    type EventLifecycleStatus,
} from '../../services/events';
import { EventFormModal } from './EventFormModal';

interface CTFEventsSectionProps {
    isAdmin: boolean;
    allChallenges: BackendChallenge[];
    onOpenChallenge: (challenge: BackendChallenge) => void;
    onEventsLoaded?: (events: CtfEventPublic[]) => void;
}

type StatusFilter = 'ALL' | EventLifecycleStatus;

const STATUS_META: Record<
    EventLifecycleStatus,
    { label: string; className: string; dotClass: string }
> = {
    LIVE: {
        label: 'En curso',
        className: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
        dotClass: 'bg-emerald-400 animate-pulse',
    },
    UPCOMING: {
        label: 'Próximo',
        className: 'bg-blue-500/15 border-blue-400/35 text-blue-300',
        dotClass: 'bg-blue-400',
    },
    FINISHED: {
        label: 'Finalizado',
        className: 'bg-slate-500/15 border-slate-500/35 text-slate-300',
        dotClass: 'bg-slate-400',
    },
};

const REG_STATUS_LABEL = {
    NOT_OPEN: 'Inscripción próximamente',
    OPEN: 'Inscripciones abiertas',
    CLOSED: 'Inscripciones cerradas',
} as const;

const fmtDateTime = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('es-CL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const CTFEventsSection: React.FC<CTFEventsSectionProps> = ({
    isAdmin,
    allChallenges,
    onOpenChallenge,
    onEventsLoaded,
}) => {
    const [events, setEvents] = useState<(CtfEventPublic | CtfEventAdmin)[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

    // Join private modal state
    const [joinTarget, setJoinTarget] = useState<CtfEventPublic | null>(null);
    const [joinCodeInput, setJoinCodeInput] = useState('');
    const [joiningId, setJoiningId] = useState<string | null>(null);
    const [joinError, setJoinError] = useState('');

    // Active event arena detail
    const [activeEvent, setActiveEvent] = useState<CtfEventDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Admin states
    const [formOpen, setFormOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<CtfEventAdmin | null>(null);
    const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
    const [participantsEvent, setParticipantsEvent] = useState<CtfEventAdmin | null>(null);
    const [participants, setParticipants] = useState<CtfEventParticipant[]>([]);
    const [participantsLoading, setParticipantsLoading] = useState(false);

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const list = isAdmin ? await adminGetEvents() : await getEvents();
            setEvents(list);
            onEventsLoaded?.(list);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudieron cargar los eventos CTF.');
        } finally {
            setLoading(false);
        }
    }, [isAdmin, onEventsLoaded]);

    useEffect(() => {
        void loadEvents();
    }, [loadEvents]);

    const visibleEvents = useMemo(() => {
        if (statusFilter === 'ALL') return events;
        return events.filter((ev) => ev.status === statusFilter);
    }, [events, statusFilter]);

    const handleOpenJoin = async (ev: CtfEventPublic) => {
        setJoinError('');
        if (ev.visibility === 'PUBLIC') {
            setJoiningId(ev.id);
            try {
                await joinEvent(ev.id);
                await loadEvents();
            } catch (err) {
                setError(err instanceof Error ? err.message : 'No se pudo completar la inscripción.');
            } finally {
                setJoiningId(null);
            }
            return;
        }
        setJoinCodeInput('');
        setJoinTarget(ev);
    };

    const handleJoinPrivateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!joinTarget) return;
        const cleaned = joinCodeInput.trim().toUpperCase();
        if (!/^[A-Z0-9]{6}$/.test(cleaned)) {
            setJoinError('Ingresa el código secreto exacto de 6 caracteres.');
            return;
        }
        setJoiningId(joinTarget.id);
        setJoinError('');
        try {
            await joinEvent(joinTarget.id, cleaned);
            setJoinTarget(null);
            await loadEvents();
        } catch (err) {
            setJoinError(
                err instanceof Error ? err.message : 'Código secreto inválido o inscripción cerrada.'
            );
        } finally {
            setJoiningId(null);
        }
    };

    const handleEnterEvent = async (ev: CtfEventPublic) => {
        setDetailLoading(true);
        try {
            const detail = await getEventDetail(ev.id);
            setActiveEvent(detail);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo cargar el detalle del evento.');
        } finally {
            setDetailLoading(false);
        }
    };

    const handleSaveEvent = async (payload: CtfEventPayload, editingId?: string) => {
        if (editingId) {
            await adminUpdateEvent(editingId, payload);
        } else {
            await adminCreateEvent(payload);
        }
        await loadEvents();
    };

    const handleDeleteEvent = async (ev: CtfEventAdmin) => {
        if (!window.confirm(`¿Eliminar el evento "${ev.title}"? Esta acción no se puede deshacer.`)) {
            return;
        }
        await adminDeleteEvent(ev.id);
        await loadEvents();
    };

    const handleOpenParticipants = async (ev: CtfEventAdmin) => {
        setParticipantsEvent(ev);
        setParticipantsLoading(true);
        try {
            setParticipants(await adminGetEventParticipants(ev.id));
        } catch {
            setParticipants([]);
        } finally {
            setParticipantsLoading(false);
        }
    };

    const handleRemoveParticipant = async (userId: string) => {
        if (!participantsEvent) return;
        await adminRemoveEventParticipant(participantsEvent.id, userId);
        setParticipants((prev) => prev.filter((p) => p.user_id !== userId));
        await loadEvents();
    };

    const handleCopySecret = async (id: string, code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCodeId(id);
            setTimeout(() => setCopiedCodeId(null), 1600);
        } catch {
            /* ignore */
        }
    };

    // ── Event Arena Detail View ──
    if (activeEvent) {
        const st = STATUS_META[activeEvent.status];
        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => setActiveEvent(null)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#00ff41]/30 bg-black text-xs font-bold text-[#00ff41] hover:bg-[#00ff41]/10"
                    >
                        <ArrowLeft className="w-4 h-4" /> Volver a Eventos CTF
                    </button>

                    <div className="flex items-center gap-2">
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold uppercase ${st.className}`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dotClass}`} />
                            {st.label}
                        </span>
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold uppercase ${
                                activeEvent.visibility === 'PRIVATE'
                                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                                    : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                            }`}
                        >
                            {activeEvent.visibility === 'PRIVATE' ? (
                                <>
                                    <Lock className="w-3 h-3" /> Privado
                                </>
                            ) : (
                                <>
                                    <Globe className="w-3 h-3" /> Público
                                </>
                            )}
                        </span>
                    </div>
                </div>

                <div className="border border-[#00ff41]/25 rounded-2xl p-6 bg-[#0a0d14]/90 space-y-2">
                    <h2 className="text-xl font-black text-white">{activeEvent.title}</h2>
                    {activeEvent.description && (
                        <p className="text-sm text-gray-300">{activeEvent.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 pt-2 text-xs text-gray-400">
                        <span>Inicio: {fmtDateTime(activeEvent.starts_at)}</span>
                        <span>Término: {fmtDateTime(activeEvent.ends_at)}</span>
                        <span>Inscritos: {activeEvent.participants_count}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Event Challenges */}
                    <div className="lg:col-span-8 space-y-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                            Ejercicios del Evento ({activeEvent.challenges.length})
                        </h3>
                        {activeEvent.challenges.length === 0 ? (
                            <div className="border border-dashed border-white/15 rounded-2xl p-8 text-center text-xs text-gray-400">
                                {activeEvent.status === 'UPCOMING' && !isAdmin
                                    ? 'Los retos se desbloquearán automáticamente cuando inicie el evento.'
                                    : 'Este evento aún no tiene ejercicios asignados.'}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f17]/95 divide-y divide-white/[0.06] overflow-hidden">
                                {activeEvent.challenges.map((ch) => (
                                    <div
                                        key={ch.id}
                                        onClick={() => onOpenChallenge(ch)}
                                        className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-white/[0.03] cursor-pointer"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-white truncate">
                                                    {ch.title}
                                                </span>
                                                {ch.repository && ch.path && (
                                                    <Terminal className="w-3.5 h-3.5 text-[#00ff41]" />
                                                )}
                                            </div>
                                            <div className="text-[11px] text-gray-400 mt-0.5 uppercase">
                                                {ch.category} · {ch.difficulty} · +{ch.points} PTS
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {ch.is_solved ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> Resuelto
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-500/10 border border-blue-400/25 text-blue-300">
                                                    Pendiente
                                                </span>
                                            )}
                                            <ChevronRight className="w-4 h-4 text-gray-400" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Event Scoreboard */}
                    <div className="lg:col-span-4 space-y-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-[#00ff41]" /> Ranking del Evento
                        </h3>
                        <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f17]/95 divide-y divide-white/[0.06] overflow-hidden">
                            {activeEvent.scoreboard.length === 0 ? (
                                <p className="p-6 text-center text-xs text-gray-400">
                                    Sin participantes aún.
                                </p>
                            ) : (
                                activeEvent.scoreboard.map((row) => (
                                    <div
                                        key={row.user_id}
                                        className="flex items-center justify-between px-4 py-3 text-xs"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span className="font-mono font-bold text-gray-400 w-5">
                                                #{row.rank}
                                            </span>
                                            <span className="font-bold text-white">{row.username}</span>
                                        </div>
                                        <span className="font-black text-[#00ff41]">
                                            {row.score} PTS ({row.solved_count})
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header & Admin Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0a0a0a]/85 border border-[#00ff41]/25 rounded-2xl p-4">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar eventos por estado">
                    {(
                        [
                            { key: 'ALL', label: 'Todos' },
                            { key: 'LIVE', label: 'En curso' },
                            { key: 'UPCOMING', label: 'Próximos' },
                            { key: 'FINISHED', label: 'Finalizados' },
                        ] as { key: StatusFilter; label: string }[]
                    ).map((opt) => (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => setStatusFilter(opt.key)}
                            aria-pressed={statusFilter === opt.key}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                statusFilter === opt.key
                                    ? 'bg-[#00ff41] text-black'
                                    : 'bg-black border border-white/15 text-gray-300 hover:border-[#00ff41]/50'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {isAdmin && (
                    <button
                        type="button"
                        onClick={() => {
                            setEditingEvent(null);
                            setFormOpen(true);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85 shadow-[0_0_20px_rgba(0,255,65,0.25)]"
                    >
                        <Plus className="w-4 h-4" /> Crear evento CTF
                    </button>
                )}
            </div>

            {/* Events Content */}
            {loading ? (
                <div className="py-16 flex flex-col items-center gap-3 text-xs text-gray-400">
                    <Loader2 className="w-7 h-7 animate-spin text-[#00ff41]" />
                    <span>Cargando eventos CTF...</span>
                </div>
            ) : error ? (
                <div
                    role="alert"
                    className="border border-red-500/40 rounded-2xl p-8 text-center bg-red-950/10"
                >
                    <AlertTriangle className="w-9 h-9 mx-auto mb-2 text-red-400" />
                    <p className="text-sm font-bold text-white">{error}</p>
                    <button
                        type="button"
                        onClick={() => void loadEvents()}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#00ff41]/10 border border-[#00ff41] text-[#00ff41]"
                    >
                        <RefreshCw className="w-3.5 h-3.5" /> Reintentar
                    </button>
                </div>
            ) : visibleEvents.length === 0 ? (
                <div className="border border-dashed border-[#00ff41]/25 rounded-2xl p-12 text-center bg-[#0a0a0a]/60">
                    <CalendarClock className="w-10 h-10 mx-auto mb-3 text-[#00ff41]/70" />
                    <p className="text-lg font-bold text-white">No hay eventos en esta categoría</p>
                    <p className="text-xs text-gray-400 mt-1">
                        {isAdmin
                            ? 'Crea un evento CTF privado con código secreto de 6 caracteres o un torneo abierto.'
                            : 'Cuando EclipSec habilite un torneo o laboratorio privado aparecerá aquí.'}
                    </p>
                </div>
            ) : (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f17]/95 overflow-hidden divide-y divide-white/[0.06]">
                    {visibleEvents.map((ev) => {
                        const st = STATUS_META[ev.status];
                        const isPriv = ev.visibility === 'PRIVATE';
                        const adminEv = isAdmin ? (ev as CtfEventAdmin) : null;
                        const canEnter = isAdmin || (ev.is_registered && ev.status !== 'UPCOMING');
                        const canJoin = !ev.is_registered && ev.registration_status === 'OPEN' && ev.status !== 'FINISHED';

                        return (
                            <div
                                key={ev.id}
                                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                            >
                                <div className="space-y-2 min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-bold uppercase ${
                                                isPriv
                                                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                                                    : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                                            }`}
                                        >
                                            {isPriv ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                                            {isPriv ? 'Privado' : 'Público'}
                                        </span>

                                        <span
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-bold uppercase ${st.className}`}
                                        >
                                            <span className={`w-1.5 h-1.5 rounded-full ${st.dotClass}`} />
                                            {st.label}
                                        </span>

                                        <span className="text-[11px] text-gray-400 px-2 py-0.5 rounded bg-white/5">
                                            {REG_STATUS_LABEL[ev.registration_status]}
                                        </span>

                                        {ev.is_registered && (
                                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00ff41]">
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Inscrito
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="text-base font-black text-white">{ev.title}</h3>
                                        {ev.description && (
                                            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                                                {ev.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-gray-400">
                                        <span>Inscripción: {fmtDateTime(ev.registration_start)} — {fmtDateTime(ev.registration_end)}</span>
                                        <span>Evento: {fmtDateTime(ev.starts_at)} — {fmtDateTime(ev.ends_at)}</span>
                                        <span className="inline-flex items-center gap-1 text-slate-300">
                                            <Users className="w-3.5 h-3.5" />
                                            {ev.participants_count}
                                            {ev.max_participants ? `/${ev.max_participants}` : ''}
                                        </span>
                                        <span>{ev.challenges_count} retos</span>
                                    </div>

                                    {/* Admin secret join code strip */}
                                    {adminEv && adminEv.visibility === 'PRIVATE' && adminEv.join_code && (
                                        <div className="inline-flex items-center gap-2 pt-1">
                                            <span className="text-[11px] text-gray-400">Código secreto:</span>
                                            <code className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold tracking-[0.2em] text-xs">
                                                {adminEv.join_code}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() => handleCopySecret(adminEv.id, adminEv.join_code!)}
                                                className="text-gray-400 hover:text-[#00ff41]"
                                                title="Copiar código"
                                            >
                                                {copiedCodeId === adminEv.id ? (
                                                    <Check className="w-3.5 h-3.5 text-[#00ff41]" />
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {adminEv && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => void handleOpenParticipants(adminEv)}
                                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border border-white/15 bg-black text-gray-200 hover:border-[#00ff41]/50"
                                            >
                                                <Users className="w-3.5 h-3.5" /> Participantes
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingEvent(adminEv);
                                                    setFormOpen(true);
                                                }}
                                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border border-white/15 bg-black text-gray-200 hover:border-[#00ff41]/50"
                                            >
                                                <Pencil className="w-3.5 h-3.5" /> Editar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void handleDeleteEvent(adminEv)}
                                                aria-label={`Eliminar ${adminEv.title}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold border border-red-500/35 bg-red-950/20 text-red-400 hover:bg-red-900/30"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </>
                                    )}

                                    {canJoin && (
                                        <button
                                            type="button"
                                            disabled={joiningId === ev.id}
                                            onClick={() => void handleOpenJoin(ev)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85 disabled:opacity-50"
                                        >
                                            {isPriv ? <KeyRound className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                            {isPriv ? 'Unirse con código' : 'Inscribirme'}
                                        </button>
                                    )}

                                    {canEnter && (
                                        <button
                                            type="button"
                                            disabled={detailLoading}
                                            onClick={() => void handleEnterEvent(ev)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-[#00ff41]/50 bg-[#00ff41]/15 text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-all"
                                        >
                                            Entrar al evento <ChevronRight className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Join Private Event 6-Char Secret Code Modal */}
            {joinTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={() => setJoinTarget(null)}
                >
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Unirse a ${joinTarget.title}`}
                        onSubmit={handleJoinPrivateSubmit}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#0a0d14] border border-amber-400/50 rounded-2xl w-full max-w-sm p-6 text-white space-y-4 shadow-[0_0_40px_rgba(245,158,11,0.18)]"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-black flex items-center gap-2 text-amber-300">
                                <Lock className="w-4 h-4" /> Evento Privado
                            </h3>
                            <button
                                type="button"
                                onClick={() => setJoinTarget(null)}
                                className="text-gray-400 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                            Ingresa el código secreto de <strong>6 caracteres</strong> proporcionado por el administrador para inscribirte en <strong>{joinTarget.title}</strong>.
                        </p>
                        {joinError && (
                            <p role="alert" className="text-xs text-red-400 bg-red-950/30 border border-red-500/40 rounded-lg p-2.5">
                                {joinError}
                            </p>
                        )}
                        <input
                            type="text"
                            maxLength={6}
                            required
                            value={joinCodeInput}
                            onChange={(e) =>
                                setJoinCodeInput(
                                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
                                )
                            }
                            placeholder="XXXXXX"
                            aria-label="Código secreto de 6 caracteres"
                            className="w-full text-center px-4 py-3 rounded-xl bg-black border border-amber-400/40 text-lg font-mono font-black tracking-[0.35em] text-amber-300 uppercase focus:outline-none focus:border-amber-400"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setJoinTarget(null)}
                                className="px-4 py-2 rounded-xl text-xs font-bold border border-white/15 text-gray-300"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={joiningId === joinTarget.id}
                                className="px-4 py-2 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85 disabled:opacity-50"
                            >
                                Confirmar acceso
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Admin Participants Modal */}
            {participantsEvent && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={() => setParticipantsEvent(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Participantes de ${participantsEvent.title}`}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#0a0d14] border border-[#00ff41]/40 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 text-white space-y-4"
                    >
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div>
                                <h3 className="text-base font-black">Participantes Inscritos</h3>
                                <p className="text-xs text-gray-400">{participantsEvent.title}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setParticipantsEvent(null)}
                                className="text-gray-400 hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {participantsLoading ? (
                            <div className="py-8 flex justify-center">
                                <Loader2 className="w-6 h-6 animate-spin text-[#00ff41]" />
                            </div>
                        ) : participants.length === 0 ? (
                            <p className="py-8 text-center text-xs text-gray-400">
                                Aún no hay participantes inscritos en este evento.
                            </p>
                        ) : (
                            <div className="divide-y divide-white/10">
                                {participants.map((p) => (
                                    <div key={p.user_id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-white">{p.username}</div>
                                            <div className="text-gray-400">{p.email}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[#00ff41] font-bold">
                                                {p.score} PTS ({p.solved_count})
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => void handleRemoveParticipant(p.user_id)}
                                                className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-950/30"
                                                title="Remover participante"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Admin Event Creator/Editor Modal */}
            {isAdmin && (
                <EventFormModal
                    open={formOpen}
                    initialEvent={editingEvent}
                    allChallenges={allChallenges}
                    onClose={() => setFormOpen(false)}
                    onSave={handleSaveEvent}
                />
            )}
        </div>
    );
};
