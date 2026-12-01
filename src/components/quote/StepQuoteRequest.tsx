import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    AlertCircle,
    ArrowLeft,
    Check,
    Copy,
    Loader2,
    Lock,
    Mail,
    Send,
    ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { buildQuoteSummaryText, formatEstimateAmount } from '../../lib/quoteEstimator';
import {
    isQuoteChannelConfigured,
    submitQuoteRequest,
} from '../../services/quoteSubmission';
import type {
    ProjectDetails,
    QuoteEstimate,
    QuoteRequestFormValues,
} from '../../types/quote';
import InfoPopover from './InfoPopover';

const quoteRequestSchema = z.object({
    name: z.string().trim().min(2, { message: 'Ingresa tu nombre completo.' }),
    organization: z
        .string()
        .trim()
        .min(2, { message: 'Ingresa el nombre de tu organización o proyecto.' }),
    email: z.string().trim().email({ message: 'Ingresa un correo electrónico válido.' }),
    phone: z.string().trim().optional(),
    projectDescription: z
        .string()
        .trim()
        .min(10, { message: 'Describe brevemente tu proyecto (mínimo 10 caracteres).' }),
    consentAccepted: z.boolean().refine((val) => val === true, {
        message: 'Debes autorizar el contacto y tratamiento de tus datos para enviar la solicitud.',
    }),
    _honeypot: z.string().optional(),
});

interface StepQuoteRequestProps {
    selectedServiceIds: string[];
    details: ProjectDetails;
    estimate: QuoteEstimate;
    personalizedEvaluation: boolean;
    onBack: () => void;
    onResetQuote: () => void;
}

const StepQuoteRequest = ({
    selectedServiceIds,
    details,
    estimate,
    personalizedEvaluation,
    onBack,
    onResetQuote,
}: StepQuoteRequestProps) => {
    const channelConfigured = isQuoteChannelConfigured();
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [unconfiguredNotice, setUnconfiguredNotice] = useState<boolean>(!channelConfigured);
    const [isSuccess, setIsSuccess] = useState(false);
    const [copied, setCopied] = useState(false);

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors, isSubmitting },
    } = useForm<QuoteRequestFormValues>({
        resolver: zodResolver(quoteRequestSchema),
        defaultValues: {
            name: '',
            organization: '',
            email: '',
            phone: '',
            projectDescription: details.additionalNotes.trim(),
            consentAccepted: false,
            _honeypot: '',
        },
    });

    const handleCopySummary = async () => {
        const currentValues = getValues();
        const text = buildQuoteSummaryText(
            estimate,
            details,
            currentValues,
            personalizedEvaluation
        );
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
            }
        } catch {
            // Clipboard unavailable in restricted context
        }
    };

    const buildMailtoHref = () => {
        const currentValues = getValues();
        const summary = buildQuoteSummaryText(
            estimate,
            details,
            currentValues,
            personalizedEvaluation
        );
        const subject = encodeURIComponent(
            `Solicitud de cotización EclipSec${
                currentValues.organization ? ` — ${currentValues.organization}` : ''
            }`
        );
        const body = encodeURIComponent(summary);
        return `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
    };

    const onSubmit = async (data: QuoteRequestFormValues) => {
        setSubmitError(null);
        if (data._honeypot) return;

        const result = await submitQuoteRequest({
            selectedServiceIds,
            projectDetails: details,
            estimate,
            contact: {
                name: data.name,
                organization: data.organization,
                email: data.email,
                phone: data.phone,
                projectDescription: data.projectDescription,
                consentAccepted: data.consentAccepted,
            },
            personalizedEvaluation,
        });

        if (result.ok) {
            setIsSuccess(true);
            return;
        }

        if (result.reason === 'unconfigured') {
            setUnconfiguredNotice(true);
            setSubmitError(
                `El canal de envío automático no está configurado en este entorno. Puedes copiar el resumen o enviarlo directamente a ${SITE_CONFIG.email}.`
            );
        } else if (result.reason === 'rate_limit') {
            setSubmitError(
                `Ya enviaste una solicitud reciente. Por favor espera ${result.minutesLeft} minuto(s) antes de volver a intentarlo.`
            );
        } else {
            setSubmitError(
                `No fue posible enviar la solicitud en este momento. Intenta nuevamente o escríbenos directamente a ${SITE_CONFIG.email}.`
            );
        }
    };

    if (isSuccess) {
        return (
            <section
                aria-labelledby="quote-success-heading"
                className="bg-surface border border-border rounded-2xl p-8 text-center space-y-5"
            >
                <div className="w-14 h-14 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                    <h2 id="quote-success-heading" className="text-2xl font-bold text-heading">
                        Solicitud comercial enviada
                    </h2>
                    <p className="text-sm text-text-muted leading-relaxed">
                        Recibimos tu estimación referencial y los detalles del proyecto. Nuestro
                        equipo evaluará el alcance técnico y te contactará por correo para entregar
                        una propuesta formal.
                    </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={onResetQuote}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-background bg-primary hover:bg-primary-hover transition-colors"
                    >
                        Iniciar nueva estimación
                    </button>
                </div>
            </section>
        );
    }

    const totalText = estimate.isCustomEvaluationOnly
        ? 'Evaluación personalizada (> 100 usuarios)'
        : formatEstimateAmount(
              estimate.totalMin,
              estimate.totalMax,
              estimate.isOpenEnded
          );

    return (
        <section aria-labelledby="step-request-heading" className="space-y-6">
            <div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <h2
                        id="step-request-heading"
                        className="text-2xl font-bold text-heading tracking-tight"
                    >
                        5. Solicitud de cotización formal
                    </h2>
                    <InfoPopover
                        label="Información sobre solicitud formal"
                        title="Paso 5: Revisión comercial"
                        description="Tu solicitud envía los servicios seleccionados y características del proyecto al equipo de EclipSec para elaborar una propuesta formal, sin compromiso automático."
                        align="left"
                    />
                    {personalizedEvaluation && (
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30">
                            Evaluación personalizada
                        </span>
                    )}
                </div>
                <p className="text-sm text-text-muted mt-1.5">
                    Completa tus datos de contacto para que EclipSec evalúe formalmente tu
                    requerimiento (estimación referencial actual:{' '}
                    <span className="font-mono font-semibold text-heading">{totalText}</span>).
                </p>
            </div>

            {unconfiguredNotice && (
                <div
                    role="status"
                    className="p-4 rounded-xl bg-surface border border-primary/35 space-y-3"
                >
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div className="text-xs text-text-muted leading-relaxed space-y-1">
                            <p className="font-semibold text-heading text-sm">
                                Envío automático pendiente de configuración comercial
                            </p>
                            <p>
                                Este entorno aún no tiene configurado un endpoint de envío
                                comercial. Para no simular un envío inexistente, puedes copiar tu
                                resumen estructurado o enviarlo directamente por correo a{' '}
                                <span className="font-mono text-heading">{SITE_CONFIG.email}</span>.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2.5 pl-8">
                        <button
                            type="button"
                            onClick={handleCopySummary}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-background border border-border text-heading hover:border-primary/50 transition-colors"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-green-500" />
                                    <span>Resumen copiado</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copiar resumen de cotización</span>
                                </>
                            )}
                        </button>
                        <a
                            href={buildMailtoHref()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-primary text-background hover:bg-primary-hover transition-colors"
                        >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Enviar por correo</span>
                        </a>
                    </div>
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="bg-surface border border-border rounded-2xl p-6 space-y-5"
            >
                {submitError && (
                    <div
                        role="alert"
                        className="p-3.5 rounded-lg bg-accent/10 border border-accent/30 text-accent text-sm flex items-start gap-2.5"
                    >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                    </div>
                )}

                <input
                    type="text"
                    {...register('_honeypot')}
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    autoComplete="off"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="quote-name"
                            className="block text-sm font-semibold text-heading mb-1.5"
                        >
                            Nombre <span className="text-primary">*</span>
                        </label>
                        <input
                            id="quote-name"
                            type="text"
                            {...register('name')}
                            placeholder="Ej. Camila Rojas"
                            className="w-full px-4 py-2.5 bg-background/70 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                        {errors.name && (
                            <p className="text-accent text-xs mt-1">{errors.name.message}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="quote-organization"
                            className="block text-sm font-semibold text-heading mb-1.5"
                        >
                            Organización <span className="text-primary">*</span>
                        </label>
                        <input
                            id="quote-organization"
                            type="text"
                            {...register('organization')}
                            placeholder="Ej. Empresa SpA"
                            className="w-full px-4 py-2.5 bg-background/70 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                        {errors.organization && (
                            <p className="text-accent text-xs mt-1">
                                {errors.organization.message}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="quote-email"
                            className="block text-sm font-semibold text-heading mb-1.5"
                        >
                            Correo electrónico <span className="text-primary">*</span>
                        </label>
                        <input
                            id="quote-email"
                            type="email"
                            {...register('email')}
                            placeholder="contacto@empresa.cl"
                            className="w-full px-4 py-2.5 bg-background/70 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                        {errors.email && (
                            <p className="text-accent text-xs mt-1">{errors.email.message}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="quote-phone"
                            className="block text-sm font-semibold text-heading mb-1.5"
                        >
                            Teléfono{' '}
                            <span className="text-xs font-normal text-text-muted">(Opcional)</span>
                        </label>
                        <input
                            id="quote-phone"
                            type="tel"
                            {...register('phone')}
                            placeholder="+56 9 1234 5678"
                            className="w-full px-4 py-2.5 bg-background/70 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="quote-description"
                        className="block text-sm font-semibold text-heading mb-1.5"
                    >
                        Descripción del proyecto <span className="text-primary">*</span>
                    </label>
                    <textarea
                        id="quote-description"
                        rows={4}
                        {...register('projectDescription')}
                        placeholder="Cuéntanos objetivos, sistemas involucrados, plazos deseados o contexto relevante..."
                        className="w-full px-4 py-2.5 bg-background/70 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-y"
                    />
                    {errors.projectDescription && (
                        <p className="text-accent text-xs mt-1">
                            {errors.projectDescription.message}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            {...register('consentAccepted')}
                            className="mt-1 h-4 w-4 rounded border-border accent-primary shrink-0"
                        />
                        <span className="text-xs text-text-muted leading-relaxed">
                            Autorizo a EclipSec a contactarme para responder esta solicitud y tratar
                            únicamente los datos proporcionados con fines de evaluación comercial,
                            bajo confidencialidad.
                        </span>
                    </label>
                    {errors.consentAccepted && (
                        <p className="text-accent text-xs">{errors.consentAccepted.message}</p>
                    )}
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-border bg-background text-text hover:border-primary/50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Volver al resumen</span>
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-background bg-primary hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Enviando solicitud...</span>
                            </>
                        ) : (
                            <>
                                <span>Enviar solicitud a EclipSec</span>
                                <Send className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </div>

                <p className="text-[11px] text-text-muted/75 flex items-center gap-1.5 pt-1">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>
                        No solicitamos credenciales ni accesos sensibles en este formulario. Los
                        precios definitivos son validados internamente por EclipSec.
                    </span>
                </p>
            </form>
        </section>
    );
};

export default StepQuoteRequest;
