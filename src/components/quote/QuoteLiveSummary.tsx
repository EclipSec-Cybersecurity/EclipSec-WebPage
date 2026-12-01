import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { formatCLP } from '../../config/quoteCatalog';
import { formatEstimateAmount } from '../../lib/quoteEstimator';
import type { QuoteEstimate, QuoteStep } from '../../types/quote';

interface QuoteLiveSummaryProps {
    estimate: QuoteEstimate;
    currentStep: QuoteStep;
    variant: 'desktop' | 'mobile';
    onRemoveService: (serviceId: string) => void;
    onRequestEvaluation: () => void;
}

const QuoteLiveSummary = ({
    estimate,
    currentStep,
    variant,
    onRemoveService,
    onRequestEvaluation,
}: QuoteLiveSummaryProps) => {
    const [mobileExpanded, setMobileExpanded] = useState(false);

    const hasServices = estimate.pricedServices.length > 0;
    const subtotalText = formatEstimateAmount(
        estimate.subtotalMin,
        estimate.subtotalMax,
        estimate.isOpenEnded
    );
    const totalText = formatEstimateAmount(
        estimate.totalMin,
        estimate.totalMax,
        estimate.isOpenEnded
    );

    const summaryContent = (
        <div className="space-y-4">
            {!hasServices ? (
                <p className="text-xs text-text-muted leading-relaxed">
                    Aún no has seleccionado servicios. Agrega uno o más para ver la estimación
                    referencial en tiempo real.
                </p>
            ) : (
                <>
                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {estimate.pricedServices.map((service) => (
                            <li
                                key={service.id}
                                className="flex items-start justify-between gap-2 text-xs bg-background/60 border border-border/70 rounded-lg px-3 py-2"
                            >
                                <div className="min-w-0">
                                    <p className="font-medium text-heading truncate">
                                        {service.name}
                                    </p>
                                    <p className="font-mono text-text-muted mt-0.5">
                                        {service.adjustedPrice === null
                                            ? 'Evaluación personalizada'
                                            : `${service.pricingType === 'from' ? 'Desde ' : ''}${formatCLP(
                                                  service.adjustedPrice
                                              )}`}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onRemoveService(service.id)}
                                    aria-label={`Quitar ${service.name}`}
                                    className="text-text-muted hover:text-accent p-1 rounded transition-colors shrink-0"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </li>
                        ))}
                    </ul>

                    {estimate.isCustomEvaluationOnly ? (
                        <div className="pt-3 border-t border-border space-y-2 text-xs">
                            <p className="font-semibold text-heading">
                                Evaluación personalizada requerida
                            </p>
                            <p className="text-text-muted leading-relaxed">
                                Para más de 100 usuarios, nuestro equipo dimensiona el proyecto
                                directamente según tus activos y alcance.
                            </p>
                        </div>
                    ) : (
                        <div className="pt-3 border-t border-border space-y-1.5 text-xs">
                            <div className="flex justify-between gap-2 text-text-muted">
                                <span>Subtotal ref.</span>
                                <span className="font-mono text-heading">{subtotalText}</span>
                            </div>
                            {estimate.taxEnabled && (
                                <div className="flex justify-between gap-2 text-text-muted">
                                    <span>{estimate.taxLabel}</span>
                                    <span className="font-mono text-heading">
                                        {formatEstimateAmount(
                                            estimate.taxMin,
                                            estimate.taxMax,
                                            estimate.isOpenEnded
                                        )}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between items-baseline gap-2 pt-2 border-t border-border/70">
                                <span className="text-sm font-bold text-heading">
                                    Total estimado
                                </span>
                                <span className="font-mono text-base font-bold text-primary">
                                    {totalText}
                                </span>
                            </div>
                        </div>
                    )}

                    <p className="text-[11px] text-text-muted leading-relaxed">
                        {estimate.requiresHumanEvaluation
                            ? 'Sujeto a evaluación técnica y comercial personalizada de EclipSec.'
                            : 'Valores referenciales ajustables según tamaño y alcance evaluado por EclipSec.'}
                    </p>

                    {currentStep < 4 && (
                        <button
                            type="button"
                            onClick={onRequestEvaluation}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border border-primary/40 bg-primary/10 text-heading hover:bg-primary hover:text-background transition-colors"
                        >
                            <span>Solicitar evaluación personalizada</span>
                        </button>
                    )}
                </>
            )}
        </div>
    );

    if (variant === 'desktop') {
        return (
            <aside
                aria-label="Resumen en vivo"
                className="sticky top-24 bg-surface border border-border rounded-2xl p-5 shadow-lg"
            >
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-border">
                    <h2 className="text-sm font-bold text-heading uppercase tracking-wider">
                        Estimación en vivo
                    </h2>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-background border border-border text-text-muted">
                        {estimate.pricedServices.length} serv.
                    </span>
                </div>
                {summaryContent}
            </aside>
        );
    }

    return (
        <div className="lg:hidden bg-surface border border-border rounded-xl p-4 mb-6">
            <button
                type="button"
                onClick={() => setMobileExpanded((prev) => !prev)}
                aria-expanded={mobileExpanded}
                className="w-full flex items-center justify-between gap-3 text-left"
            >
                <div>
                    <span className="text-xs text-text-muted block">
                        Estimación referencial ({estimate.pricedServices.length} servicios)
                    </span>
                    <span className="font-mono text-base font-bold text-primary">
                        {!hasServices
                            ? '$0'
                            : estimate.isCustomEvaluationOnly
                              ? 'Evaluación personalizada'
                              : totalText}
                    </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-heading">
                    <span>{mobileExpanded ? 'Ocultar' : 'Detalle'}</span>
                    {mobileExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                    ) : (
                        <ChevronDown className="w-4 h-4" />
                    )}
                </span>
            </button>
            {mobileExpanded && (
                <div className="mt-4 pt-4 border-t border-border">{summaryContent}</div>
            )}
        </div>
    );
};

export default QuoteLiveSummary;
