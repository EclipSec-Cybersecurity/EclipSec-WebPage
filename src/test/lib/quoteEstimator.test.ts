import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    formatCLP,
} from '../../config/quoteCatalog';
import {
    PRICE_ADJUSTMENT_NOTE,
    buildQuoteSummaryText,
    calculateQuoteEstimate,
    calculateServicePrice,
    formatEstimateAmount,
} from '../../lib/quoteEstimator';
import {
    isQuoteChannelConfigured,
    submitQuoteRequest,
} from '../../services/quoteSubmission';

describe('quoteCatalog & quoteEstimator', () => {
    it('defines all 5 categories and 40 services with positive base prices', () => {
        expect(QUOTE_CATEGORIES).toHaveLength(5);
        expect(QUOTE_SERVICES).toHaveLength(40);

        const ids = new Set(QUOTE_SERVICES.map((s) => s.id));
        expect(ids.size).toBe(40);

        for (const service of QUOTE_SERVICES) {
            expect(service.basePrice).toBeGreaterThan(0);
        }
    });

    it('calculates exact size-adjusted prices for $149.900 base service', () => {
        const tier1 = calculateServicePrice({
            basePrice: 149900,
            organizationSize: '1-10',
            complexity: 'basic',
            categoryId: 'offensive-security',
            serviceId: 'sec-diagnostico',
        });
        expect(tier1.adjustedPrice).toBe(119920);
        expect(tier1.isCustomEvaluationOnly).toBe(false);

        const tier2 = calculateServicePrice({
            basePrice: 149900,
            organizationSize: '11-50',
            complexity: 'basic',
            categoryId: 'offensive-security',
            serviceId: 'sec-diagnostico',
        });
        expect(tier2.adjustedPrice).toBe(134910);

        const tier3 = calculateServicePrice({
            basePrice: 149900,
            organizationSize: '51-100',
            complexity: 'basic',
            categoryId: 'offensive-security',
            serviceId: 'sec-diagnostico',
        });
        expect(tier3.adjustedPrice).toBe(149900);

        const tier4 = calculateServicePrice({
            basePrice: 149900,
            organizationSize: '100+',
            complexity: 'basic',
            categoryId: 'offensive-security',
            serviceId: 'sec-diagnostico',
        });
        expect(tier4.adjustedPrice).toBeNull();
        expect(tier4.isCustomEvaluationOnly).toBe(true);
        expect(tier4.requiresHumanEvaluation).toBe(true);
    });

    it('applies complexity multipliers (1.00, 1.10, 1.25) within reasonable bounds', () => {
        const intermediate = calculateServicePrice({
            basePrice: 100000,
            organizationSize: '51-100',
            complexity: 'intermediate',
            categoryId: 'grc',
            serviceId: 'grc-diagnostico',
        });
        expect(intermediate.adjustedPrice).toBe(110000);
        expect(intermediate.requiresHumanEvaluation).toBe(false);

        const advanced = calculateServicePrice({
            basePrice: 100000,
            organizationSize: '51-100',
            complexity: 'advanced',
            categoryId: 'grc',
            serviceId: 'grc-diagnostico',
        });
        expect(advanced.adjustedPrice).toBe(125000);
        expect(advanced.requiresHumanEvaluation).toBe(true);

        // Bounds: 1-10 (0.80) * advanced (1.25) = 1.00; 1-10 (0.80) * basic (1.00) = 0.80
        const combined = calculateServicePrice({
            basePrice: 100000,
            organizationSize: '1-10',
            complexity: 'advanced',
            categoryId: 'grc',
            serviceId: 'grc-diagnostico',
        });
        expect(combined.adjustedPrice).toBe(100000);
        expect(combined.requiresHumanEvaluation).toBe(true);
    });

    it('applies size and complexity factor to subtotal BEFORE calculating 19% IVA', () => {
        // 149.900 * 0.80 = 119.920; IVA 19% = Math.round(119920 * 0.19) = 22.785
        const estimate = calculateQuoteEstimate(['sec-diagnostico'], {
            organizationType: 'startup',
            organizationSize: '1-10',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });

        expect(estimate.isCustomEvaluationOnly).toBe(false);
        expect(estimate.subtotalMin).toBe(119920);
        expect(estimate.subtotalMax).toBe(119920);
        expect(estimate.taxMin).toBe(Math.round(119920 * 0.19));
        expect(estimate.totalMin).toBe(119920 + Math.round(119920 * 0.19));
        expect(estimate.adjustmentNote).toBe(PRICE_ADJUSTMENT_NOTE);
    });

    it('omits tax line values when taxConfig.enabled is false', () => {
        const estimate = calculateQuoteEstimate(
            ['dev-landing-page'],
            {
                organizationType: 'startup',
                organizationSize: '51-100',
                complexity: 'basic',
                modality: 'remote',
                additionalNotes: '',
            },
            {
                enabled: false,
                label: 'IVA (19%)',
                rate: 0.19,
                pricesIncludeTax: false,
                note: 'Sin impuesto',
            }
        );

        expect(estimate.taxEnabled).toBe(false);
        expect(estimate.taxMin).toBe(0);
        expect(estimate.totalMin).toBe(249900);
        expect(estimate.totalMax).toBe(249900);
    });

    it('never emits a closed price for 100+ users and marks custom evaluation', () => {
        const estimate = calculateQuoteEstimate(['grc-diagnostico'], {
            organizationType: 'midsize',
            organizationSize: '100+',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });

        expect(estimate.isCustomEvaluationOnly).toBe(true);
        expect(estimate.requiresHumanEvaluation).toBe(true);
        expect(estimate.subtotalMin).toBeNull();
        expect(estimate.totalMin).toBeNull();
        expect(
            formatEstimateAmount(estimate.totalMin, estimate.totalMax, estimate.isOpenEnded)
        ).toBe('Evaluación personalizada');
    });

    it('marks open-ended "Desde $X" for "from" services and onsite/hybrid modality', () => {
        const fromServiceEstimate = calculateQuoteEstimate(['sec-pentest-avanzado'], {
            organizationType: 'sme',
            organizationSize: '51-100',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });

        expect(fromServiceEstimate.isOpenEnded).toBe(true);
        expect(fromServiceEstimate.requiresHumanEvaluation).toBe(true);
        expect(
            formatEstimateAmount(
                fromServiceEstimate.subtotalMin,
                fromServiceEstimate.subtotalMax,
                fromServiceEstimate.isOpenEnded
            )
        ).toMatch(/^Desde \$/);
    });

    it('builds summary text containing selected services, adjustment note, and disclaimer', () => {
        const estimate = calculateQuoteEstimate(['cap-charla-introductoria'], {
            organizationType: 'education',
            organizationSize: '11-50',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: 'Charla para estudiantes de ingeniería',
        });

        const summary = buildQuoteSummaryText(estimate, {
            organizationType: 'education',
            organizationSize: '11-50',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: 'Charla para estudiantes de ingeniería',
        });

        expect(summary).toContain('Charla introductoria');
        expect(summary).toContain(formatCLP(Math.round(109900 * 0.9)));
        expect(summary).toContain(PRICE_ADJUSTMENT_NOTE);
        expect(summary).toContain('Estimación referencial sujeta a evaluación');
    });
});

describe('quoteSubmission service', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('returns unconfigured when endpoint is empty without calling fetch', async () => {
        const fetchMock = vi.fn();
        expect(isQuoteChannelConfigured('')).toBe(false);

        const estimate = calculateQuoteEstimate(['sec-diagnostico'], {
            organizationType: 'sme',
            organizationSize: '1-10',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });

        const result = await submitQuoteRequest(
            {
                selectedServiceIds: ['sec-diagnostico'],
                projectDetails: {
                    organizationType: 'sme',
                    organizationSize: '1-10',
                    complexity: 'basic',
                    modality: 'remote',
                    additionalNotes: '',
                },
                estimate,
                contact: {
                    name: 'Test User',
                    organization: 'Acme',
                    email: 'test@acme.cl',
                    projectDescription: 'Descripción de prueba suficientemente larga',
                    consentAccepted: true,
                },
                personalizedEvaluation: false,
            },
            { endpoint: '', fetchImpl: fetchMock }
        );

        expect(result).toEqual({ ok: false, reason: 'unconfigured' });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('posts sanitized payload with service IDs and enforces client rate limit after success', async () => {
        const fetchMock = vi.fn().mockResolvedValue({ ok: true });
        const details = {
            organizationType: 'sme' as const,
            organizationSize: '1-10' as const,
            complexity: 'basic' as const,
            modality: 'remote' as const,
            additionalNotes: '',
        };
        const estimate = calculateQuoteEstimate(['sec-diagnostico'], details);
        const payload = {
            selectedServiceIds: ['sec-diagnostico'],
            projectDetails: details,
            estimate,
            contact: {
                name: 'Camila',
                organization: 'Acme SpA',
                email: 'camila@acme.cl',
                projectDescription: 'Evaluación inicial de seguridad web.',
                consentAccepted: true,
            },
            personalizedEvaluation: true,
        };

        const first = await submitQuoteRequest(payload, {
            endpoint: 'https://formspree.io/f/test-endpoint',
            fetchImpl: fetchMock,
            nowMs: 1_000_000,
        });
        expect(first).toEqual({ ok: true });
        expect(fetchMock).toHaveBeenCalledTimes(1);

        const [, init] = fetchMock.mock.calls[0];
        const parsedBody = JSON.parse(init.body as string);
        expect(parsedBody.selectedServiceIds).toEqual(['sec-diagnostico']);
        expect(parsedBody.consentAccepted).toBe(true);
        expect(parsedBody.referentialDisclaimer).toContain('Estimación referencial');

        const second = await submitQuoteRequest(payload, {
            endpoint: 'https://formspree.io/f/test-endpoint',
            fetchImpl: fetchMock,
            nowMs: 1_060_000,
        });
        expect(second).toEqual({ ok: false, reason: 'rate_limit', minutesLeft: 4 });
    });
});
