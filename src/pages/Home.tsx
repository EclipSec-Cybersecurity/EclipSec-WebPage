import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { QUOTE_CATEGORIES, getServicesByCategory } from '../config/quoteCatalog';
import HeroVisual from '../components/home/HeroVisual';
import FaqAccordion from '../components/home/FaqAccordion';
import HomeContactSection from '../components/home/HomeContactSection';
import type { QuoteCategoryId } from '../types/quote';

const VALUE_PILLARS = [
    {
        order: '01',
        title: 'Identificar riesgos',
        description:
            'Detectamos vulnerabilidades técnicas, brechas de configuración y puntos de exposición antes de que afecten la operación.',
    },
    {
        order: '02',
        title: 'Fortalecer infraestructura',
        description:
            'Aplicamos endurecimiento técnico, buenas prácticas de arquitectura y controles organizacionales realistas.',
    },
    {
        order: '03',
        title: 'Desarrollar soluciones',
        description:
            'Construimos aplicaciones web, APIs y automatizaciones con prácticas DevSecOps integradas desde el diseño.',
    },
    {
        order: '04',
        title: 'Mejorar continuidad y gestión',
        description:
            'Estructuramos respaldos, objetivos de recuperación y documentación operativa para sostener el negocio ante incidentes.',
    },
];

const SERVICE_BENEFITS: Record<QuoteCategoryId, string[]> = {
    'offensive-security': [
        'Evaluación controlada con alcance autorizado por escrito',
        'Priorización técnica de hallazgos según riesgo real',
        'Recomendaciones accionables para remediación',
    ],
    grc: [
        'Diagnóstico de madurez y análisis de brechas (Gap Analysis)',
        'Políticas, procedimientos y clasificación de activos',
        'Hoja de ruta progresiva adaptada al tamaño del equipo',
    ],
    'business-continuity': [
        'Revisión y estrategia de respaldos con verificación práctica',
        'Definición de objetivos RTO/RPO y planes DRP',
        'Simulaciones guiadas para validar respuesta ante incidentes',
    ],
    'software-devsecops': [
        'Sitios corporativos, sistemas web a medida y APIs REST',
        'Automatización de procesos operativos repetitivos',
        'Implementación y revisión de seguridad en pipelines CI/CD',
    ],
    training: [
        'Charlas y talleres prácticos adaptados al público objetivo',
        'Prevención de phishing e ingeniería social en equipos',
        'Simulaciones autorizadas con retroalimentación clara',
    ],
};

const WORKFLOW_STEPS = [
    {
        order: '01',
        title: 'Levantamiento de necesidades',
        description:
            'Comprendemos el contexto de tu organización, sus sistemas prioritarios y objetivos.',
    },
    {
        order: '02',
        title: 'Evaluación y planificación',
        description:
            'Definimos alcance, modalidad, criterios técnicos, plazos y propuesta formal.',
    },
    {
        order: '03',
        title: 'Ejecución del servicio',
        description:
            'Realizamos las pruebas, consultoría o desarrollo con comunicación directa y ordenada.',
    },
    {
        order: '04',
        title: 'Entrega de resultados',
        description:
            'Presentamos informes ejecutivos, documentación técnica o software listo para operar.',
    },
    {
        order: '05',
        title: 'Seguimiento y mejora',
        description:
            'Acompañamos la revisión de hallazgos, ajustes posteriores y evolución continua.',
    },
];

const Home = () => {
    const { t } = useTranslation();

    return (
        <div className="relative overflow-hidden">
            {/* Subtle top radial accent */}
            <div className="absolute inset-0 z-0 bg-background pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-[560px] bg-[radial-gradient(circle_at_50%_0%,rgba(211,47,47,0.12),transparent_65%)]" />
            </div>

            {/* Subtle architectural grid overlay */}
            <div
                aria-hidden="true"
                className="fixed inset-0 pointer-events-none z-0"
                style={{
                    opacity: 'var(--grid-opacity)',
                    backgroundImage:
                        'linear-gradient(var(--color-grid) 1px, transparent 1px), linear-gradient(90deg, var(--color-grid) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                }}
            />

            {/* A. Hero */}
            <section className="relative z-10 container mx-auto px-4 pt-28 pb-16 md:pt-32 md:pb-24">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-7 space-y-6 text-center lg:text-left"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-xs font-code uppercase tracking-wider text-primary font-semibold">
                            <span>Ciberseguridad · Consultoría · Software</span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-heading tracking-tight leading-[1.1]">
                            {t('hero.title')}
                        </h1>

                        <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            {t('hero.subtitle')}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                            <Link
                                to={NAV_ROUTES.quote}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold text-background bg-primary rounded-lg hover:bg-primary-hover transition-all hover:-translate-y-0.5 shadow-[0_0_20px_rgba(211,47,47,0.3)]"
                            >
                                <span>{t('hero.cta')}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            <Link
                                to={NAV_ROUTES.services}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-heading bg-surface border border-border rounded-lg hover:border-primary/60 transition-colors"
                            >
                                <span>{t('hero.cta_secondary')}</span>
                            </Link>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.55, delay: 0.1 }}
                        className="lg:col-span-5"
                    >
                        <HeroVisual />
                    </motion.div>
                </div>
            </section>

            {/* B. Propuesta de valor */}
            <section
                aria-labelledby="value-prop-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="max-w-2xl">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Propuesta de valor
                        </span>
                        <h2
                            id="value-prop-heading"
                            className="text-3xl md:text-4xl font-bold text-heading mt-2 tracking-tight"
                        >
                            Ingeniería y seguridad aplicadas al negocio real
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {VALUE_PILLARS.map((pillar, index) => (
                            <motion.div
                                key={pillar.order}
                                initial={{ opacity: 0, y: 14 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-40px' }}
                                transition={{ duration: 0.4, delay: index * 0.06 }}
                                className="relative overflow-hidden bg-surface/75 border border-border rounded-xl p-6 space-y-3 hover:border-primary/50 transition-colors"
                            >
                                <div className="absolute top-0 left-0 h-0.5 w-10 bg-primary" />
                                <span className="font-code text-xs font-bold text-primary tracking-widest block">
                                    {pillar.order}
                                </span>
                                <h3 className="text-lg font-bold text-heading">{pillar.title}</h3>
                                <p className="text-sm text-text-muted leading-relaxed">
                                    {pillar.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* C. Servicios (5 líneas de negocio) */}
            <section
                aria-labelledby="services-overview-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div className="max-w-2xl">
                            <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                                Líneas de servicio
                            </span>
                            <h2
                                id="services-overview-heading"
                                className="text-3xl md:text-4xl font-bold text-heading mt-2 tracking-tight"
                            >
                                Cinco áreas especializadas para proteger y construir
                            </h2>
                        </div>
                        <Link
                            to={NAV_ROUTES.services}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors shrink-0"
                        >
                            <span>Ver detalle completo de servicios</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {QUOTE_CATEGORIES.map((category, index) => {
                            const serviceCount = getServicesByCategory(category.id).length;
                            const benefits = SERVICE_BENEFITS[category.id];

                            return (
                                <motion.article
                                    key={category.id}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-40px' }}
                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                    className="group relative overflow-hidden bg-surface/80 border border-border rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-primary/50 transition-colors"
                                >
                                    <div className="absolute top-0 left-0 h-0.5 w-12 bg-primary/70 group-hover:w-full group-hover:bg-primary transition-all duration-300" />

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-background border border-border text-primary">
                                                {category.order}
                                            </span>
                                            <span className="font-code text-xs text-text-muted">
                                                {serviceCount} servicios
                                            </span>
                                        </div>

                                        <div>
                                            <h3 className="text-xl font-bold text-heading group-hover:text-primary transition-colors">
                                                {category.name}
                                            </h3>
                                            <p className="text-sm text-text-muted mt-1.5 leading-relaxed">
                                                {category.description}
                                            </p>
                                        </div>

                                        <ul className="space-y-2 pt-1">
                                            {benefits.map((benefit) => (
                                                <li
                                                    key={benefit}
                                                    className="flex items-start gap-2.5 text-xs text-text-muted leading-relaxed"
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5"
                                                    />
                                                    <span>{benefit}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="pt-4 border-t border-border/70">
                                        <Link
                                            to={`${NAV_ROUTES.quote}?categoria=${category.id}`}
                                            className="inline-flex items-center gap-2 text-sm font-semibold text-heading group-hover:text-primary transition-colors"
                                        >
                                            <span>Cotizar {category.shortName}</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                        </Link>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* D. Cómo trabajamos */}
            <section
                aria-labelledby="workflow-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="max-w-2xl">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Metodología
                        </span>
                        <h2
                            id="workflow-heading"
                            className="text-3xl md:text-4xl font-bold text-heading mt-2 tracking-tight"
                        >
                            Cómo trabajamos cada proyecto
                        </h2>
                    </div>

                    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {WORKFLOW_STEPS.map((step, index) => (
                            <motion.li
                                key={step.order}
                                initial={{ opacity: 0, y: 14 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-40px' }}
                                transition={{ duration: 0.4, delay: index * 0.05 }}
                                className="bg-surface/70 border border-border rounded-xl p-5 space-y-2.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-code text-xs font-bold text-primary">
                                        PASO {step.order}
                                    </span>
                                    <span className="h-px flex-1 bg-border" aria-hidden="true" />
                                </div>
                                <h3 className="text-base font-bold text-heading">{step.title}</h3>
                                <p className="text-xs text-text-muted leading-relaxed">
                                    {step.description}
                                </p>
                            </motion.li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* E. Experiencia y proyectos verificables */}
            <section
                aria-labelledby="projects-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="max-w-2xl">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Experiencia y proyectos
                        </span>
                        <h2
                            id="projects-heading"
                            className="text-3xl md:text-4xl font-bold text-heading mt-2 tracking-tight"
                        >
                            Iniciativas activas y colaboración técnica
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* UCN Collaboration (verifiable existing project) */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="lg:col-span-8 rounded-2xl overflow-hidden border border-border bg-surface/60 grid grid-cols-1 md:grid-cols-12"
                        >
                            <div className="md:col-span-5 bg-surface flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-border">
                                <img
                                    src="/images/ucn-colaboracion.png"
                                    alt="Colaboración EclipSec — Academia de Ciberseguridad UCN"
                                    className="w-full max-h-56 object-contain"
                                />
                            </div>
                            <div className="md:col-span-7 p-7 flex flex-col justify-center space-y-4">
                                <span className="text-xs font-code font-bold text-primary uppercase tracking-widest">
                                    {t('home.ucn.label')}
                                </span>
                                <h3 className="text-2xl font-bold text-heading">
                                    {t('home.ucn.title')}
                                </h3>
                                <p className="text-sm text-text-muted leading-relaxed">
                                    {t('home.ucn.subtitle')}
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {(['tag1', 'tag2', 'tag3'] as const).map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-xs px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-accent font-medium"
                                        >
                                            {t(`home.ucn.${tag}`)}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* CTF Academy Platform (verifiable existing project) */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="lg:col-span-4 rounded-2xl border border-border bg-surface/60 p-7 flex flex-col justify-between space-y-5"
                        >
                            <div className="space-y-3">
                                <span className="text-xs font-code font-bold text-primary uppercase tracking-widest">
                                    Plataforma propia
                                </span>
                                <h3 className="text-2xl font-bold text-heading">
                                    EclipSec CTF Academy
                                </h3>
                                <p className="text-sm text-text-muted leading-relaxed">
                                    Entorno de retos prácticos y entrenamiento técnico en
                                    ciberseguridad operado junto a nuestra infraestructura educativa
                                    en la región de Coquimbo.
                                </p>
                            </div>
                            <Link
                                to={NAV_ROUTES.ctf}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
                            >
                                <span>Explorar CTF Academy</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* F. Cotizador destacado */}
            <section
                aria-labelledby="quote-highlight-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="max-w-6xl mx-auto rounded-2xl border border-primary/35 bg-surface p-8 md:p-12 relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-accent to-transparent" />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                                Cotizador público interactivo
                            </span>
                            <h2
                                id="quote-highlight-heading"
                                className="text-3xl md:text-4xl font-bold text-heading tracking-tight"
                            >
                                Estima tu proyecto en pocos pasos
                            </h2>
                            <p className="text-sm md:text-base text-text-muted leading-relaxed">
                                Selecciona los servicios que necesitas, indica el tamaño de tu
                                organización y obtén una estimación referencial transparente antes de
                                solicitar una evaluación técnica y comercial con nuestro equipo.
                            </p>
                            <div className="pt-2">
                                <Link
                                    to={NAV_ROUTES.quote}
                                    className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-background bg-primary rounded-lg hover:bg-primary-hover transition-colors"
                                >
                                    <span>Abrir cotizador de proyectos</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5 space-y-2.5">
                            <p className="text-xs font-code uppercase tracking-wider text-text-muted mb-3">
                                Accesos directos por categoría
                            </p>
                            {QUOTE_CATEGORIES.map((category) => (
                                <Link
                                    key={category.id}
                                    to={`${NAV_ROUTES.quote}?categoria=${category.id}`}
                                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-background/80 border border-border hover:border-primary/60 text-sm text-heading transition-colors group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="font-code text-xs text-primary font-bold">
                                            {category.order}
                                        </span>
                                        <span className="font-medium truncate">
                                            {category.name}
                                        </span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* G. Preguntas frecuentes */}
            <section
                aria-labelledby="faq-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-20 border-t border-border/60"
            >
                <div className="max-w-4xl mx-auto space-y-8">
                    <div>
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Preguntas frecuentes
                        </span>
                        <h2
                            id="faq-heading"
                            className="text-3xl md:text-4xl font-bold text-heading mt-2 tracking-tight"
                        >
                            Dudas habituales sobre nuestros servicios
                        </h2>
                    </div>

                    <FaqAccordion />
                </div>
            </section>

            {/* H. Contacto */}
            <section
                aria-labelledby="home-contact-heading"
                className="relative z-10 container mx-auto px-4 py-16 md:py-24 border-t border-border/60"
            >
                <div id="home-contact-heading" className="max-w-6xl mx-auto">
                    <HomeContactSection />
                </div>
            </section>
        </div>
    );
};

export default Home;
