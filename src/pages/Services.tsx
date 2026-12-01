import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calculator, Info } from 'lucide-react';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    QUOTE_TAX_CONFIG,
    formatCLP,
    getServicesByCategory,
} from '../config/quoteCatalog';
import { NAV_ROUTES } from '../config/site';
import type { QuoteCategoryId } from '../types/quote';

const Services = () => {
    const location = useLocation();
    const [activeCategory, setActiveCategory] = useState<QuoteCategoryId | 'all'>('all');

    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        }
    }, [location.hash]);

    const visibleCategories =
        activeCategory === 'all'
            ? QUOTE_CATEGORIES
            : QUOTE_CATEGORIES.filter((c) => c.id === activeCategory);

    return (
        <div className="container mx-auto px-4 pt-24 pb-16 md:pt-28 md:pb-24">
            <div className="max-w-6xl mx-auto space-y-12">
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
                            Explora nuestras cinco líneas de negocio con valores netos referenciales
                            sincronizados directamente con nuestro cotizador. Los montos base toman
                            como referencia organizaciones de 51 a 100 usuarios y se ajustan según
                            tamaño y alcance en la estimación interactiva.
                        </p>
                    </div>

                    <div className="shrink-0">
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

                {/* Category Filter Bar */}
                <div
                    role="tablist"
                    aria-label="Filtrar servicios por línea de negocio"
                    className="flex flex-wrap gap-2"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeCategory === 'all'}
                        onClick={() => setActiveCategory('all')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            activeCategory === 'all'
                                ? 'bg-primary text-background border-primary'
                                : 'bg-surface border-border text-text hover:border-primary/50'
                        }`}
                    >
                        Todas las líneas ({QUOTE_SERVICES.length})
                    </button>

                    {QUOTE_CATEGORIES.map((category) => {
                        const count = getServicesByCategory(category.id).length;
                        const isSelected = activeCategory === category.id;
                        return (
                            <button
                                key={category.id}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => setActiveCategory(category.id)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                                    isSelected
                                        ? 'bg-primary text-background border-primary'
                                        : 'bg-surface border-border text-text hover:border-primary/50'
                                }`}
                            >
                                <span className="font-code opacity-75">{category.order}</span>
                                <span>{category.shortName}</span>
                                <span className="opacity-75">({count})</span>
                            </button>
                        );
                    })}
                </div>

                {/* Business Lines & Services */}
                <div className="space-y-12">
                    {visibleCategories.map((category) => {
                        const services = getServicesByCategory(category.id);
                        const minBasePrice = Math.min(...services.map((s) => s.basePrice));

                        return (
                            <section
                                key={category.id}
                                id={category.id}
                                aria-labelledby={`category-heading-${category.id}`}
                                className="space-y-5"
                            >
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-surface/60 border border-border rounded-2xl p-6 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-accent/40 to-transparent" />
                                    <div className="space-y-2 max-w-2xl">
                                        <div className="flex items-center gap-2.5">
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
                                            className="text-2xl font-bold text-heading"
                                        >
                                            {category.name}
                                        </h2>
                                        <p className="text-sm text-text-muted leading-relaxed">
                                            {category.description}
                                        </p>
                                    </div>

                                    <Link
                                        to={`${NAV_ROUTES.quote}?categoria=${category.id}`}
                                        className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border border-primary/40 bg-primary/10 text-heading hover:bg-primary hover:text-background transition-colors"
                                    >
                                        <span>Cotizar esta línea</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {services.map((service) => {
                                        const priceText =
                                            service.pricingType === 'from'
                                                ? `Desde ${formatCLP(service.basePrice)}`
                                                : formatCLP(service.basePrice);

                                        return (
                                            <article
                                                key={service.id}
                                                id={service.id}
                                                className="group relative bg-surface/80 border border-border rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-primary/50 transition-colors overflow-hidden"
                                            >
                                                <div className="absolute top-0 left-0 h-0.5 w-10 bg-primary/60 group-hover:w-full group-hover:bg-primary transition-all duration-300" />

                                                <div className="space-y-2 pt-1">
                                                    <h3 className="text-base font-bold text-heading group-hover:text-primary transition-colors">
                                                        {service.name}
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
                            </section>
                        );
                    })}
                </div>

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
