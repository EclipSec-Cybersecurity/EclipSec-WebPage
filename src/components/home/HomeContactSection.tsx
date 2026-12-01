import { ArrowRight, Mail, MapPin, Send, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { NAV_ROUTES, SITE_CONFIG } from '../../config/site';
import { useContactForm } from '../../hooks/useContactForm';

const HomeContactSection = () => {
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isSubmitSuccessful,
        apiError,
        resetFormStatus,
    } = useContactForm('');

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Commercial CTA + direct channel */}
            <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                    <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                        Contacto comercial
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">
                        Conversemos sobre tu proyecto
                    </h2>
                    <p className="text-sm md:text-base text-text-muted leading-relaxed">
                        Cuéntanos tus objetivos o envía una consulta directa. Respondemos con
                        criterio técnico y total confidencialidad.
                    </p>
                </div>

                <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3.5 p-4 rounded-xl bg-surface/70 border border-border">
                        <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs text-text-muted">Correo corporativo</p>
                            <a
                                href={`mailto:${SITE_CONFIG.email}`}
                                className="font-mono text-sm font-semibold text-heading hover:text-primary transition-colors"
                            >
                                {SITE_CONFIG.email}
                            </a>
                        </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 rounded-xl bg-surface/70 border border-border">
                        <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs text-text-muted">Cobertura</p>
                            <p className="text-sm font-semibold text-heading">
                                Coquimbo, Chile — Atención remota y presencial
                            </p>
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <Link
                        to={NAV_ROUTES.quote}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
                    >
                        <span>Ir al cotizador paso a paso</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            {/* Existing Contact Form Hook */}
            <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6 md:p-8 shadow-xl">
                {isSubmitSuccessful ? (
                    <div className="text-center py-12 space-y-4">
                        <div className="w-14 h-14 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto">
                            <ShieldCheck className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold text-heading">
                            {t('common.form.success_title')}
                        </h3>
                        <p className="text-sm text-text-muted max-w-sm mx-auto">
                            {t('common.form.success_desc')}
                        </p>
                        <button
                            type="button"
                            onClick={() => resetFormStatus()}
                            className="text-sm text-primary hover:text-primary-hover underline"
                        >
                            {t('common.form.send_another')}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        {apiError && (
                            <div
                                role="alert"
                                className="p-3.5 bg-accent/10 border border-accent/25 rounded-lg text-sm text-accent"
                            >
                                {apiError}
                            </div>
                        )}

                        <input
                            type="text"
                            {...register('_honeypot')}
                            style={{ display: 'none' }}
                            tabIndex={-1}
                            autoComplete="off"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="home-contact-name"
                                    className="block text-sm font-semibold text-heading mb-1.5"
                                >
                                    {t('common.form.name_label')}
                                </label>
                                <input
                                    id="home-contact-name"
                                    type="text"
                                    {...register('name')}
                                    placeholder="Ej. Matías Valdés"
                                    className="w-full px-4 py-2.5 bg-background/60 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                />
                                {errors.name && (
                                    <p className="text-accent text-xs mt-1">{errors.name.message}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="home-contact-company"
                                    className="block text-sm font-semibold text-heading mb-1.5"
                                >
                                    {t('common.form.company_label')}{' '}
                                    <span className="text-xs font-normal text-text-muted">
                                        ({t('common.form.optional')})
                                    </span>
                                </label>
                                <input
                                    id="home-contact-company"
                                    type="text"
                                    {...register('company')}
                                    placeholder="Ej. Organización SpA"
                                    className="w-full px-4 py-2.5 bg-background/60 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="home-contact-email"
                                className="block text-sm font-semibold text-heading mb-1.5"
                            >
                                {t('common.form.email_label')}
                            </label>
                            <input
                                id="home-contact-email"
                                type="email"
                                {...register('email')}
                                placeholder="correo@organizacion.cl"
                                className="w-full px-4 py-2.5 bg-background/60 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                            {errors.email && (
                                <p className="text-accent text-xs mt-1">{errors.email.message}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="home-contact-message"
                                className="block text-sm font-semibold text-heading mb-1.5"
                            >
                                {t('common.form.message_label')}
                            </label>
                            <textarea
                                id="home-contact-message"
                                rows={3}
                                {...register('message')}
                                placeholder={t('common.form.message_placeholder')}
                                className="w-full px-4 py-2.5 bg-background/60 border border-border rounded-lg text-sm text-text placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-y"
                            />
                            {errors.message && (
                                <p className="text-accent text-xs mt-1">{errors.message.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-background bg-primary hover:bg-primary-hover rounded-lg transition-colors disabled:opacity-50"
                        >
                            <span>
                                {isSubmitting ? t('common.loading') : t('common.form.send_btn')}
                            </span>
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default HomeContactSection;
