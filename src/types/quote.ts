export type QuoteCategoryId =
    | 'offensive-security'
    | 'grc'
    | 'business-continuity'
    | 'software-devsecops'
    | 'training';

export type PricingType = 'fixed' | 'from';

export interface QuoteCategory {
    id: QuoteCategoryId;
    order: string;
    name: string;
    shortName: string;
    description: string;
}

export interface QuoteService {
    id: string;
    categoryId: QuoteCategoryId;
    name: string;
    description: string;
    basePrice: number;
    pricingType: PricingType;
}

export type OrganizationType = 'startup' | 'sme' | 'education' | 'public' | 'midsize';
export type OrganizationSize = '1-10' | '11-50' | '51-100' | '100+';
export type ProjectComplexity = 'basic' | 'intermediate' | 'advanced';
export type ProjectModality = 'remote' | 'onsite' | 'hybrid';

export interface ProjectDetails {
    organizationType: OrganizationType | '';
    organizationSize: OrganizationSize | '';
    complexity: ProjectComplexity | '';
    modality: ProjectModality | '';
    additionalNotes: string;
}

export interface QuoteTaxConfig {
    enabled: boolean;
    label: string;
    rate: number;
    pricesIncludeTax: boolean;
    note: string;
}

export interface ServicePriceInput {
    basePrice: number;
    organizationSize: OrganizationSize | '';
    complexity: ProjectComplexity | '';
    categoryId: QuoteCategoryId;
    serviceId: string;
    pricingType?: PricingType;
}

export interface ServicePriceResult {
    basePrice: number;
    adjustedPrice: number | null;
    isCustomEvaluationOnly: boolean;
    requiresHumanEvaluation: boolean;
    isRange: boolean;
}

export interface PricedQuoteService extends QuoteService {
    adjustedPrice: number | null;
}

export interface QuoteEstimate {
    services: QuoteService[];
    pricedServices: PricedQuoteService[];
    baseSubtotal: number;
    isCustomEvaluationOnly: boolean;
    subtotalMin: number | null;
    subtotalMax: number | null;
    taxEnabled: boolean;
    taxLabel: string;
    taxRate: number;
    taxMin: number | null;
    taxMax: number | null;
    totalMin: number | null;
    totalMax: number | null;
    organizationSizeLabel: string;
    complexityLabel: string;
    isRange: boolean;
    isOpenEnded: boolean;
    requiresHumanEvaluation: boolean;
    scopeFactors: string[];
    rangeExplanation: string | null;
    adjustmentNote: string;
    taxNote: string;
}

export interface QuoteRequestFormValues {
    name: string;
    organization: string;
    email: string;
    phone?: string;
    projectDescription: string;
    consentAccepted: boolean;
    _honeypot?: string;
}

export type QuoteStep = 1 | 2 | 3 | 4 | 5;
