import { Check } from 'lucide-react';
import type { QuoteStep } from '../../types/quote';

interface StepDefinition {
    step: QuoteStep;
    label: string;
    shortLabel: string;
}

const STEPS: StepDefinition[] = [
    { step: 1, label: 'Categoría', shortLabel: 'Categoría' },
    { step: 2, label: 'Servicios', shortLabel: 'Servicios' },
    { step: 3, label: 'Proyecto', shortLabel: 'Proyecto' },
    { step: 4, label: 'Estimación', shortLabel: 'Resumen' },
    { step: 5, label: 'Solicitud', shortLabel: 'Solicitud' },
];

interface QuoteStepperProps {
    currentStep: QuoteStep;
    maxVisitedStep: QuoteStep;
    onSelectStep: (step: QuoteStep) => void;
}

const QuoteStepper = ({
    currentStep,
    maxVisitedStep,
    onSelectStep,
}: QuoteStepperProps) => {
    const progressPercent = ((currentStep - 1) / (STEPS.length - 1)) * 100;

    return (
        <nav aria-label="Progreso del cotizador" className="mb-8">
            <div className="flex items-center justify-between text-xs text-text-muted mb-2.5">
                <span className="font-medium text-heading">
                    Paso {currentStep} de {STEPS.length}: {STEPS[currentStep - 1].label}
                </span>
                <span>{Math.round((currentStep / STEPS.length) * 100)}%</span>
            </div>

            <div className="h-1.5 w-full bg-surface border border-border rounded-full overflow-hidden mb-5">
                <div
                    className="h-full bg-primary transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>

            <ol className="grid grid-cols-5 gap-2">
                {STEPS.map(({ step, label, shortLabel }) => {
                    const isActive = step === currentStep;
                    const isCompleted = step < currentStep;
                    const isReachable = step <= maxVisitedStep;

                    return (
                        <li key={step}>
                            <button
                                type="button"
                                disabled={!isReachable}
                                onClick={() => isReachable && onSelectStep(step)}
                                aria-current={isActive ? 'step' : undefined}
                                className={`w-full flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-2 py-2.5 rounded-lg border text-left transition-all ${
                                    isActive
                                        ? 'bg-primary/10 border-primary text-heading shadow-sm'
                                        : isCompleted
                                          ? 'bg-surface border-border text-text hover:border-primary/50 cursor-pointer'
                                          : isReachable
                                            ? 'bg-surface/60 border-border text-text-muted hover:border-primary/40 cursor-pointer'
                                            : 'bg-surface/30 border-border/50 text-text-muted/50 cursor-not-allowed'
                                }`}
                            >
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                        isActive
                                            ? 'bg-primary text-background'
                                            : isCompleted
                                              ? 'bg-primary/20 text-primary'
                                              : 'bg-background border border-border text-text-muted'
                                    }`}
                                >
                                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : step}
                                </span>
                                <span className="text-[11px] sm:text-xs font-medium truncate">
                                    <span className="hidden md:inline">{label}</span>
                                    <span className="md:hidden">{shortLabel}</span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default QuoteStepper;
