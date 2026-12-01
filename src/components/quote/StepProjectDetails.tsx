import { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Info } from 'lucide-react';
import {
    ORGANIZATION_SIZES,
    ORGANIZATION_TYPES,
    PROJECT_COMPLEXITIES,
    PROJECT_MODALITIES,
    type SelectOption,
} from '../../config/quoteCatalog';
import type { ProjectDetails } from '../../types/quote';
import InfoPopover from './InfoPopover';

interface StepProjectDetailsProps {
    details: ProjectDetails;
    onChange: (updated: ProjectDetails) => void;
    onBack: () => void;
    onContinue: () => void;
}

interface RadioGroupProps<T extends string> {
    legend: string;
    infoTitle: string;
    infoDescription: string;
    options: SelectOption<T>[];
    value: T | '';
    onSelect: (value: T) => void;
    columnsClass?: string;
}

function OptionRadioGroup<T extends string>({
    legend,
    infoTitle,
    infoDescription,
    options,
    value,
    onSelect,
    columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
}: RadioGroupProps<T>) {
    return (
        <fieldset className="space-y-2.5">
            <div className="flex items-center gap-2">
                <legend className="text-sm font-semibold text-heading">
                    {legend} <span className="text-primary">*</span>
                </legend>
                <InfoPopover
                    label={`Información sobre ${legend}`}
                    title={infoTitle}
                    description={infoDescription}
                    align="left"
                />
            </div>
            <div className={`grid ${columnsClass} gap-3`} role="radiogroup" aria-label={legend}>
                {options.map((option) => {
                    const isSelected = value === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => onSelect(option.value)}
                            className={`text-left p-3.5 rounded-xl border transition-all ${
                                isSelected
                                    ? 'bg-primary/10 border-primary shadow-sm'
                                    : 'bg-surface/80 border-border hover:border-primary/40 hover:bg-surface'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-heading">
                                    {option.label}
                                </span>
                                <span
                                    aria-hidden="true"
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                        isSelected ? 'border-primary' : 'border-border'
                                    }`}
                                >
                                    {isSelected && (
                                        <span className="w-2 h-2 rounded-full bg-primary" />
                                    )}
                                </span>
                            </div>
                            <p className="text-xs text-text-muted mt-1 leading-relaxed">
                                {option.description}
                            </p>
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}

const StepProjectDetails = ({
    details,
    onChange,
    onBack,
    onContinue,
}: StepProjectDetailsProps) => {
    const [validationError, setValidationError] = useState<string | null>(null);

    const needsHumanReviewNotice =
        details.complexity === 'advanced' ||
        details.organizationSize === '100+' ||
        details.modality === 'onsite' ||
        details.modality === 'hybrid' ||
        details.organizationType === 'public';

    const updateField = <K extends keyof ProjectDetails>(key: K, val: ProjectDetails[K]) => {
        setValidationError(null);
        onChange({ ...details, [key]: val });
    };

    const handleContinue = () => {
        if (
            !details.organizationType ||
            !details.organizationSize ||
            !details.complexity ||
            !details.modality
        ) {
            setValidationError(
                'Completa tipo de organización, tamaño aproximado, complejidad y modalidad para estimar el alcance.'
            );
            return;
        }
        setValidationError(null);
        onContinue();
    };

    return (
        <section aria-labelledby="step-project-heading" className="space-y-6">
            <div>
                <div className="flex items-center gap-2">
                    <h2
                        id="step-project-heading"
                        className="text-2xl font-bold text-heading tracking-tight"
                    >
                        3. Características del proyecto
                    </h2>
                    <InfoPopover
                        label="Información sobre características del proyecto"
                        title="Paso 3: Contexto y dimensionamiento"
                        description="Estos parámetros ajustan la estimación referencial según el tamaño real de tu organización y determinan cuándo es necesaria una revisión técnica directa."
                        align="left"
                    />
                </div>
                <p className="text-sm text-text-muted mt-1.5">
                    Indícanos el contexto de tu organización para ajustar la referencia de alcance
                    de forma transparente.
                </p>
            </div>

            <div className="space-y-6">
                <OptionRadioGroup
                    legend="Tipo de organización"
                    infoTitle="Tipo de organización"
                    infoDescription="Nos ayuda a contextualizar requisitos operativos o administrativos (por ejemplo, compras públicas o entornos educativos)."
                    options={ORGANIZATION_TYPES}
                    value={details.organizationType}
                    onSelect={(val) => updateField('organizationType', val)}
                    columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                />

                <OptionRadioGroup
                    legend="Tamaño aproximado"
                    infoTitle="Tamaño dentro del alcance"
                    infoDescription="Los valores base corresponden a organizaciones de 51–100 usuarios. Tramos menores ajustan la referencia; más de 100 usuarios activa evaluación personalizada."
                    options={ORGANIZATION_SIZES}
                    value={details.organizationSize}
                    onSelect={(val) => updateField('organizationSize', val)}
                    columnsClass="grid-cols-1 sm:grid-cols-2"
                />

                <OptionRadioGroup
                    legend="Complejidad estimada"
                    infoTitle="Nivel de complejidad"
                    infoDescription="Refleja el esfuerzo técnico esperado (integraciones, criticidad o cantidad de flujos). Los proyectos avanzados requieren validación manual."
                    options={PROJECT_COMPLEXITIES}
                    value={details.complexity}
                    onSelect={(val) => updateField('complexity', val)}
                    columnsClass="grid-cols-1 sm:grid-cols-3"
                />

                <OptionRadioGroup
                    legend="Modalidad"
                    infoTitle="Modalidad de ejecución"
                    infoDescription="El trabajo remoto permite entrega directa. Las modalidades presencial o mixta requieren coordinar logística y agenda en terreno."
                    options={PROJECT_MODALITIES}
                    value={details.modality}
                    onSelect={(val) => updateField('modality', val)}
                    columnsClass="grid-cols-1 sm:grid-cols-3"
                />

                <div>
                    <label
                        htmlFor="additionalNotes"
                        className="block text-sm font-semibold text-heading mb-2"
                    >
                        Descripción adicional del requerimiento{' '}
                        <span className="text-xs font-normal text-text-muted">(Opcional)</span>
                    </label>
                    <textarea
                        id="additionalNotes"
                        rows={3}
                        value={details.additionalNotes}
                        onChange={(e) => updateField('additionalNotes', e.target.value)}
                        placeholder="Ej. Cantidad aproximada de aplicaciones, plazos esperados, integraciones o normativa de interés..."
                        className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm text-text placeholder:text-text-muted/50 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-y"
                    />
                </div>
            </div>

            {needsHumanReviewNotice && (
                <div className="p-4 rounded-xl bg-surface border border-primary/30 flex items-start gap-3 text-sm text-text">
                    <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-heading">
                            Requiere evaluación técnica humana
                        </p>
                        <p className="text-xs text-text-muted mt-1 leading-relaxed">
                            Las características seleccionadas influyen directamente en el esfuerzo
                            operativo. En el resumen evitaremos presentar una cifra definitiva sin
                            validación técnica previa.
                        </p>
                    </div>
                </div>
            )}

            {validationError && (
                <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-accent/10 border border-accent/30 text-accent text-sm flex items-center gap-2.5"
                >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-border bg-surface text-text hover:border-primary/50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a servicios</span>
                </button>

                <button
                    type="button"
                    onClick={handleContinue}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                >
                    <span>Ver resumen de estimación</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </section>
    );
};

export default StepProjectDetails;
