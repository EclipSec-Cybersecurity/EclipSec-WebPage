import {
    ORGANIZATION_SIZES,
    ORGANIZATION_TYPES,
    PROJECT_COMPLEXITIES,
    PROJECT_MODALITIES,
    QUOTE_PRICING_LIMITS,
    QUOTE_SERVICES,
    QUOTE_TAX_CONFIG,
    formatCLP,
    getCategoryById,
    getComplexityFactor,
    getOrganizationSizeFactor,
} from '../config/quoteCatalog';
import type {
    OrganizationSize,
    PricedQuoteService,
    ProjectComplexity,
    ProjectDetails,
    QuoteEstimate,
    QuoteRequestFormValues,
    QuoteService,
    QuoteTaxConfig,
    ServicePriceInput,
    ServicePriceResult,
} from '../types/quote';

export const REFERENTIAL_QUOTE_DISCLAIMER =
    'Estimación referencial sujeta a evaluación técnica y comercial de EclipSec. No constituye una oferta contractual definitiva ni garantiza resultados de seguridad o cumplimiento normativo.';

export const PRICE_ADJUSTMENT_NOTE =
    'Los valores se ajustan según el tamaño de la organización y el alcance estimado. La cotización definitiva estará sujeta a una evaluación técnica y comercial por parte de EclipSec.';

export function resolveSelectedServices(selectedServiceIds: string[]): QuoteService[] {
    const idSet = new Set(selectedServiceIds);
    return QUOTE_SERVICES.filter((service) => idSet.has(service.id));
}

function resolveCombinedFactor(
    organizationSize: OrganizationSize | '' | undefined,
    complexity: ProjectComplexity | '' | undefined
): number | null {
    const sizeFactor = getOrganizationSizeFactor(organizationSize);
    if (sizeFactor === null) {
        return null;
    }

    const complexityFactor = getComplexityFactor(complexity);
    const rawCombined = sizeFactor * complexityFactor;

    return Math.min(
        QUOTE_PRICING_LIMITS.maxCombinedFactor,
        Math.max(QUOTE_PRICING_LIMITS.minCombinedFactor, rawCombined)
    );
}

/**
 * Independent reusable calculation function for service pricing.
 * Applies organization size and complexity factors within configured limits,
 * never exposing internal cost formulas or margin logic in UI outputs.
 */
export function calculateServicePrice(input: ServicePriceInput): ServicePriceResult {
    const combinedFactor = resolveCombinedFactor(input.organizationSize, input.complexity);

    if (combinedFactor === null) {
        return {
            basePrice: input.basePrice,
            adjustedPrice: null,
            isCustomEvaluationOnly: true,
            requiresHumanEvaluation: true,
            isRange: true,
        };
    }

    const adjustedPrice = Math.round(input.basePrice * combinedFactor);
    const requiresHumanEvaluation =
        input.complexity === 'advanced' || input.pricingType === 'from';

    return {
        basePrice: input.basePrice,
        adjustedPrice,
        isCustomEvaluationOnly: false,
        requiresHumanEvaluation,
        isRange: input.pricingType === 'from',
    };
}

function getOptionLabel<T extends string>(
    options: { value: T; label: string }[],
    value: T | '' | undefined,
    fallback = 'No especificado'
): string {
    if (!value) return fallback;
    return options.find((opt) => opt.value === value)?.label ?? value;
}

export function calculateQuoteEstimate(
    selectedServiceIds: string[],
    details: Partial<ProjectDetails> = {},
    taxConfig: QuoteTaxConfig = QUOTE_TAX_CONFIG
): QuoteEstimate {
    const services = resolveSelectedServices(selectedServiceIds);
    const baseSubtotal = services.reduce((sum, service) => sum + service.basePrice, 0);

    const organizationSizeLabel = getOptionLabel(
        ORGANIZATION_SIZES,
        details.organizationSize,
        'Referencia estándar (51–100 usuarios)'
    );
    const complexityLabel = getOptionLabel(
        PROJECT_COMPLEXITIES,
        details.complexity,
        'Básica (referencia)'
    );

    const pricedServices: PricedQuoteService[] = services.map((service) => {
        const result = calculateServicePrice({
            basePrice: service.basePrice,
            organizationSize: details.organizationSize ?? '',
            complexity: details.complexity ?? '',
            categoryId: service.categoryId,
            serviceId: service.id,
            pricingType: service.pricingType,
        });

        return {
            ...service,
            adjustedPrice: result.adjustedPrice,
        };
    });

    const combinedFactor = resolveCombinedFactor(
        details.organizationSize,
        details.complexity
    );
    const isCustomEvaluationOnly = details.organizationSize === '100+' || combinedFactor === null;

    const scopeFactors: string[] = [];
    let hasOpenEndedTrigger = false;

    if (isCustomEvaluationOnly) {
        scopeFactors.push(
            'Organización con más de 100 usuarios: requiere evaluación personalizada del alcance, sistemas y sedes.'
        );
    } else if (details.organizationSize) {
        scopeFactors.push(`Tamaño considerado: ${organizationSizeLabel}.`);
    }

    if (services.some((service) => service.pricingType === 'from')) {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Incluye servicios con tarifa base "desde", cuyo alcance técnico real depende de la superficie a evaluar.'
        );
    }

    if (details.complexity === 'advanced') {
        scopeFactors.push(
            'Complejidad avanzada: requiere validación técnica manual por parte de EclipSec antes de emitir propuesta formal.'
        );
    } else if (details.complexity === 'intermediate') {
        scopeFactors.push(
            'Complejidad intermedia: considera integraciones, flujos adicionales o validaciones específicas del entorno.'
        );
    }

    if (details.modality === 'onsite' || details.modality === 'hybrid') {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Modalidad presencial o mixta: requiere coordinar logística, traslados y agenda en terreno.'
        );
    }

    if (details.organizationType === 'public') {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Institución pública: sujeta a requerimientos administrativos, bases técnicas o proceso de compra pública.'
        );
    }

    if (services.length === 0) {
        return {
            services,
            pricedServices,
            baseSubtotal: 0,
            isCustomEvaluationOnly,
            subtotalMin: isCustomEvaluationOnly ? null : 0,
            subtotalMax: isCustomEvaluationOnly ? null : 0,
            taxEnabled: taxConfig.enabled,
            taxLabel: taxConfig.label,
            taxRate: taxConfig.rate,
            taxMin: isCustomEvaluationOnly ? null : 0,
            taxMax: isCustomEvaluationOnly ? null : 0,
            totalMin: isCustomEvaluationOnly ? null : 0,
            totalMax: isCustomEvaluationOnly ? null : 0,
            organizationSizeLabel,
            complexityLabel,
            isRange: false,
            isOpenEnded: false,
            requiresHumanEvaluation: isCustomEvaluationOnly,
            scopeFactors,
            rangeExplanation: null,
            adjustmentNote: PRICE_ADJUSTMENT_NOTE,
            taxNote: taxConfig.note,
        };
    }

    if (isCustomEvaluationOnly || combinedFactor === null) {
        return {
            services,
            pricedServices,
            baseSubtotal,
            isCustomEvaluationOnly: true,
            subtotalMin: null,
            subtotalMax: null,
            taxEnabled: taxConfig.enabled,
            taxLabel: taxConfig.label,
            taxRate: taxConfig.rate,
            taxMin: null,
            taxMax: null,
            totalMin: null,
            totalMax: null,
            organizationSizeLabel,
            complexityLabel,
            isRange: true,
            isOpenEnded: true,
            requiresHumanEvaluation: true,
            scopeFactors,
            rangeExplanation:
                'Para organizaciones de más de 100 usuarios no emitimos un precio cerrado automático. Solicita una evaluación personalizada para dimensionar tus activos y objetivos.',
            adjustmentNote: PRICE_ADJUSTMENT_NOTE,
            taxNote: taxConfig.note,
        };
    }

    const adjustedSubtotal = Math.round(baseSubtotal * combinedFactor);
    const isOpenEnded = hasOpenEndedTrigger;
    const requiresHumanEvaluation =
        hasOpenEndedTrigger || details.complexity === 'advanced';

    const subtotalMin = adjustedSubtotal;
    const subtotalMax: number | null = isOpenEnded ? null : adjustedSubtotal;

    let taxMin = 0;
    let taxMax: number | null = subtotalMax !== null ? 0 : null;
    let totalMin = subtotalMin;
    let totalMax = subtotalMax;

    if (taxConfig.enabled) {
        if (taxConfig.pricesIncludeTax) {
            taxMin = Math.round(subtotalMin - subtotalMin / (1 + taxConfig.rate));
            taxMax =
                subtotalMax !== null
                    ? Math.round(subtotalMax - subtotalMax / (1 + taxConfig.rate))
                    : null;
            totalMin = subtotalMin;
            totalMax = subtotalMax;
        } else {
            taxMin = Math.round(subtotalMin * taxConfig.rate);
            taxMax = subtotalMax !== null ? Math.round(subtotalMax * taxConfig.rate) : null;
            totalMin = subtotalMin + taxMin;
            totalMax = subtotalMax !== null && taxMax !== null ? subtotalMax + taxMax : null;
        }
    }

    let rangeExplanation: string | null = null;
    if (isOpenEnded) {
        rangeExplanation =
            'El valor mostrado corresponde a la base referencial mínima ajustada. Debido a las características del proyecto, el monto final se confirma mediante evaluación técnica humana.';
    } else if (details.complexity === 'advanced') {
        rangeExplanation =
            'Los proyectos de complejidad avanzada consideran una referencia ajustada y requieren validación técnica manual por parte de EclipSec.';
    }

    return {
        services,
        pricedServices,
        baseSubtotal,
        isCustomEvaluationOnly: false,
        subtotalMin,
        subtotalMax,
        taxEnabled: taxConfig.enabled,
        taxLabel: taxConfig.label,
        taxRate: taxConfig.rate,
        taxMin,
        taxMax,
        totalMin,
        totalMax,
        organizationSizeLabel,
        complexityLabel,
        isRange: isOpenEnded,
        isOpenEnded,
        requiresHumanEvaluation,
        scopeFactors,
        rangeExplanation,
        adjustmentNote: PRICE_ADJUSTMENT_NOTE,
        taxNote: taxConfig.note,
    };
}

export function formatEstimateAmount(
    min: number | null,
    max: number | null,
    isOpenEnded: boolean
): string {
    if (min === null) {
        return 'Evaluación personalizada';
    }
    if (isOpenEnded || max === null) {
        return `Desde ${formatCLP(min)}`;
    }
    if (min !== max) {
        return `${formatCLP(min)} – ${formatCLP(max)}`;
    }
    return formatCLP(min);
}

export function buildQuoteSummaryText(
    estimate: QuoteEstimate,
    details: Partial<ProjectDetails>,
    contact?: Partial<QuoteRequestFormValues>,
    personalizedEvaluation = false
): string {
    const lines: string[] = [
        'SOLICITUD DE COTIZACIÓN REFERENCIAL — ECLIPSEC',
        '==================================================',
    ];

    if (personalizedEvaluation || estimate.isCustomEvaluationOnly) {
        lines.push('Modalidad solicitada: Evaluación personalizada del alcance');
    }

    lines.push('');
    lines.push('Servicios seleccionados:');
    if (estimate.pricedServices.length === 0) {
        lines.push('- Ninguno');
    } else {
        for (const service of estimate.pricedServices) {
            const category = getCategoryById(service.categoryId)?.shortName ?? service.categoryId;
            if (service.adjustedPrice === null) {
                lines.push(`- ${service.name} (${category}): Evaluación personalizada`);
            } else {
                const prefix = service.pricingType === 'from' ? 'Desde ' : '';
                lines.push(
                    `- ${service.name} (${category}): ${prefix}${formatCLP(service.adjustedPrice)}`
                );
            }
        }
    }

    lines.push('');
    lines.push('Características del proyecto:');
    lines.push(`- Tipo de organización: ${getOptionLabel(ORGANIZATION_TYPES, details.organizationType)}`);
    lines.push(`- Tamaño aproximado: ${getOptionLabel(ORGANIZATION_SIZES, details.organizationSize)}`);
    lines.push(`- Complejidad: ${getOptionLabel(PROJECT_COMPLEXITIES, details.complexity)}`);
    lines.push(`- Modalidad: ${getOptionLabel(PROJECT_MODALITIES, details.modality)}`);
    if (details.additionalNotes?.trim()) {
        lines.push(`- Notas de alcance: ${details.additionalNotes.trim()}`);
    }

    lines.push('');
    lines.push('Estimación referencial (CLP):');
    if (estimate.isCustomEvaluationOnly) {
        lines.push('- Total estimado: Requiere evaluación personalizada (organización > 100 usuarios)');
    } else {
        lines.push(
            `- Subtotal referencial: ${formatEstimateAmount(
                estimate.subtotalMin,
                estimate.subtotalMax,
                estimate.isOpenEnded
            )}`
        );
        if (estimate.taxEnabled) {
            lines.push(
                `- ${estimate.taxLabel}: ${formatEstimateAmount(
                    estimate.taxMin,
                    estimate.taxMax,
                    estimate.isOpenEnded
                )}`
            );
        }
        lines.push(
            `- Total estimado: ${formatEstimateAmount(
                estimate.totalMin,
                estimate.totalMax,
                estimate.isOpenEnded
            )}`
        );
    }

    if (estimate.scopeFactors.length > 0) {
        lines.push('');
        lines.push('Factores considerados:');
        for (const factor of estimate.scopeFactors) {
            lines.push(`- ${factor}`);
        }
    }

    if (contact && (contact.name || contact.organization || contact.email)) {
        lines.push('');
        lines.push('Datos de contacto:');
        if (contact.name) lines.push(`- Nombre: ${contact.name}`);
        if (contact.organization) lines.push(`- Organización: ${contact.organization}`);
        if (contact.email) lines.push(`- Correo: ${contact.email}`);
        if (contact.phone) lines.push(`- Teléfono: ${contact.phone}`);
        if (contact.projectDescription) {
            lines.push(`- Descripción del proyecto: ${contact.projectDescription}`);
        }
    }

    lines.push('');
    lines.push(`Nota de ajuste: ${estimate.adjustmentNote}`);
    lines.push(`Aviso: ${REFERENTIAL_QUOTE_DISCLAIMER}`);

    return lines.join('\n');
}
