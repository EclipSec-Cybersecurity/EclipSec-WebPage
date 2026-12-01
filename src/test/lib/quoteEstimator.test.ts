import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    formatCLP,
} from '../../config/quoteCatalog';
import {
    buildQuoteSummaryText,
    calculateQuoteEstimate,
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

    it('matches key catalog prices accurately', () => {
        const byName = new Map(QUOTE_SERVICES.map((s) => [s.name, s]));
        expect(byName.get('Diagnóstico de seguridad')?.basePrice).toBe(149900);
        expect(byName.get('Pentesting web avanzado')?.basePrice).toBe(1190000);
        expect(byName.get('Pentesting web avanzado')?.pricingType).toBe('from');
        expect(byName.get('Gap Analysis')?.basePrice).toBe(649900);
        expect(byName.get('Plan de recuperación ante desastres (DRP)')?.basePrice).toBe(729900);
        expect(byName.get('Sistema de inventario')?.basePrice).toBe(1190000);
        expect(byName.get('Charla introductoria')?.basePrice).toBe(109900);
    });

    it('calculates exact subtotal, 19% IVA, and total for basic remote SME project', () => {
        const estimate = calculateQuoteEstimate(
            ['sec-diagnostico', 'sec-osint'], // 149.900 + 149.900 = 299.800
            {
                organizationType: 'sme',
                organizationSize: '1-10',
                complexity: 'basic',
                modality: 'remote',
                additionalNotes: '',
            }
        );

        expect(estimate.services).toHaveLength(2);
        expect(estimate.subtotalMin).toBe(299800);
        expect(estimate.subtotalMax).toBe(299800);
        expect(estimate.isRange).toBe(false);
        expect(estimate.isOpenEnded).toBe(false);
        expect(estimate.requiresHumanEvaluation).toBe(false);
        expect(estimate.taxEnabled).toBe(true);
        expect(estimate.taxMin).toBe(Math.round(299800 * 0.19));
        expect(estimate.totalMin).toBe(299800 + Math.round(299800 * 0.19));
    });

    it('omits tax line values when taxConfig.enabled is false', () => {
        const estimate = calculateQuoteEstimate(
            ['dev-landing-page'],
            {
                organizationType: 'startup',
                organizationSize: '1-10',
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

    it('returns a closed referential range for intermediate complexity without open-ended triggers', () => {
        const estimate = calculateQuoteEstimate(['dev-sitio-corporativo'], {
            organizationType: 'sme',
            organizationSize: '11-50',
            complexity: 'intermediate',
            modality: 'remote',
            additionalNotes: '',
        });

        expect(estimate.isRange).toBe(true);
        expect(estimate.isOpenEnded).toBe(false);
        expect(estimate.requiresHumanEvaluation).toBe(false);
        expect(estimate.subtotalMin).toBe(449900);
        expect(estimate.subtotalMax).toBe(Math.round((449900 * 1.25) / 1000) * 1000);
        expect(estimate.rangeExplanation).toBeTruthy();
        expect(formatEstimateAmount(estimate.subtotalMin, estimate.subtotalMax, estimate.isOpenEnded)).toContain('–');
    });

    it('marks open-ended human evaluation for advanced complexity, 100+ users, or "from" services', () => {
        const advancedEstimate = calculateQuoteEstimate(['sec-diagnostico'], {
            organizationType: 'midsize',
            organizationSize: '11-50',
            complexity: 'advanced',
            modality: 'remote',
            additionalNotes: '',
        });

        expect(advancedEstimate.isOpenEnded).toBe(true);
        expect(advancedEstimate.requiresHumanEvaluation).toBe(true);
        expect(advancedEstimate.subtotalMax).toBeNull();
        expect(
            formatEstimateAmount(
                advancedEstimate.totalMin,
                advancedEstimate.totalMax,
                advancedEstimate.isOpenEnded
            )
        ).toMatch(/^Desde \$/);

        const largeOrgEstimate = calculateQuoteEstimate(['grc-diagnostico'], {
            organizationType: 'midsize',
            organizationSize: '100+',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });
        expect(largeOrgEstimate.isOpenEnded).toBe(true);
        expect(largeOrgEstimate.requiresHumanEvaluation).toBe(true);

        const fromServiceEstimate = calculateQuoteEstimate(['sec-pentest-avanzado'], {
            organizationType: 'sme',
            organizationSize: '1-10',
            complexity: 'basic',
            modality: 'remote',
            additionalNotes: '',
        });
        expect(fromServiceEstimate.isOpenEnded).toBe(true);
        expect(fromServiceEstimate.requiresHumanEvaluation).toBe(true);
    });

    it('builds summary text containing selected services and referential disclaimer', () => {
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
        expect(summary).toContain(formatCLP(109900));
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
