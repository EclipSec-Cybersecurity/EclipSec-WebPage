import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import QuoteLiveSummary from '../components/quote/QuoteLiveSummary';
import QuoteStepper from '../components/quote/QuoteStepper';
import StepCategory from '../components/quote/StepCategory';
import StepEstimateSummary from '../components/quote/StepEstimateSummary';
import StepProjectDetails from '../components/quote/StepProjectDetails';
import StepQuoteRequest from '../components/quote/StepQuoteRequest';
import StepServices from '../components/quote/StepServices';
import { QUOTE_CATEGORIES, getCategoryById } from '../config/quoteCatalog';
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
    const initialCategoryParam = searchParams.get('categoria');
    const resolvedInitialCategory: QuoteCategoryId =
        initialCategoryParam && getCategoryById(initialCategoryParam)
            ? (initialCategoryParam as QuoteCategoryId)
            : QUOTE_CATEGORIES[0].id;

    const [currentStep, setCurrentStep] = useState<QuoteStep>(1);
    const [maxVisitedStep, setMaxVisitedStep] = useState<QuoteStep>(1);
    const [activeCategoryId, setActiveCategoryId] =
        useState<QuoteCategoryId>(resolvedInitialCategory);
    const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
    const [projectDetails, setProjectDetails] =
        useState<ProjectDetails>(INITIAL_PROJECT_DETAILS);
    const [personalizedEvaluation, setPersonalizedEvaluation] = useState(false);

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
                    className="max-w-3xl mb-10"
                >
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
            </div>
        </div>
    );
};

export default Quote;
