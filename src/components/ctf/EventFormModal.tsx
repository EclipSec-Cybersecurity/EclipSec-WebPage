import React, { useState, useMemo, useEffect } from 'react';
import {
    X,
    Lock,
    Globe,
    Dices,
    Copy,
    Check,
    Loader2,
    AlertCircle,
    Search,
    CalendarClock,
} from 'lucide-react';
import type { BackendChallenge } from '../../services/challenges';
import type {
    CtfEventAdmin,
    CtfEventPayload,
    EventVisibility,
} from '../../services/events';

interface EventFormModalProps {
    open: boolean;
    initialEvent: CtfEventAdmin | null;
    allChallenges: BackendChallenge[];
    onClose: () => void;
    onSave: (payload: CtfEventPayload, editingId?: string) => Promise<void>;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const generateRandomCode = (): string => {
    let out = '';
    for (let i = 0; i < 6; i += 1) {
        out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
};

const toLocalInputValue = (isoOrDate: string | Date): string => {
    const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
        d.getHours()
    )}:${pad(d.getMinutes())}`;
};

const defaultSchedule = () => {
    const now = new Date();
    const regStart = new Date(now.getTime());
    const regEnd = new Date(now.getTime() + 48 * 3600 * 1000);
    const startsAt = new Date(now.getTime() + 2 * 3600 * 1000);
    const endsAt = new Date(now.getTime() + 6 * 3600 * 1000);
    return {
        regStart: toLocalInputValue(regStart),
        regEnd: toLocalInputValue(regEnd),
        startsAt: toLocalInputValue(startsAt),
        endsAt: toLocalInputValue(endsAt),
    };
};

export const EventFormModal: React.FC<EventFormModalProps> = ({
    open,
    initialEvent,
    allChallenges,
    onClose,
    onSave,
}) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<EventVisibility>('PRIVATE');
    const [joinCode, setJoinCode] = useState(generateRandomCode);
    const [registrationStart, setRegistrationStart] = useState('');
    const [registrationEnd, setRegistrationEnd] = useState('');
    const [startsAt, setStartsAt] = useState('');
    const [endsAt, setEndsAt] = useState('');
    const [maxParticipants, setMaxParticipants] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [challengeFilter, setChallengeFilter] = useState('');
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        setError('');
        setChallengeFilter('');
        if (initialEvent) {
            setTitle(initialEvent.title);
            setDescription(initialEvent.description || '');
            setVisibility(initialEvent.visibility);
            setJoinCode(initialEvent.join_code || generateRandomCode());
            setRegistrationStart(toLocalInputValue(initialEvent.registration_start));
            setRegistrationEnd(toLocalInputValue(initialEvent.registration_end));
            setStartsAt(toLocalInputValue(initialEvent.starts_at));
            setEndsAt(toLocalInputValue(initialEvent.ends_at));
            setMaxParticipants(
                initialEvent.max_participants ? String(initialEvent.max_participants) : ''
            );
            setIsActive(initialEvent.is_active);
            setSelectedIds(initialEvent.challenge_ids || []);
        } else {
            const def = defaultSchedule();
            setTitle('');
            setDescription('');
            setVisibility('PRIVATE');
            setJoinCode(generateRandomCode());
            setRegistrationStart(def.regStart);
            setRegistrationEnd(def.regEnd);
            setStartsAt(def.startsAt);
            setEndsAt(def.endsAt);
            setMaxParticipants('');
            setIsActive(true);
            setSelectedIds([]);
        }
    }, [open, initialEvent]);

    const filteredChallenges = useMemo(() => {
        const q = challengeFilter.trim().toLowerCase();
        if (!q) return allChallenges;
        return allChallenges.filter(
            (ch) =>
                ch.title.toLowerCase().includes(q) ||
                ch.category.toLowerCase().includes(q) ||
                ch.slug.toLowerCase().includes(q)
        );
    }, [allChallenges, challengeFilter]);

    if (!open) return null;

    const toggleChallenge = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(joinCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            /* ignore clipboard errors */
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (title.trim().length < 3) {
            setError('El título debe tener al menos 3 caracteres.');
            return;
        }
        if (visibility === 'PRIVATE' && !/^[A-Z0-9]{6}$/.test(joinCode.trim().toUpperCase())) {
            setError('El código secreto debe tener exactamente 6 caracteres alfanuméricos.');
            return;
        }

        const regS = new Date(registrationStart);
        const regE = new Date(registrationEnd);
        const evS = new Date(startsAt);
        const evE = new Date(endsAt);

        if ([regS, regE, evS, evE].some((d) => Number.isNaN(d.getTime()))) {
            setError('Completa todas las fechas y horas de inscripción y del evento.');
            return;
        }
        if (regS >= regE) {
            setError('El cierre de inscripciones debe ser posterior al inicio de inscripciones.');
            return;
        }
        if (evS >= evE) {
            setError('La fecha/hora de término del evento debe ser posterior al inicio.');
            return;
        }

        const parsedMax = maxParticipants.trim() ? Number(maxParticipants) : null;
        if (parsedMax !== null && (!Number.isInteger(parsedMax) || parsedMax < 1)) {
            setError('El cupo máximo debe ser un número entero mayor a 0.');
            return;
        }

        const payload: CtfEventPayload = {
            title: title.trim(),
            description: description.trim(),
            visibility,
            join_code: visibility === 'PRIVATE' ? joinCode.trim().toUpperCase() : null,
            registration_start: regS.toISOString(),
            registration_end: regE.toISOString(),
            starts_at: evS.toISOString(),
            ends_at: evE.toISOString(),
            max_participants: parsedMax,
            challenge_ids: selectedIds,
            is_active: isActive,
        };

        setSaving(true);
        try {
            await onSave(payload, initialEvent?.id);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo guardar el evento.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={initialEvent ? 'Editar evento CTF' : 'Crear evento CTF'}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0a0d14] border border-[#00ff41]/50 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 text-white shadow-[0_0_50px_rgba(0,255,65,0.18)]"
            >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                        <CalendarClock className="w-5 h-5 text-[#00ff41]" />
                        <h3 className="text-lg font-black tracking-wide">
                            {initialEvent ? 'Editar Evento CTF' : 'Crear Nuevo Evento CTF'}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar modal"
                        className="text-gray-400 hover:text-white p-1"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                    {error && (
                        <div
                            role="alert"
                            className="flex items-start gap-2.5 p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-xs text-red-300"
                        >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Title & Description */}
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                Nombre del evento
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Ej. Desafío Privado UCN Red Team 2026"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-white/15 text-sm text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                Descripción
                            </label>
                            <textarea
                                rows={2}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Reglas, público objetivo o temática de la competencia..."
                                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/15 text-sm text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                    </div>

                    {/* Visibility + 6-char Secret Join Code */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                        <div>
                            <span className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                                Visibilidad del evento
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setVisibility('PRIVATE')}
                                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
                                        visibility === 'PRIVATE'
                                            ? 'bg-amber-500/15 border-amber-400 text-amber-300'
                                            : 'bg-black border-white/10 text-gray-400 hover:text-white'
                                    }`}
                                >
                                    <Lock className="w-3.5 h-3.5" /> Privado
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setVisibility('PUBLIC')}
                                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
                                        visibility === 'PUBLIC'
                                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                                            : 'bg-black border-white/10 text-gray-400 hover:text-white'
                                    }`}
                                >
                                    <Globe className="w-3.5 h-3.5" /> Público
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                                Código secreto (6 caracteres)
                            </label>
                            {visibility === 'PRIVATE' ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={joinCode}
                                        onChange={(e) =>
                                            setJoinCode(
                                                e.target.value
                                                    .toUpperCase()
                                                    .replace(/[^A-Z0-9]/g, '')
                                                    .slice(0, 6)
                                            )
                                        }
                                        placeholder="A1B2C3"
                                        className="flex-1 px-3 py-2 rounded-lg bg-black border border-amber-400/40 text-sm font-mono font-bold tracking-[0.25em] text-amber-300 uppercase focus:outline-none focus:border-amber-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setJoinCode(generateRandomCode())}
                                        title="Generar código aleatorio"
                                        className="p-2 rounded-lg bg-black border border-white/15 text-gray-300 hover:text-[#00ff41] hover:border-[#00ff41]/50"
                                    >
                                        <Dices className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCopyCode}
                                        title="Copiar código"
                                        className="p-2 rounded-lg bg-black border border-white/15 text-gray-300 hover:text-[#00ff41] hover:border-[#00ff41]/50"
                                    >
                                        {copied ? (
                                            <Check className="w-4 h-4 text-[#00ff41]" />
                                        ) : (
                                            <Copy className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400 py-2">
                                    Evento abierto: cualquier usuario autenticado puede inscribirse sin código.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Schedule Windows (with hours) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                                Inicio de inscripciones
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={registrationStart}
                                onChange={(e) => setRegistrationStart(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                                Cierre de inscripciones
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={registrationEnd}
                                onChange={(e) => setRegistrationEnd(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                                Inicio del evento (fecha y hora)
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={startsAt}
                                onChange={(e) => setStartsAt(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                                Término del evento (fecha y hora)
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={endsAt}
                                onChange={(e) => setEndsAt(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                    </div>

                    {/* Max participants & Active toggle */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                                Cupo máximo (opcional)
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={5000}
                                value={maxParticipants}
                                onChange={(e) => setMaxParticipants(e.target.value)}
                                placeholder="Sin límite"
                                className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                            />
                        </div>
                        <label className="inline-flex items-center gap-2.5 text-xs text-gray-300 cursor-pointer pt-4">
                            <input
                                type="checkbox"
                                checked={isActive}
                                onChange={(e) => setIsActive(e.target.checked)}
                                className="w-4 h-4 accent-[#00ff41]"
                            />
                            <span>Evento activo y visible para los participantes</span>
                        </label>
                    </div>

                    {/* Challenge Picker */}
                    <div className="border border-white/10 rounded-xl p-4 bg-black/50 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                                Retos asignados ({selectedIds.length} seleccionados)
                            </span>
                            <div className="relative w-full sm:w-56">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    value={challengeFilter}
                                    onChange={(e) => setChallengeFilter(e.target.value)}
                                    placeholder="Filtrar retos..."
                                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#050505] border border-white/15 text-xs text-white focus:outline-none focus:border-[#00ff41]"
                                />
                            </div>
                        </div>

                        <div className="max-h-48 overflow-y-auto divide-y divide-white/5 pr-1">
                            {filteredChallenges.length === 0 ? (
                                <p className="text-xs text-gray-500 py-4 text-center">
                                    No hay retos que coincidan.
                                </p>
                            ) : (
                                filteredChallenges.map((ch) => {
                                    const checked = selectedIds.includes(ch.id);
                                    return (
                                        <label
                                            key={ch.id}
                                            className="flex items-center justify-between gap-3 py-2 px-2 hover:bg-white/[0.03] rounded-lg cursor-pointer text-xs"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleChallenge(ch.id)}
                                                    className="accent-[#00ff41]"
                                                />
                                                <span className="truncate font-semibold text-white">
                                                    {ch.title}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0 text-[10px]">
                                                <span className="uppercase px-2 py-0.5 rounded bg-white/5 text-gray-300">
                                                    {ch.category}
                                                </span>
                                                <span className="text-[#00ff41] font-bold">
                                                    {ch.points} PTS
                                                </span>
                                            </div>
                                        </label>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-xs font-bold border border-white/15 text-gray-300 hover:text-white"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black bg-[#00ff41] text-black hover:bg-[#00ff41]/85 disabled:opacity-50"
                        >
                            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            {initialEvent ? 'Guardar cambios' : 'Crear evento CTF'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
