import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    ORGANIZATION_SIZES,
    ORGANIZATION_TYPES,
    PROJECT_COMPLEXITIES,
    PROJECT_MODALITIES,
    formatCLP,
    getCategoryById,
} from '../../config/quoteCatalog';
import { NAV_ROUTES } from '../../config/site';
import { formatEstimateAmount } from '../../lib/quoteEstimator';
import type { ProjectDetails, QuoteEstimate } from '../../types/quote';
import InfoPopover from './InfoPopover';

interface StepEstimateSummaryProps {
    estimate: QuoteEstimate;
    details: ProjectDetails;
    onEditServices: () => void;
    onBack: () => void;
    onRequestFormalQuote: (personalized: boolean) => void;
}

function getLabel<T extends string>(options: { value: T; label: string }[], value: T | ''): string {
    if (!value) return 'No especificado';
    return options.find((o) => o.value === value)?.label ?? value;
}

const StepEstimateSummary = ({
    estimate,
    details,
    onEditServices,
    onBack,
    onRequestFormalQuote,
}: StepEstimateSummaryProps) => {
    const subtotalText = formatEstimateAmount(
        estimate.subtotalMin,
        estimate.subtotalMax,
        estimate.isOpenEnded
    );
    const taxText = formatEstimateAmount(
        estimate.taxMin,
        estimate.taxMax,
        estimate.isOpenEnded
    );
    const totalText = formatEstimateAmount(
        estimate.totalMin,
        estimate.totalMax,
        estimate.isOpenEnded
    );

    return (
        <section aria-labelledby="step-summary-heading" className="space-y-6">
            <div>
                <div className="flex items-center gap-2">
                    <h2
                        id="step-summary-heading"
                        className="text-2xl font-bold text-heading tracking-tight"
                    >
                        4. Resumen de estimación referencial
                    </h2>
                    <InfoPopover
                        label="Información sobre resumen de estimación"
                        title="Paso 4: Cómo se calcula tu resumen"
                        description="Muestra el detalle de servicios ajustados según tamaño y complejidad antes de impuestos. Los precios definitivos se validan con el equipo de EclipSec."
                        align="left"
                    />
                </div>
                <p className="text-sm text-text-muted mt-1.5">
                    Revisa los servicios seleccionados, el tamaño de organización y el nivel de
                    complejidad considerados antes de solicitar tu cotización formal.
                </p>
            </div>

            {/* Selected services with adjusted referential prices */}
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-border flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-heading">
                        Servicios seleccionados ({estimate.pricedServices.length})
                    </h3>
                    <button
                        type="button"
                        onClick={onEditServices}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                    >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modificar servicios</span>
                    </button>
                </div>

                <ul className="divide-y divide-border/70">
                    {estimate.pricedServices.map((service) => {
                        const category = getCategoryById(service.categoryId);
                        const priceText =
                            service.adjustedPrice === null
                                ? 'Evaluación personalizada'
                                : service.pricingType === 'from'
                                  ? `Desde ${formatCLP(service.adjustedPrice)}`
                                  : formatCLP(service.adjustedPrice);

                        return (
                            <li
                                key={service.id}
                                className="px-5 py-3.5 flex items-start justify-between gap-4"
                            >
                                <div>
                                    <p className="text-sm font-medium text-heading">
                                        {service.name}
                                    </p>
                                    {category && (
                                        <p className="text-xs text-text-muted mt-0.5">
                                            {category.name}
                                        </p>
                                    )}
                                </div>
                                <span className="font-mono text-sm font-semibold text-heading shrink-0">
                                    {priceText}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Project context */}
            <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-heading">
                    Parámetros considerados
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-background/60 border border-border/70 rounded-lg px-3.5 py-2.5">
                        <dt className="text-xs text-text-muted">Tamaño de organización</dt>
                        <dd className="font-medium text-heading mt-0.5">
                            {getLabel(ORGANIZATION_SIZES, details.organizationSize)}
                        </dd>
                    </div>
                    <div className="bg-background/60 border border-border/70 rounded-lg px-3.5 py-2.5">
                        <dt className="text-xs text-text-muted">Nivel de complejidad</dt>
                        <dd className="font-medium text-heading mt-0.5">
                            {getLabel(PROJECT_COMPLEXITIES, details.complexity)}
                        </dd>
                    </div>
                    <div className="bg-background/60 border border-border/70 rounded-lg px-3.5 py-2.5">
                        <dt className="text-xs text-text-muted">Tipo de organización</dt>
                        <dd className="font-medium text-heading mt-0.5">
                            {getLabel(ORGANIZATION_TYPES, details.organizationType)}
                        </dd>
                    </div>
                    <div className="bg-background/60 border border-border/70 rounded-lg px-3.5 py-2.5">
                        <dt className="text-xs text-text-muted">Modalidad</dt>
                        <dd className="font-medium text-heading mt-0.5">
                            {getLabel(PROJECT_MODALITIES, details.modality)}
                        </dd>
                    </div>
                </dl>
                {details.additionalNotes.trim() && (
                    <div className="bg-background/60 border border-border/70 rounded-lg px-3.5 py-2.5 text-sm">
                        <span className="text-xs text-text-muted block">Notas adicionales</span>
                        <p className="text-text mt-0.5 whitespace-pre-line">
                            {details.additionalNotes.trim()}
                        </p>
                    </div>
                )}
            </div>

            {/* Financial breakdown or Custom Evaluation block */}
            {estimate.isCustomEvaluationOnly ? (
                <div className="bg-surface border border-primary/40 rounded-xl p-6 space-y-4">
                    <div className="space-y-1.5">
                        <span className="text-xs font-code uppercase tracking-wider text-primary font-semibold">
                            Organización de más de 100 usuarios
                        </span>
                        <h3 className="text-xl font-bold text-heading">
                            Requiere evaluación personalizada
                        </h3>
                        <p className="text-sm text-text-muted leading-relaxed">
                            Para organizaciones con más de 100 usuarios no mostramos un precio
                            cerrado automático, ya que el alcance depende de la cantidad de activos,
                            sedes y sistemas involucrados.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                        <button
                            type="button"
                            onClick={() => onRequestFormalQuote(true)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors"
                        >
                            <span>Solicitar evaluación personalizada</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                        <Link
                            to={NAV_ROUTES.contact}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm border border-border bg-background text-heading hover:border-primary/50 transition-colors"
                        >
                            <span>Contactar directamente a EclipSec</span>
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
                    <div className="space-y-2.5 text-sm">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-text-muted">Subtotal referencial ajustado</span>
                            <span className="font-mono font-semibold text-heading">
                                {subtotalText}
                            </span>
                        </div>

                        {estimate.taxEnabled && (
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-text-muted">{estimate.taxLabel}</span>
                                <span className="font-mono font-semibold text-heading">
                                    {taxText}
                                </span>
                            </div>
                        )}

                        <div className="pt-3 border-t border-border flex items-baseline justify-between gap-4">
                            <span className="text-base font-bold text-heading">Total estimado</span>
                            <span className="font-mono text-xl font-bold text-primary">
                                {totalText}
                            </span>
                        </div>
                    </div>

                    {estimate.rangeExplanation && (
                        <p className="text-xs text-text-muted leading-relaxed bg-background/70 border border-border/70 rounded-lg p-3">
                            {estimate.rangeExplanation}
                        </p>
                    )}

                    {estimate.scopeFactors.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                            <p className="text-xs font-semibold text-heading">
                                Criterios considerados en el cálculo:
                            </p>
                            <ul className="space-y-1 text-xs text-text-muted">
                                {estimate.scopeFactors.map((factor) => (
                                    <li key={factor} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                        <span>{factor}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {estimate.taxEnabled && (
                        <p className="text-[11px] text-text-muted/80">{estimate.taxNote}</p>
                    )}
                </div>
            )}

            {/* Required commercial notice */}
            <div
                role="note"
                className="p-4 rounded-xl bg-primary/5 border border-primary/25 flex items-start gap-3"
            >
                <AlertTriangle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="text-xs text-text leading-relaxed space-y-1.5">
                    <p className="font-semibold text-heading">
                        Aviso de evaluación comercial y ajuste de alcance
                    </p>
                    <p className="text-text-muted">{estimate.adjustmentNote}</p>
                    <p className="text-text-muted/90">
                        Esta estimación no constituye contratación automática ni garantiza resultados
                        de seguridad o cumplimiento normativo.
                    </p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-border bg-surface text-text hover:border-primary/50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a características</span>
                </button>

                {!estimate.isCustomEvaluationOnly && (
                    <div className="flex flex-col sm:flex-row gap-3">
                        {estimate.requiresHumanEvaluation ? (
                            <Link
                                to={NAV_ROUTES.contact}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-primary/50 bg-surface text-heading hover:border-primary hover:text-primary transition-colors"
                            >
                                <span>Contactar directamente</span>
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onRequestFormalQuote(true)}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-primary/50 bg-surface text-heading hover:border-primary hover:text-primary transition-colors"
                            >
                                <span>Solicitar evaluación personalizada</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() =>
                                onRequestFormalQuote(estimate.requiresHumanEvaluation)
                            }
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                        >
                            <span>
                                {estimate.requiresHumanEvaluation
                                    ? 'Solicitar evaluación personalizada'
                                    : 'Solicitar cotización formal'}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
};

export default StepEstimateSummary;
