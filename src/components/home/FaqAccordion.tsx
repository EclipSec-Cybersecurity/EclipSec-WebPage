import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export interface FaqItem {
    id: string;
    question: string;
    answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
    {
        id: 'modality',
        question: '¿En qué modalidades trabajan los proyectos?',
        answer:
            'Operamos en modalidad remota en todo Chile y de forma presencial o mixta según la ubicación y requerimientos del servicio. La modalidad se coordina previamente al definir el alcance.',
    },
    {
        id: 'scope',
        question: '¿Cómo se define el alcance de cada servicio?',
        answer:
            'Todo servicio parte de un levantamiento de necesidades donde acordamos activos, objetivos, plazos y entregables concretos. Nunca prometemos seguridad absoluta ni certificaciones automáticas, sino trabajo técnico verificable.',
    },
    {
        id: 'quotes',
        question: '¿Las estimaciones del cotizador son precios finales?',
        answer:
            'Los montos mostrados en el cotizador son referenciales y se ajustan según el tamaño de la organización y la complejidad estimada. La cotización definitiva se emite tras una evaluación técnica y comercial de EclipSec.',
    },
    {
        id: 'confidentiality',
        question: '¿Cómo resguardan la confidencialidad de nuestra información?',
        answer:
            'Tratamos la información compartida bajo estricta reserva y acuerdos de confidencialidad (NDA). No solicitamos credenciales productivas innecesarias ni exponemos hallazgos fuera de los canales autorizados.',
    },
    {
        id: 'authorization',
        question: '¿Qué requisitos piden para realizar pruebas de seguridad ofensiva?',
        answer:
            'Cualquier diagnóstico técnico intrusivo, pentesting o simulación de phishing se ejecuta únicamente bajo autorización formal y por escrito del titular o representante legal de la infraestructura evaluada.',
    },
    {
        id: 'smb',
        question: '¿Trabajan con emprendimientos y pequeñas empresas?',
        answer:
            'Sí. Nuestro catálogo y el cotizador consideran ajustes para equipos de 1–10 y 11–50 usuarios, permitiendo partir con diagnósticos acotados, respaldos o desarrollo web seguro sin sobredimensionar el proyecto.',
    },
];

const FaqAccordion = () => {
    const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

    const toggleItem = (id: string) => {
        setOpenId((prev) => (prev === id ? null : id));
    };

    return (
        <div className="divide-y divide-border border border-border rounded-2xl bg-surface/60 overflow-hidden">
            {FAQ_ITEMS.map((item, index) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-button-${item.id}`;

                return (
                    <div key={item.id}>
                        <button
                            id={buttonId}
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleItem(item.id)}
                            className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-surface transition-colors"
                        >
                            <div className="flex items-baseline gap-3.5">
                                <span className="font-code text-xs text-primary font-semibold shrink-0">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="text-base font-semibold text-heading">
                                    {item.question}
                                </span>
                            </div>
                            <ChevronDown
                                className={`w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180 text-primary' : ''
                                }`}
                            />
                        </button>

                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    id={panelId}
                                    role="region"
                                    aria-labelledby={buttonId}
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22 }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-6 pb-5 pl-14 text-sm text-text-muted leading-relaxed">
                                        {item.answer}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
};

export default FaqAccordion;
