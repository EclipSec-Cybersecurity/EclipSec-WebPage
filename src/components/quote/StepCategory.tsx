import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { QUOTE_CATEGORIES, getServicesByCategory } from '../../config/quoteCatalog';
import type { QuoteCategoryId } from '../../types/quote';
import InfoPopover from './InfoPopover';

const CATEGORY_INFO_DETAILS: Record<QuoteCategoryId, string> = {
    'offensive-security':
        'Incluye pruebas de intrusión, análisis de vulnerabilidades, auditoría de servidores, OSINT y hardening bajo autorización previa.',
    grc:
        'Abarca diagnósticos de madurez, Gap Analysis frente a marcos como ISO/NIST, matrices de riesgo, políticas y paquetes documentales.',
    'business-continuity':
        'Enfocado en estrategias de respaldo, definición de RTO/RPO, planes de recuperación ante desastres (DRP) y simulaciones.',
    'software-devsecops':
        'Desarrollo de landing pages, sitios corporativos, sistemas a medida, APIs REST, automatización y revisión de pipelines CI/CD.',
    training:
        'Charlas, talleres prácticos, simulaciones autorizadas de phishing y programas de concientización para equipos.',
};

interface StepCategoryProps {
    activeCategoryId: QuoteCategoryId;
    selectedServiceIds: string[];
    onSelectCategory: (categoryId: QuoteCategoryId) => void;
    onContinue: () => void;
}

const StepCategory = ({
    activeCategoryId,
    selectedServiceIds,
    onSelectCategory,
    onContinue,
}: StepCategoryProps) => {
    const selectedSet = new Set(selectedServiceIds);

    return (
        <section aria-labelledby="step-category-heading" className="space-y-6">
            <div>
                <div className="flex items-center gap-2">
                    <h2
                        id="step-category-heading"
                        className="text-2xl font-bold text-heading tracking-tight"
                    >
                        1. Selecciona una categoría de servicio
                    </h2>
                    <InfoPopover
                        label="Información sobre selección de categoría"
                        title="Paso 1: Categorías de servicio"
                        description="Cada categoría agrupa servicios afines. Selecciona tu área principal para comenzar; en el siguiente paso podrás combinar servicios de otras líneas."
                        align="left"
                    />
                </div>
                <p className="text-sm text-text-muted mt-1.5">
                    Elige el área principal de tu necesidad. En el siguiente paso podrás seleccionar
                    uno o más servicios e incluso combinar categorías.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {QUOTE_CATEGORIES.map((category) => {
                    const categoryServices = getServicesByCategory(category.id);
                    const selectedInCategory = categoryServices.filter((s) =>
                        selectedSet.has(s.id)
                    ).length;
                    const isActive = activeCategoryId === category.id;
                    const previewServices = categoryServices.slice(0, 3);
                    const remainingCount = categoryServices.length - previewServices.length;

                    return (
                        <div
                            key={category.id}
                            className={`group relative rounded-xl border transition-all ${
                                isActive
                                    ? 'bg-surface border-primary ring-1 ring-primary/40 shadow-[0_0_24px_rgba(211,47,47,0.12)]'
                                    : 'bg-surface/70 border-border hover:border-primary/50 hover:bg-surface'
                            }`}
                        >
                            <span
                                aria-hidden="true"
                                className={`absolute top-0 left-0 h-0.5 rounded-tl-xl transition-all duration-300 ${
                                    isActive
                                        ? 'w-full bg-primary rounded-tr-xl'
                                        : 'w-12 bg-primary/50 group-hover:w-full group-hover:bg-primary group-hover:rounded-tr-xl'
                                }`}
                            />

                            <div className="absolute top-4 right-4 z-20">
                                <InfoPopover
                                    label={`Información sobre ${category.name}`}
                                    title={category.name}
                                    description={CATEGORY_INFO_DETAILS[category.id]}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => onSelectCategory(category.id)}
                                aria-pressed={isActive}
                                className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 rounded-xl"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-3 pr-9">
                                        <span
                                            className={`font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded border ${
                                                isActive
                                                    ? 'bg-primary/15 border-primary/40 text-primary'
                                                    : 'bg-background border-border text-text-muted group-hover:text-primary'
                                            }`}
                                        >
                                            {category.order}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            {selectedInCategory > 0 && (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    {selectedInCategory} selec.
                                                </span>
                                            )}
                                            <span className="text-xs font-code text-text-muted bg-background px-2 py-0.5 rounded border border-border">
                                                {categoryServices.length} servicios
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold text-heading group-hover:text-primary transition-colors">
                                            {category.name}
                                        </h3>
                                        <p className="text-sm text-text-muted mt-1 leading-relaxed">
                                            {category.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-border/70 flex flex-wrap gap-1.5">
                                    {previewServices.map((service) => (
                                        <span
                                            key={service.id}
                                            className="text-xs px-2 py-0.5 rounded bg-background border border-border text-text-muted"
                                        >
                                            {service.name}
                                        </span>
                                    ))}
                                    {remainingCount > 0 && (
                                        <span className="text-xs px-2 py-0.5 rounded bg-background/60 text-text-muted">
                                            +{remainingCount} más
                                        </span>
                                    )}
                                </div>
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="button"
                    onClick={onContinue}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                >
                    <span>Explorar servicios</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </section>
    );
};

export default StepCategory;
