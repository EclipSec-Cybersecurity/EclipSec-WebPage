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
    Sparkles,
    Shuffle,
    Layers,
} from 'lucide-react';
import {
    CTF_EVENT_PRESETS,
    selectChallengesByCriteria,
    summarizeChallenges,
    type CtfEventPreset,
    type PresetDifficultyMode,
} from '../../config/ctfEventPresets';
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

const DIFFICULTY_MODE_OPTIONS: { key: PresetDifficultyMode; label: string }[] = [
    { key: 'EASY', label: 'Fácil' },
    { key: 'MEDIUM', label: 'Media' },
    { key: 'HARD', label: 'Difícil' },
    { key: 'MIXED', label: 'Mixto' },
];

const QUICK_COUNTS = [4, 6, 8, 10];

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

const defaultSchedule = (durationHours = 4) => {
    const now = new Date();
    const regStart = new Date(now.getTime());
    const startsAt = new Date(now.getTime() + 2 * 3600 * 1000);
    const endsAt = new Date(startsAt.getTime() + durationHours * 3600 * 1000);
    const regEnd = new Date(endsAt.getTime());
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

    // Preset & automatic challenge builder state
    const [activePresetId, setActivePresetId] = useState<CtfEventPreset['id'] | null>(null);
    const [builderMode, setBuilderMode] = useState<PresetDifficultyMode>('MIXED');
    const [builderCountInput, setBuilderCountInput] = useState<string>('6');
    const [builderCategories, setBuilderCategories] = useState<string[]>([]);
    const [selectionNote, setSelectionNote] = useState<string>('');

    const builderCount = Math.max(1, parseInt(builderCountInput, 10) || 1);

    const [challengeFilter, setChallengeFilter] = useState('');
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    const availableCategories = useMemo(() => {
        const set = new Set<string>();
        allChallenges.forEach((ch) => set.add(ch.category.toLowerCase()));
        return [...set].sort();
    }, [allChallenges]);

    const presetAvailability = useMemo(() => {
        const map: Record<PresetDifficultyMode, number> = {
            EASY: 0,
            MEDIUM: 0,
            HARD: 0,
            MIXED: allChallenges.length,
        };
        allChallenges.forEach((ch) => {
            const d = ch.difficulty.toUpperCase();
            if (d === 'EASY') map.EASY += 1;
            else if (d === 'MEDIUM') map.MEDIUM += 1;
            else if (d === 'HARD' || d === 'INSANE') map.HARD += 1;
        });
        return map;
    }, [allChallenges]);

    const selectionSummary = useMemo(
        () => summarizeChallenges(allChallenges, selectedIds),
        [allChallenges, selectedIds]
    );

    useEffect(() => {
        if (!open) return;
        setError('');
        setSelectionNote('');
        setChallengeFilter('');
        setBuilderCategories([]);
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
            setActivePresetId(null);
            setBuilderMode('MIXED');
            setBuilderCountInput(String(Math.max(1, initialEvent.challenge_ids?.length || 6)));
        } else {
            const def = defaultSchedule(4);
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
            setActivePresetId(null);
            setBuilderMode('MIXED');
            setBuilderCountInput(String(Math.min(6, Math.max(1, allChallenges.length || 6))));
        }
    }, [open, initialEvent, allChallenges.length]);

    const filteredChallenges = useMemo(() => {
        const q = challengeFilter.trim().toLowerCase();
        if (!q) return allChallenges;
        return allChallenges.filter(
            (ch) =>
                ch.title.toLowerCase().includes(q) ||
                ch.category.toLowerCase().includes(q) ||
                ch.slug.toLowerCase().includes(q) ||
                ch.difficulty.toLowerCase().includes(q)
        );
    }, [allChallenges, challengeFilter]);

    if (!open) return null;

    const runAutoSelection = (
        mode: PresetDifficultyMode,
        count: number,
        categories: string[],
        shuffle: boolean
    ) => {
        const result = selectChallengesByCriteria(allChallenges, {
            mode,
            count,
            categories,
            shuffle,
        });
        setSelectedIds(result.selectedIds);
        if (result.availableCount === 0) {
            setSelectionNote(
                'No hay ejercicios disponibles en el catálogo con esa dificultad/categoría.'
            );
        } else if (result.shortfall > 0) {
            setSelectionNote(
                `Solo existen ${result.availableCount} retos que cumplen este criterio; se seleccionaron todos los disponibles.`
            );
        } else {
            setSelectionNote('');
        }
    };

    const handleApplyPreset = (preset: CtfEventPreset) => {
        setActivePresetId(preset.id);
        setBuilderMode(preset.mode);
        setBuilderCountInput(String(preset.defaultChallengeCount));
        setBuilderCategories([]);

        setTitle(preset.defaultTitle);
        setDescription(preset.defaultDescription);
        setVisibility(preset.defaultVisibility);
        setMaxParticipants(String(preset.defaultMaxParticipants));

        const baseStart = startsAt ? new Date(startsAt) : new Date(Date.now() + 2 * 3600 * 1000);
        const validStart = Number.isNaN(baseStart.getTime())
            ? new Date(Date.now() + 2 * 3600 * 1000)
            : baseStart;
        const computedEnd = new Date(
            validStart.getTime() + preset.defaultDurationHours * 3600 * 1000
        );
        setStartsAt(toLocalInputValue(validStart));
        setEndsAt(toLocalInputValue(computedEnd));

        if (!registrationEnd) {
            setRegistrationEnd(toLocalInputValue(computedEnd));
        }

        runAutoSelection(preset.mode, preset.defaultChallengeCount, [], false);
    };

    const toggleBuilderCategory = (cat: string) => {
        setBuilderCategories((prev) =>
            prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
        );
    };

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
                className="bg-[#0a0d14] border border-[#00ff41]/50 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 text-white shadow-[0_0_50px_rgba(0,255,65,0.18)]"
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

                    {/* Preset Quick-Start Builder */}
                    <section
                        aria-label="Presets de evento por dificultad"
                        className="p-4 rounded-xl bg-white/[0.02] border border-[#00ff41]/25 space-y-3"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#00ff41]" />
                                <span className="text-xs font-black uppercase tracking-wider text-white">
                                    Presets rápidos por dificultad
                                </span>
                            </div>
                            <span className="text-[11px] text-gray-400">
                                Autocompleta título, reglas, duración, cupo y selección balanceada de retos
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            {CTF_EVENT_PRESETS.map((preset) => {
                                const active = activePresetId === preset.id;
                                const avail = presetAvailability[preset.mode];
                                return (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() => handleApplyPreset(preset)}
                                        aria-pressed={active}
                                        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                                            active
                                                ? 'bg-white/[0.06] shadow-[0_0_18px_rgba(0,255,65,0.14)]'
                                                : 'bg-black/60 border-white/10 hover:border-white/30'
                                        }`}
                                        style={
                                            active ? { borderColor: preset.accentColor } : undefined
                                        }
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-1.5">
                                                <span
                                                    className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded"
                                                    style={{
                                                        color: preset.accentColor,
                                                        backgroundColor: `${preset.accentColor}18`,
                                                    }}
                                                >
                                                    {preset.badge}
                                                </span>
                                                <span className="text-[10px] text-gray-400 font-mono">
                                                    {preset.defaultDurationHours}h
                                                </span>
                                            </div>
                                            <div className="text-xs font-bold text-white mt-2">
                                                {preset.label}
                                            </div>
                                            <p className="text-[11px] text-gray-400 mt-1 leading-snug line-clamp-2">
                                                {preset.summary}
                                            </p>
                                        </div>

                                        <div className="text-[10px] text-gray-300 pt-1.5 border-t border-white/10 flex items-center justify-between">
                                            <span>{preset.defaultChallengeCount} retos</span>
                                            <span className="text-gray-400">
                                                {avail} disp. · {preset.defaultMaxParticipants} cupos
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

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
                                Descripción y detalles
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

                    {/* Custom Difficulty + Quantity Challenge Generator */}
                    <div className="border border-white/10 rounded-xl p-4 bg-black/60 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                            <div className="flex items-center gap-2">
                                <Layers className="w-4 h-4 text-[#00ff41]" />
                                <span className="text-xs font-black uppercase tracking-wider text-white">
                                    Generador de ejercicios por dificultad y cantidad
                                </span>
                            </div>
                            <span className="text-xs font-bold text-[#00ff41]">
                                {selectionSummary.count} ejercicios · {selectionSummary.totalPoints} PTS
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                            <div className="md:col-span-5">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                    Dificultad de ejercicios
                                </span>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {DIFFICULTY_MODE_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            onClick={() => setBuilderMode(opt.key)}
                                            aria-pressed={builderMode === opt.key}
                                            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                                                builderMode === opt.key
                                                    ? 'bg-[#00ff41] text-black border-[#00ff41]'
                                                    : 'bg-black border-white/15 text-gray-300 hover:border-white/35'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="md:col-span-4">
                                <label
                                    htmlFor="event-challenge-count"
                                    className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5"
                                >
                                    Cantidad de ejercicios
                                </label>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        id="event-challenge-count"
                                        type="number"
                                        min={1}
                                        max={Math.max(20, allChallenges.length)}
                                        value={builderCountInput}
                                        onChange={(e) => setBuilderCountInput(e.target.value)}
                                        onBlur={() => setBuilderCountInput(String(builderCount))}
                                        className="w-16 px-2.5 py-1.5 rounded-lg bg-black border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-[#00ff41]"
                                    />
                                    {QUICK_COUNTS.map((n) => (
                                        <button
                                            key={n}
                                            type="button"
                                            onClick={() => setBuilderCountInput(String(n))}
                                            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border ${
                                                builderCount === n
                                                    ? 'border-[#00ff41] text-[#00ff41] bg-[#00ff41]/10'
                                                    : 'border-white/10 text-gray-400 hover:text-white'
                                            }`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="md:col-span-3 flex items-center gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() =>
                                        runAutoSelection(
                                            builderMode,
                                            builderCount,
                                            builderCategories,
                                            false
                                        )
                                    }
                                    className="flex-1 px-3 py-1.5 rounded-lg text-xs font-black bg-[#00ff41]/15 border border-[#00ff41]/60 text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-colors"
                                >
                                    Aplicar selección
                                </button>
                                <button
                                    type="button"
                                    title="Re-mezclar selección aleatoria"
                                    aria-label="Re-mezclar ejercicios"
                                    onClick={() =>
                                        runAutoSelection(
                                            builderMode,
                                            builderCount,
                                            builderCategories,
                                            true
                                        )
                                    }
                                    className="p-1.5 rounded-lg border border-white/15 bg-black text-gray-300 hover:text-[#00ff41] hover:border-[#00ff41]/50"
                                >
                                    <Shuffle className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Optional category filter chips */}
                        {availableCategories.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] uppercase tracking-wider text-gray-400 mr-1">
                                    Categorías:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setBuilderCategories([])}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                                        builderCategories.length === 0
                                            ? 'bg-[#00ff41]/15 border-[#00ff41]/50 text-[#00ff41]'
                                            : 'border-white/10 text-gray-400 hover:text-white'
                                    }`}
                                >
                                    Todas
                                </button>
                                {availableCategories.map((cat) => {
                                    const active = builderCategories.includes(cat);
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => toggleBuilderCategory(cat)}
                                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                                                active
                                                    ? 'bg-[#00ff41]/15 border-[#00ff41]/50 text-[#00ff41]'
                                                    : 'border-white/10 text-gray-400 hover:text-white'
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {selectionNote && (
                            <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-1.5">
                                {selectionNote}
                            </p>
                        )}

                        {/* Live Breakdown Bar */}
                        {selectionSummary.count > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-300 bg-white/[0.02] border border-white/10 rounded-lg px-3 py-2">
                                <span className="text-emerald-400 font-semibold">
                                    Fácil: {selectionSummary.byDifficulty.EASY}
                                </span>
                                <span className="text-gray-600">·</span>
                                <span className="text-yellow-400 font-semibold">
                                    Media: {selectionSummary.byDifficulty.MEDIUM}
                                </span>
                                <span className="text-gray-600">·</span>
                                <span className="text-red-400 font-semibold">
                                    Difícil:{' '}
                                    {selectionSummary.byDifficulty.HARD +
                                        selectionSummary.byDifficulty.INSANE}
                                </span>
                                {Object.keys(selectionSummary.byCategory).length > 0 && (
                                    <>
                                        <span className="text-gray-600">|</span>
                                        <span className="text-gray-400 uppercase">
                                            {Object.entries(selectionSummary.byCategory)
                                                .map(([k, v]) => `${k}: ${v}`)
                                                .join(' · ')}
                                        </span>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Manual fine-tuning challenge list */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                Ajuste manual ({selectedIds.length} seleccionados)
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

                        <div className="max-h-44 overflow-y-auto divide-y divide-white/5 pr-1">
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
                                                <span className="uppercase px-2 py-0.5 rounded bg-white/5 text-gray-400">
                                                    {ch.difficulty}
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
