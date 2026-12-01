import { useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';

interface QuoteUserGuideModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const GUIDE_SECTIONS = [
    {
        order: '01',
        title: 'Selección de categoría y servicios',
        description:
            'Elige tu área principal en el Paso 1 y marca uno o más servicios en el Paso 2. Puedes usar las pestañas superiores o la vista "Todos" para combinar servicios de distintas áreas en una misma estimación.',
    },
    {
        order: '02',
        title: 'Ajuste por tamaño y complejidad',
        description:
            'Los precios base del catálogo toman como referencia organizaciones de 51 a 100 usuarios. En el Paso 3, el sistema ajusta la referencia para equipos de 1–10 o 11–50 usuarios y considera el nivel de complejidad (Básica, Intermedia o Avanzada).',
    },
    {
        order: '03',
        title: 'Organizaciones de más de 100 usuarios',
        description:
            'Si seleccionas "Más de 100 usuarios", no se emite un precio cerrado automático: habilitamos una solicitud de evaluación personalizada para dimensionar activos, sedes y sistemas junto a nuestro equipo.',
    },
    {
        order: '04',
        title: 'Valores referenciales, "Desde $X" e IVA',
        description:
            'El Paso 4 muestra el subtotal referencial ajustado y el IVA (19%) aplicable en Chile. Servicios complejos como Pentesting web avanzado o modalidades presenciales se muestran con base mínima ("Desde $X") para revisión técnica.',
    },
    {
        order: '05',
        title: 'Solicitud formal y confidencialidad',
        description:
            'En el Paso 5 puedes enviar tu requerimiento con tus datos de contacto o copiar el resumen estructurado. Esta herramienta entrega una referencia comercial y no constituye contratación automática ni reemplaza una evaluación técnica.',
    },
];

const QuoteUserGuideModal = ({ isOpen, onClose }: QuoteUserGuideModalProps) => {
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="quote-user-guide-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-surface border border-border rounded-2xl p-6 md:p-8 shadow-2xl space-y-6"
            >
                <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                    <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-code uppercase tracking-wider text-primary font-semibold">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Guía de usuario</span>
                        </span>
                        <h2
                            id="quote-user-guide-title"
                            className="text-xl md:text-2xl font-bold text-heading"
                        >
                            Cómo usar el cotizador de EclipSec
                        </h2>
                    </div>
                    <button
                        type="button"
                        aria-label="Cerrar guía de usuario"
                        onClick={onClose}
                        className="p-1.5 rounded-lg border border-border bg-background text-text-muted hover:text-heading hover:border-primary/50 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <ol className="space-y-4">
                    {GUIDE_SECTIONS.map((item) => (
                        <li
                            key={item.order}
                            className="p-4 rounded-xl bg-background/70 border border-border/80 flex items-start gap-3.5"
                        >
                            <span className="font-code text-xs font-bold text-primary px-2 py-1 rounded bg-surface border border-border shrink-0">
                                {item.order}
                            </span>
                            <div className="space-y-1">
                                <h3 className="text-sm font-bold text-heading">{item.title}</h3>
                                <p className="text-xs text-text-muted leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="flex justify-end pt-2 border-t border-border">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-background bg-primary hover:bg-primary-hover transition-colors"
                    >
                        Entendido
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuoteUserGuideModal;
