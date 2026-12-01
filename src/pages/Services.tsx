import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calculator, ChevronDown, Info } from 'lucide-react';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    QUOTE_TAX_CONFIG,
    formatCLP,
    getServicesByCategory,
} from '../config/quoteCatalog';
import { hasGlossaryTerm } from '../config/glossary';
import { NAV_ROUTES } from '../config/site';
import GlossaryLegend from '../components/ui/GlossaryLegend';
import type { QuoteCategoryId } from '../types/quote';

const Services = () => {
    const location = useLocation();
    const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
        if (!location.hash) return {};
        const targetId = location.hash.replace('#', '');
        const matchedCategory = QUOTE_CATEGORIES.find((c) => c.id === targetId);
        const matchedService = QUOTE_SERVICES.find((s) => s.id === targetId);
        const catToOpen = matchedCategory?.id ?? matchedService?.categoryId;
        return catToOpen ? { [catToOpen]: true } : {};
    });

    useEffect(() => {
        if (location.hash) {
            const targetId = location.hash.replace('#', '');
            setTimeout(() => {
                document.getElementById(targetId)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }, 120);
        }
    }, [location.hash]);

    const toggleCategory = (categoryId: QuoteCategoryId) => {
        setOpenCategories((prev) => ({
            ...prev,
            [categoryId]: !prev[categoryId],
        }));
    };

    const expandAll = () => {
        const next: Record<string, boolean> = {};
        for (const c of QUOTE_CATEGORIES) next[c.id] = true;
        setOpenCategories(next);
    };

    const collapseAll = () => {
        setOpenCategories({});
    };

    const allExpanded = QUOTE_CATEGORIES.every((c) => Boolean(openCategories[c.id]));

    return (
        <div className="container mx-auto px-4 pt-24 pb-16 md:pt-28 md:pb-24">
            <div className="max-w-6xl mx-auto space-y-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-8"
                >
                    <div className="max-w-3xl space-y-3">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Catálogo unificado · {QUOTE_SERVICES.length} servicios en 5 líneas
                        </span>
                        <h1 className="text-3xl md:text-5xl font-bold text-heading tracking-tight">
                            Servicios y Valores Referenciales
                        </h1>
                        <p className="text-base md:text-lg text-text-muted leading-relaxed">
                            Despliega cada línea de negocio para explorar los servicios y valores
                            netos referenciales sincronizados con nuestro cotizador. Los montos base
                            toman como referencia organizaciones de 51 a 100 usuarios y se ajustan
                            según tamaño y alcance en la estimación interactiva.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={allExpanded ? collapseAll : expandAll}
                            className="px-4 py-3 rounded-lg text-xs font-semibold border border-border bg-surface text-heading hover:border-primary/50 transition-colors"
                        >
                            {allExpanded ? 'Contraer categorías' : 'Desplegar todas'}
                        </button>
                        <Link
                            to={NAV_ROUTES.quote}
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-bold text-background bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                        >
                            <Calculator className="w-4 h-4" />
                            <span>Abrir cotizador interactivo</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.div>

                {/* Collapsible Business Lines */}
                <div className="space-y-4">
                    {QUOTE_CATEGORIES.map((category) => {
                        const services = getServicesByCategory(category.id);
                        const minBasePrice = Math.min(...services.map((s) => s.basePrice));
                        const isOpen = Boolean(openCategories[category.id]);
                        const panelId = `services-panel-${category.id}`;

                        return (
                            <section
                                key={category.id}
                                id={category.id}
                                aria-labelledby={`category-heading-${category.id}`}
                                className="rounded-2xl border border-border bg-surface/65 overflow-hidden transition-colors hover:border-primary/40"
                            >
                                <div className="h-0.5 w-full bg-gradient-to-r from-primary/70 via-accent/30 to-transparent" />

                                <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        onClick={() => toggleCategory(category.id)}
                                        className="flex-1 text-left flex items-start md:items-center justify-between gap-4 group"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span className="font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-background border border-border text-primary">
                                                    {category.order}
                                                </span>
                                                <span className="text-xs font-code text-text-muted">
                                                    {services.length} servicios · Desde{' '}
                                                    {formatCLP(minBasePrice)} CLP
                                                </span>
                                            </div>
                                            <h2
                                                id={`category-heading-${category.id}`}
                                                className="text-xl md:text-2xl font-bold text-heading group-hover:text-primary transition-colors"
                                            >
                                                {category.name}
                                                {hasGlossaryTerm(category.name) ? '*' : ''}
                                            </h2>
                                            <p className="text-sm text-text-muted leading-relaxed max-w-2xl">
                                                {category.description}
                                            </p>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 transition-colors ${
                                                isOpen
                                                    ? 'bg-primary text-background border-primary'
                                                    : 'bg-background border-border text-heading group-hover:border-primary/60'
                                            }`}
                                        >
                                            <span>{isOpen ? 'Ocultar' : 'Ver servicios'}</span>
                                            <ChevronDown
                                                className={`w-4 h-4 transition-transform duration-200 ${
                                                    isOpen ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </span>
                                    </button>

                                    <Link
                                        to={`${NAV_ROUTES.quote}?categoria=${category.id}`}
                                        className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border border-primary/40 bg-primary/10 text-heading hover:bg-primary hover:text-background transition-colors"
                                    >
                                        <span>Cotizar línea</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            id={panelId}
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.22 }}
                                            className="overflow-hidden border-t border-border/70 bg-background/40"
                                        >
                                            <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {services.map((service) => {
                                                    const priceText =
                                                        service.pricingType === 'from'
                                                            ? `Desde ${formatCLP(service.basePrice)}`
                                                            : formatCLP(service.basePrice);
                                                    const showAsterisk =
                                                        hasGlossaryTerm(service.name) ||
                                                        hasGlossaryTerm(service.description);

                                                    return (
                                                        <article
                                                            key={service.id}
                                                            id={service.id}
                                                            className="group relative bg-surface/90 border border-border rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-primary/50 transition-colors overflow-hidden"
                                                        >
                                                            <div className="absolute top-0 left-0 h-0.5 w-10 bg-primary/60 group-hover:w-full group-hover:bg-primary transition-all duration-300" />

                                                            <div className="space-y-2 pt-1">
                                                                <h3 className="text-base font-bold text-heading group-hover:text-primary transition-colors">
                                                                    {service.name}
                                                                    {showAsterisk && (
                                                                        <span
                                                                            className="text-primary ml-0.5"
                                                                            title="Concepto definido en el glosario inferior (*)"
                                                                        >
                                                                            *
                                                                        </span>
                                                                    )}
                                                                </h3>
                                                                <p className="text-xs text-text-muted leading-relaxed">
                                                                    {service.description}
                                                                </p>
                                                            </div>

                                                            <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-3">
                                                                <div>
                                                                    <span className="text-[11px] text-text-muted block">
                                                                        Ref. base (51–100 u.)
                                                                    </span>
                                                                    <span className="font-mono text-base font-bold text-primary">
                                                                        {priceText}
                                                                    </span>
                                                                </div>

                                                                <Link
                                                                    to={`${NAV_ROUTES.quote}?categoria=${service.categoryId}&servicio=${service.id}`}
                                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-background border border-border text-heading hover:border-primary hover:text-primary transition-colors shrink-0"
                                                                >
                                                                    <span>Cotizar</span>
                                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                                </Link>
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </section>
                        );
                    })}
                </div>

                {/* Glossary Definitions (*) */}
                <GlossaryLegend />

                {/* Transparent Commercial Disclaimer */}
                <div
                    role="note"
                    className="p-5 rounded-xl bg-surface/70 border border-border flex items-start gap-3 text-xs text-text-muted leading-relaxed"
                >
                    <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <p className="font-semibold text-heading">
                            Información sobre valores referenciales e impuestos
                        </p>
                        <p>
                            {QUOTE_TAX_CONFIG.note} Los valores se ajustan en el{' '}
                            <Link
                                to={NAV_ROUTES.quote}
                                className="text-primary underline hover:text-primary-hover"
                            >
                                cotizador público
                            </Link>{' '}
                            según el tamaño de la organización (1–10, 11–50, 51–100 o evaluación
                            personalizada para más de 100 usuarios) y la complejidad técnica del
                            requerimiento.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Services;
