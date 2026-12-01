import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Calculator } from 'lucide-react';
import QuoteLiveSummary from '../components/quote/QuoteLiveSummary';
import QuoteStepper from '../components/quote/QuoteStepper';
import QuoteUserGuideModal from '../components/quote/QuoteUserGuideModal';
import GlossaryLegend from '../components/ui/GlossaryLegend';
import StepCategory from '../components/quote/StepCategory';
import StepEstimateSummary from '../components/quote/StepEstimateSummary';
import StepProjectDetails from '../components/quote/StepProjectDetails';
import StepQuoteRequest from '../components/quote/StepQuoteRequest';
import StepServices from '../components/quote/StepServices';
import {
    QUOTE_CATEGORIES,
    QUOTE_SERVICES,
    getCategoryById,
} from '../config/quoteCatalog';
import { calculateQuoteEstimate } from '../lib/quoteEstimator';
import type { ProjectDetails, QuoteCategoryId, QuoteStep } from '../types/quote';

const INITIAL_PROJECT_DETAILS: ProjectDetails = {
    organizationType: '',
    organizationSize: '',
    complexity: '',
    modality: '',
    additionalNotes: '',
};

const Quote = () => {
    const [searchParams] = useSearchParams();
    const initialServiceParam = searchParams.get('servicio');
    const preselectedService = initialServiceParam
        ? QUOTE_SERVICES.find((s) => s.id === initialServiceParam)
        : undefined;

    const initialCategoryParam = searchParams.get('categoria');
    const resolvedInitialCategory: QuoteCategoryId = preselectedService
        ? preselectedService.categoryId
        : initialCategoryParam && getCategoryById(initialCategoryParam)
          ? (initialCategoryParam as QuoteCategoryId)
          : QUOTE_CATEGORIES[0].id;

    const [currentStep, setCurrentStep] = useState<QuoteStep>(preselectedService ? 2 : 1);
    const [maxVisitedStep, setMaxVisitedStep] = useState<QuoteStep>(preselectedService ? 2 : 1);
    const [activeCategoryId, setActiveCategoryId] =
        useState<QuoteCategoryId>(resolvedInitialCategory);
    const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
        preselectedService ? [preselectedService.id] : []
    );
    const [projectDetails, setProjectDetails] =
        useState<ProjectDetails>(INITIAL_PROJECT_DETAILS);
    const [personalizedEvaluation, setPersonalizedEvaluation] = useState(false);
    const [guideOpen, setGuideOpen] = useState(false);

    const estimate = useMemo(
        () => calculateQuoteEstimate(selectedServiceIds, projectDetails),
        [selectedServiceIds, projectDetails]
    );

    const goToStep = (step: QuoteStep) => {
        setCurrentStep(step);
        setMaxVisitedStep((prev) => (step > prev ? step : prev));
    };

    const handleToggleService = (serviceId: string) => {
        setSelectedServiceIds((prev) =>
            prev.includes(serviceId)
                ? prev.filter((id) => id !== serviceId)
                : [...prev, serviceId]
        );
    };

    const handleRemoveService = (serviceId: string) => {
        setSelectedServiceIds((prev) => {
            const next = prev.filter((id) => id !== serviceId);
            if (next.length === 0 && currentStep > 2) {
                setCurrentStep(2);
            }
            return next;
        });
    };

    const handleRequestEvaluation = () => {
        setPersonalizedEvaluation(true);
        if (selectedServiceIds.length === 0) {
            goToStep(2);
            return;
        }
        goToStep(5);
    };

    const handleResetQuote = () => {
        setSelectedServiceIds([]);
        setProjectDetails(INITIAL_PROJECT_DETAILS);
        setPersonalizedEvaluation(false);
        setActiveCategoryId(QUOTE_CATEGORIES[0].id);
        setCurrentStep(1);
        setMaxVisitedStep(1);
    };

    return (
        <div className="container mx-auto px-4 pt-24 pb-16 md:pt-28 md:pb-24">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
                >
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold uppercase tracking-wider mb-4">
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Cotizador referencial EclipSec</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-bold text-heading tracking-tight">
                            Cotiza tu proyecto
                        </h1>
                        <p className="text-base md:text-lg text-text-muted mt-3 leading-relaxed">
                            Selecciona los servicios y el contexto de tu organización para obtener una
                            estimación referencial transparente. Toda cotización formal se valida junto
                            a nuestro equipo técnico.
                        </p>
                    </div>

                    <div className="shrink-0 w-full md:w-auto">
                        <button
                            type="button"
                            onClick={() => setGuideOpen(true)}
                            className="w-full md:w-auto group flex items-center gap-3.5 px-5 py-3.5 rounded-xl border border-primary/45 bg-gradient-to-br from-primary/15 via-surface to-surface text-left hover:border-primary hover:shadow-[0_0_24px_rgba(211,47,47,0.2)] transition-all"
                        >
                            <span className="w-10 h-10 rounded-lg bg-primary text-background flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <BookOpen className="w-5 h-5" />
                            </span>
                            <span className="flex flex-col">
                                <span className="text-sm font-bold text-heading group-hover:text-primary transition-colors">
                                    Guía de usuario
                                </span>
                                <span className="text-xs text-text-muted">
                                    ¿Cómo funciona la estimación? Ver pasos
                                </span>
                            </span>
                        </button>
                    </div>
                </motion.div>

                <QuoteStepper
                    currentStep={currentStep}
                    maxVisitedStep={maxVisitedStep}
                    onSelectStep={(step) => {
                        if (step > 2 && selectedServiceIds.length === 0) {
                            setCurrentStep(2);
                            return;
                        }
                        setCurrentStep(step);
                    }}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8">
                        <QuoteLiveSummary
                            variant="mobile"
                            estimate={estimate}
                            currentStep={currentStep}
                            onRemoveService={handleRemoveService}
                            onRequestEvaluation={handleRequestEvaluation}
                        />

                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            {currentStep === 1 && (
                                <StepCategory
                                    activeCategoryId={activeCategoryId}
                                    selectedServiceIds={selectedServiceIds}
                                    onSelectCategory={setActiveCategoryId}
                                    onContinue={() => goToStep(2)}
                                />
                            )}

                            {currentStep === 2 && (
                                <StepServices
                                    activeCategoryId={activeCategoryId}
                                    selectedServiceIds={selectedServiceIds}
                                    onChangeCategoryTab={setActiveCategoryId}
                                    onToggleService={handleToggleService}
                                    onBack={() => goToStep(1)}
                                    onContinue={() => goToStep(3)}
                                />
                            )}

                            {currentStep === 3 && (
                                <StepProjectDetails
                                    details={projectDetails}
                                    onChange={setProjectDetails}
                                    onBack={() => goToStep(2)}
                                    onContinue={() => goToStep(4)}
                                />
                            )}

                            {currentStep === 4 && (
                                <StepEstimateSummary
                                    estimate={estimate}
                                    details={projectDetails}
                                    onEditServices={() => goToStep(2)}
                                    onBack={() => goToStep(3)}
                                    onRequestFormalQuote={(personalized) => {
                                        setPersonalizedEvaluation(personalized);
                                        goToStep(5);
                                    }}
                                />
                            )}

                            {currentStep === 5 && (
                                <StepQuoteRequest
                                    selectedServiceIds={selectedServiceIds}
                                    details={projectDetails}
                                    estimate={estimate}
                                    personalizedEvaluation={personalizedEvaluation}
                                    onBack={() => goToStep(4)}
                                    onResetQuote={handleResetQuote}
                                />
                            )}
                        </motion.div>
                    </div>

                    <div className="hidden lg:block lg:col-span-4">
                        <QuoteLiveSummary
                            variant="desktop"
                            estimate={estimate}
                            currentStep={currentStep}
                            onRemoveService={handleRemoveService}
                            onRequestEvaluation={handleRequestEvaluation}
                        />
                    </div>
                </div>

                <div className="mt-10">
                    <GlossaryLegend />
                </div>
            </div>

            <QuoteUserGuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
        </div>
    );
};

export default Quote;
