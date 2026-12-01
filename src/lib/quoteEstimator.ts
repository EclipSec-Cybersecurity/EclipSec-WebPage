import {
    ORGANIZATION_SIZES,
    ORGANIZATION_TYPES,
    PROJECT_COMPLEXITIES,
    PROJECT_MODALITIES,
    QUOTE_SERVICES,
    QUOTE_TAX_CONFIG,
    formatCLP,
    getCategoryById,
} from '../config/quoteCatalog';
import type {
    ProjectDetails,
    QuoteEstimate,
    QuoteRequestFormValues,
    QuoteService,
    QuoteTaxConfig,
} from '../types/quote';

export const REFERENTIAL_QUOTE_DISCLAIMER =
    'Estimación referencial sujeta a evaluación técnica y comercial de EclipSec. No constituye una oferta contractual definitiva ni garantiza resultados de seguridad o cumplimiento normativo.';

function roundToThousands(value: number): number {
    return Math.round(value / 1000) * 1000;
}

export function resolveSelectedServices(selectedServiceIds: string[]): QuoteService[] {
    const idSet = new Set(selectedServiceIds);
    return QUOTE_SERVICES.filter((service) => idSet.has(service.id));
}

export function calculateQuoteEstimate(
    selectedServiceIds: string[],
    details: Partial<ProjectDetails> = {},
    taxConfig: QuoteTaxConfig = QUOTE_TAX_CONFIG
): QuoteEstimate {
    const services = resolveSelectedServices(selectedServiceIds);
    const baseSubtotal = services.reduce((sum, service) => sum + service.basePrice, 0);

    const scopeFactors: string[] = [];
    let hasOpenEndedTrigger = false;

    if (services.some((service) => service.pricingType === 'from')) {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Incluye servicios con tarifa base "desde", cuyo alcance técnico real depende de la superficie a evaluar.'
        );
    }

    if (details.complexity === 'advanced') {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Complejidad avanzada: requiere levantamiento técnico previo con el equipo de EclipSec.'
        );
    } else if (details.complexity === 'intermediate') {
        scopeFactors.push(
            'Complejidad intermedia: considera posibles integraciones, flujos adicionales o validaciones específicas.'
        );
    }

    if (details.organizationSize === '100+') {
        hasOpenEndedTrigger = true;
        scopeFactors.push(
            'Tamaño superior a 100 usuarios: el esfuerzo varía según cantidad de activos, sistemas y sedes.'
        );
    } else if (details.organizationSize === '51-100') {
        scopeFactors.push(
            'Organización de 51–100 usuarios: puede requerir mayor cobertura operativa o documental.'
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

    let subtotalMin = baseSubtotal;
    let subtotalMax: number | null = baseSubtotal;
    let isRange = false;
    let isOpenEnded = false;
    let requiresHumanEvaluation = false;
    let rangeExplanation: string | null = null;

    if (services.length === 0) {
        subtotalMin = 0;
        subtotalMax = 0;
    } else if (hasOpenEndedTrigger) {
        isRange = true;
        isOpenEnded = true;
        requiresHumanEvaluation = true;
        subtotalMin = baseSubtotal;
        subtotalMax = null;
        rangeExplanation =
            'El valor mostrado corresponde a la base referencial mínima. Debido a las características del proyecto, el monto final debe definirse mediante evaluación humana.';
    } else if (details.complexity === 'intermediate' || details.organizationSize === '51-100') {
        isRange = true;
        isOpenEnded = false;
        requiresHumanEvaluation = false;
        subtotalMin = baseSubtotal;
        subtotalMax = roundToThousands(baseSubtotal * 1.25);
        rangeExplanation =
            'Rango referencial (+0% a +25% sobre base, redondeado a miles) por alcance intermedio o tamaño medio. No es un recargo fijo y se confirma tras revisión técnica.';
    }

    let taxMin = 0;
    let taxMax: number | null = subtotalMax !== null ? 0 : null;
    let totalMin = subtotalMin;
    let totalMax = subtotalMax;

    if (taxConfig.enabled && services.length > 0) {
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

    return {
        services,
        subtotalMin,
        subtotalMax,
        taxEnabled: taxConfig.enabled,
        taxLabel: taxConfig.label,
        taxRate: taxConfig.rate,
        taxMin,
        taxMax,
        totalMin,
        totalMax,
        isRange,
        isOpenEnded,
        requiresHumanEvaluation,
        scopeFactors,
        rangeExplanation,
        taxNote: taxConfig.note,
    };
}

export function formatEstimateAmount(
    min: number,
    max: number | null,
    isOpenEnded: boolean
): string {
    if (isOpenEnded || max === null) {
        return `Desde ${formatCLP(min)}`;
    }
    if (min !== max) {
        return `${formatCLP(min)} – ${formatCLP(max)}`;
    }
    return formatCLP(min);
}

function getOptionLabel<T extends string>(
    options: { value: T; label: string }[],
    value: T | '' | undefined
): string {
    if (!value) return 'No especificado';
    return options.find((opt) => opt.value === value)?.label ?? value;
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

    if (personalizedEvaluation) {
        lines.push('Modalidad solicitada: Evaluación personalizada del alcance');
    }

    lines.push('');
    lines.push('Servicios seleccionados:');
    if (estimate.services.length === 0) {
        lines.push('- Ninguno');
    } else {
        for (const service of estimate.services) {
            const category = getCategoryById(service.categoryId)?.shortName ?? service.categoryId;
            const prefix = service.pricingType === 'from' ? 'Desde ' : '';
            lines.push(`- ${service.name} (${category}): ${prefix}${formatCLP(service.basePrice)}`);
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
    lines.push(`Aviso: ${REFERENTIAL_QUOTE_DISCLAIMER}`);

    return lines.join('\n');
}
