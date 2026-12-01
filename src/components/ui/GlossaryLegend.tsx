import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { SERVICE_GLOSSARY_TERMS } from '../../config/glossary';

interface GlossaryLegendProps {
    defaultExpanded?: boolean;
}

const GlossaryLegend = ({ defaultExpanded = false }: GlossaryLegendProps) => {
    const [expanded, setExpanded] = useState(defaultExpanded);

    return (
        <section
            aria-label="Glosario de siglas y conceptos técnicos"
            className="rounded-xl border border-border bg-surface/70 overflow-hidden"
        >
            <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((prev) => !prev)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface transition-colors"
            >
                <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-primary shrink-0" />
                    <div>
                        <span className="text-sm font-semibold text-heading">
                            * Definiciones de siglas y conceptos técnicos
                        </span>
                        <span className="block text-xs text-text-muted mt-0.5">
                            Términos marcados con * en los servicios (Pentesting*, GRC*, RTO/RPO*,
                            DRP*, DevSecOps*, entre otros).
                        </span>
                    </div>
                </div>
                <ChevronDown
                    className={`w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 ${
                        expanded ? 'rotate-180 text-primary' : ''
                    }`}
                />
            </button>

            {expanded && (
                <div className="px-5 pb-5 pt-2 border-t border-border/70">
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {SERVICE_GLOSSARY_TERMS.map((item) => (
                            <div
                                key={item.term}
                                className="rounded-lg bg-background/70 border border-border/70 p-3.5"
                            >
                                <dt className="font-code text-xs font-bold text-primary">
                                    {item.term}
                                </dt>
                                <dd className="text-xs text-text-muted mt-1 leading-relaxed">
                                    {item.meaning}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
        </section>
    );
};

export default GlossaryLegend;
