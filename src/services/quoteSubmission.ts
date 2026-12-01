import { SITE_CONFIG } from '../config/site';
import {
    REFERENTIAL_QUOTE_DISCLAIMER,
    buildQuoteSummaryText,
} from '../lib/quoteEstimator';
import type {
    ProjectDetails,
    QuoteEstimate,
    QuoteRequestFormValues,
} from '../types/quote';

const QUOTE_RATE_LIMIT_KEY = 'lastQuoteSubmit';
const RATE_LIMIT_MS = 5 * 60 * 1000;

export interface QuoteSubmissionPayload {
    selectedServiceIds: string[];
    projectDetails: ProjectDetails;
    estimate: QuoteEstimate;
    contact: Omit<QuoteRequestFormValues, '_honeypot'>;
    personalizedEvaluation: boolean;
}

export type QuoteSubmissionResult =
    | { ok: true }
    | { ok: false; reason: 'unconfigured' }
    | { ok: false; reason: 'rate_limit'; minutesLeft: number }
    | { ok: false; reason: 'http_error' | 'network' };

export function isQuoteChannelConfigured(
    endpoint: string = SITE_CONFIG.quoteEndpoint
): boolean {
    return typeof endpoint === 'string' && endpoint.trim().length > 0;
}

export async function submitQuoteRequest(
    payload: QuoteSubmissionPayload,
    options?: {
        endpoint?: string;
        fetchImpl?: typeof fetch;
        nowMs?: number;
    }
): Promise<QuoteSubmissionResult> {
    const endpoint = (options?.endpoint ?? SITE_CONFIG.quoteEndpoint).trim();
    if (!isQuoteChannelConfigured(endpoint)) {
        return { ok: false, reason: 'unconfigured' };
    }

    const now = options?.nowMs ?? Date.now();
    const lastSubmitStr =
        typeof localStorage !== 'undefined' ? localStorage.getItem(QUOTE_RATE_LIMIT_KEY) : null;
    if (lastSubmitStr) {
        const lastSubmit = parseInt(lastSubmitStr, 10);
        if (!Number.isNaN(lastSubmit)) {
            const elapsed = now - lastSubmit;
            if (elapsed < RATE_LIMIT_MS) {
                const minutesLeft = Math.ceil((RATE_LIMIT_MS - elapsed) / 60000);
                return { ok: false, reason: 'rate_limit', minutesLeft };
            }
        }
    }

    const summaryText = buildQuoteSummaryText(
        payload.estimate,
        payload.projectDetails,
        payload.contact,
        payload.personalizedEvaluation
    );

    const requestBody = {
        subject: `Cotización referencial EclipSec — ${payload.contact.organization}`,
        name: payload.contact.name,
        organization: payload.contact.organization,
        email: payload.contact.email,
        phone: payload.contact.phone || undefined,
        projectDescription: payload.contact.projectDescription,
        consentAccepted: payload.contact.consentAccepted,
        personalizedEvaluation: payload.personalizedEvaluation,
        // Only send service IDs & non-authoritative referential summary;
        // backend/team must always re-validate prices from its authoritative catalog.
        selectedServiceIds: payload.selectedServiceIds,
        projectDetails: {
            organizationType: payload.projectDetails.organizationType,
            organizationSize: payload.projectDetails.organizationSize,
            complexity: payload.projectDetails.complexity,
            modality: payload.projectDetails.modality,
            additionalNotes: payload.projectDetails.additionalNotes,
        },
        referentialSummary: summaryText,
        referentialDisclaimer: REFERENTIAL_QUOTE_DISCLAIMER,
    };

    const fetchFn = options?.fetchImpl ?? fetch;

    try {
        const response = await fetchFn(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            return { ok: false, reason: 'http_error' };
        }

        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(QUOTE_RATE_LIMIT_KEY, now.toString());
        }

        return { ok: true };
    } catch {
        return { ok: false, reason: 'network' };
    }
}
