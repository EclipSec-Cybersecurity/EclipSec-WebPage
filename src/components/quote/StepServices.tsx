import { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    formatCLP,
    getCategoryById,
    getServicesByCategory,
} from '../../config/quoteCatalog';
import { hasGlossaryTerm } from '../../config/glossary';
import type { QuoteCategoryId } from '../../types/quote';
import InfoPopover from './InfoPopover';

interface StepServicesProps {
    activeCategoryId: QuoteCategoryId;
    selectedServiceIds: string[];
    onChangeCategoryTab: (categoryId: QuoteCategoryId) => void;
    onToggleService: (serviceId: string) => void;
    onBack: () => void;
    onContinue: () => void;
}

const StepServices = ({
    activeCategoryId,
    selectedServiceIds,
    onChangeCategoryTab,
    onToggleService,
    onBack,
    onContinue,
}: StepServicesProps) => {
    const [showAllCategories, setShowAllCategories] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    const selectedSet = new Set(selectedServiceIds);
    const displayedServices = showAllCategories
        ? QUOTE_SERVICES
        : getServicesByCategory(activeCategoryId);

    const handleContinue = () => {
        if (selectedServiceIds.length === 0) {
            setValidationError('Selecciona al menos un servicio para continuar con la estimación.');
            return;
        }
        setValidationError(null);
        onContinue();
    };

    return (
        <section aria-labelledby="step-services-heading" className="space-y-6">
            <div>
                <div className="flex items-center gap-2">
                    <h2
                        id="step-services-heading"
                        className="text-2xl font-bold text-heading tracking-tight"
                    >
                        2. Selecciona los servicios de tu interés
                    </h2>
                    <InfoPopover
                        label="Información sobre selección de servicios"
                        title="Valores base referenciales"
                        description="Los precios visibles aquí toman como referencia una organización de 51–100 usuarios. En el Paso 3 se ajustan según el tamaño de tu equipo y complejidad."
                        align="left"
                    />
                </div>
                <p className="text-sm text-text-muted mt-1.5">
                    Marca uno o más servicios. Los montos corresponden a valores base referenciales
                    en pesos chilenos (CLP).
                </p>
            </div>

            {/* Category filter tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por categoría">
                {QUOTE_CATEGORIES.map((category) => {
                    const countInCat = getServicesByCategory(category.id).filter((s) =>
                        selectedSet.has(s.id)
                    ).length;
                    const isTabActive = !showAllCategories && activeCategoryId === category.id;

                    return (
                        <button
                            key={category.id}
                            type="button"
                            role="tab"
                            aria-selected={isTabActive}
                            onClick={() => {
                                setShowAllCategories(false);
                                onChangeCategoryTab(category.id);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                                isTabActive
                                    ? 'bg-primary text-background border-primary'
                                    : 'bg-surface border-border text-text hover:border-primary/50'
                            }`}
                        >
                            <span>{category.shortName}</span>
                            {countInCat > 0 && (
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                                        isTabActive
                                            ? 'bg-background/20 text-background'
                                            : 'bg-primary/15 text-primary'
                                    }`}
                                >
                                    {countInCat}
                                </span>
                            )}
                        </button>
                    );
                })}
                <button
                    type="button"
                    role="tab"
                    aria-selected={showAllCategories}
                    onClick={() => setShowAllCategories(true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        showAllCategories
                            ? 'bg-primary text-background border-primary'
                            : 'bg-surface border-border text-text hover:border-primary/50'
                    }`}
                >
                    <span>Todos ({QUOTE_SERVICES.length})</span>
                </button>
            </div>

            {/* Services grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {displayedServices.map((service) => {
                    const isSelected = selectedSet.has(service.id);
                    const priceLabel =
                        service.pricingType === 'from'
                            ? `Desde ${formatCLP(service.basePrice)}`
                            : formatCLP(service.basePrice);
                    const categoryName =
                        getCategoryById(service.categoryId)?.name ?? service.categoryId;

                    return (
                        <div
                            key={service.id}
                            className={`relative rounded-xl border transition-all ${
                                isSelected
                                    ? 'bg-primary/10 border-primary shadow-sm'
                                    : 'bg-surface/80 border-border hover:border-primary/40 hover:bg-surface'
                            }`}
                        >
                            <div className="absolute top-3.5 right-3.5 z-20">
                                <InfoPopover
                                    label={`Información sobre ${service.name}`}
                                    title={service.name}
                                    description={`${service.description} Línea: ${categoryName}. Referencia base (51–100 usuarios): ${priceLabel} + IVA.`}
                                />
                            </div>

                            <button
                                type="button"
                                role="checkbox"
                                aria-checked={isSelected}
                                onClick={() => {
                                    setValidationError(null);
                                    onToggleService(service.id);
                                }}
                                className="w-full h-full text-left p-4 pr-12 flex items-start gap-3.5 rounded-xl"
                            >
                                <span
                                    aria-hidden="true"
                                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                        isSelected
                                            ? 'bg-primary border-primary text-background'
                                            : 'bg-background border-border'
                                    }`}
                                >
                                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                </span>

                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <span className="font-semibold text-heading text-sm">
                                            {service.name}
                                            {(hasGlossaryTerm(service.name) ||
                                                hasGlossaryTerm(service.description)) && (
                                                <span
                                                    className="text-primary ml-0.5"
                                                    title="Concepto técnico definido en el glosario (*)"
                                                >
                                                    *
                                                </span>
                                            )}
                                        </span>
                                        <span className="font-mono text-sm font-bold text-primary shrink-0">
                                            {priceLabel}
                                        </span>
                                    </div>
                                    <p className="text-xs text-text-muted mt-1 leading-relaxed">
                                        {service.description}
                                    </p>
                                </div>
                            </button>
                        </div>
                    );
                })}
            </div>

            {validationError && (
                <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-accent/10 border border-accent/30 text-accent text-sm flex items-center gap-2.5"
                >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-border bg-surface text-text hover:border-primary/50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a categorías</span>
                </button>

                <button
                    type="button"
                    onClick={handleContinue}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                >
                    <span>Continuar ({selectedServiceIds.length})</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </section>
    );
};

export default StepServices;
