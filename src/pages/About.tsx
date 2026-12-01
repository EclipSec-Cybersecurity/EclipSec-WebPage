import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { NAV_ROUTES, SOCIAL_LINKS } from '../config/site';

const EXPERIENCE_ITEMS = [
    {
        order: '01',
        period: 'Ago. 2026 – Nov. 2026',
        role: 'Practicante de Ciberseguridad y Desarrollo TI',
        organization: 'Ilustre Municipalidad de Coquimbo — Depto. de Gestión de Sistemas y TICs',
        highlights: [
            'Ejecución de Gap Analysis y levantamiento normativo frente a las leyes 21.663 (ANCI), 21.180 y 21.719 bajo ISO/IEC 27001 y 27002.',
            'Redacción de la Política Institucional de Seguridad de la Información (V1.0), clasificación de activos y lineamientos de Data Masking para uso seguro de IA generativa.',
            'Elaboración de protocolo de respuesta a incidentes (ISO/IEC 27035), DRP con métricas RTO/RPO y estrategia de respaldos 3-2-1 con aislamiento Air-Gapped.',
            'Desarrollo y despliegue en producción de un sistema de monitoreo en vivo de tokens USB de firma electrónica para toma de decisiones operativas.',
        ],
    },
    {
        order: '02',
        period: '2025 – Actualidad',
        role: 'Fundador | Ciberseguridad y Desarrollo de Software',
        organization: 'EclipSec E.I.R.L. — Coquimbo, Chile',
        highlights: [
            'Constitución legal y definición estratégica de servicios de ciberseguridad ofensiva, defensiva, continuidad operacional y desarrollo de software.',
            'Diseño de metodologías estandarizadas para pruebas de penetración basadas en OWASP y evaluación de vulnerabilidades en entornos controlados.',
            'Construcción de infraestructura educativa y plataforma CTF Academy en colaboración con la Academia de Ciberseguridad UCN.',
        ],
    },
    {
        order: '03',
        period: '2025',
        role: 'Staff y Organizador',
        organization: 'ElquiHack CTF — La Serena, Chile',
        highlights: [
            'Organización y monitoreo técnico de competencias Capture The Flag (CTF) y charlas especializadas.',
            'Diseño de retos prácticos y retroalimentación técnica directa a estudiantes participantes.',
        ],
    },
];

const FEATURED_PROJECTS = [
    {
        order: '01',
        title: 'Sistema de Monitoreo de Tokens USB',
        stack: 'React · TypeScript · API REST · Socket.IO · PowerShell',
        year: '2026',
        description:
            'Plataforma web responsiva con autenticación multifactor (MFA/TOTP y JWT), alertas preventivas de vencimiento por SMTP, estadísticas exportables (LaTeX/PDF) y bitácora auditable (CSV/JSON), integrada con un agente silencioso nativo para Windows sin privilegios de administrador.',
    },
    {
        order: '02',
        title: 'EclipSec CTF Academy & Laboratorio de Pentesting',
        stack: 'Docker · Python · FastAPI · React · Kali Linux',
        year: '2025 – 2026',
        description:
            'Entorno educativo progresivo con retos locales dockerizados (Web, Crypto, Forensics, Pwn y Misc), validación criptográfica de flags vía CLI y plataforma web interactiva orientada a formación práctica en seguridad informática.',
    },
];

const SKILL_GROUPS = [
    {
        label: 'Ciberseguridad y Normativa',
        items: [
            'Pentesting & OSINT',
            'OWASP Top 10',
            'ISO/IEC 27001, 27002 y 27035',
            'Ley 21.663 (ANCI) y Ley 21.719',
            'Gap Analysis',
            'DRP / RTO / RPO',
            'MFA / JWT',
        ],
    },
    {
        label: 'Desarrollo Web, Scripting y Sistemas',
        items: [
            'React & TypeScript',
            'Tailwind CSS',
            'Python & FastAPI',
            'API REST & Socket.IO',
            'PowerShell & Batch',
            'Docker & Linux',
            'Git & GitHub',
        ],
    },
];

const About = () => {
    const { t } = useTranslation();

    const features = [
        { key: 'students', order: '01' },
        { key: 'experience', order: '02' },
        { key: 'support', order: '03' },
    ];

    return (
        <div className="container mx-auto px-4 pt-24 pb-16 md:pt-28 md:pb-24">
            <div className="max-w-6xl mx-auto space-y-16">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="max-w-3xl space-y-4"
                >
                    <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                        EclipSec E.I.R.L. · Coquimbo, Chile
                    </span>
                    <h1 className="text-3xl md:text-5xl font-bold text-heading tracking-tight">
                        {t('about.title')}
                    </h1>
                    <p className="text-base md:text-xl text-text-muted leading-relaxed">
                        {t('about.subtitle')}
                    </p>
                </motion.div>

                {/* 3 Core Identity Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.key}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.45, delay: index * 0.1 }}
                            className="relative overflow-hidden bg-surface/65 border border-border p-7 rounded-2xl hover:border-primary/50 transition-colors"
                        >
                            <div className="absolute top-0 left-0 h-0.5 w-12 bg-primary" />
                            <span className="inline-block font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-background border border-border text-primary mb-5">
                                {feature.order}
                            </span>
                            <h3 className="text-xl font-bold text-heading mb-3">
                                {t(`about.team.${feature.key}.title`)}
                            </h3>
                            <p className="text-text-muted leading-relaxed text-sm">
                                {t(`about.team.${feature.key}.description`)}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* Founder & Academic Profile */}
                <section
                    aria-labelledby="founder-profile-heading"
                    className="rounded-2xl border border-border bg-surface/60 p-6 md:p-8 space-y-8"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
                        <div className="space-y-1.5">
                            <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                                Liderazgo Técnico y Trayectoria
                            </span>
                            <h2
                                id="founder-profile-heading"
                                className="text-2xl md:text-3xl font-bold text-heading"
                            >
                                Daniel Trigo — Fundador de EclipSec
                            </h2>
                            <p className="text-sm text-text-muted">
                                Ingeniería en Tecnologías de Información · Universidad Católica del
                                Norte (UCN), Coquimbo (2022 – Actualidad)
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <a
                                href={SOCIAL_LINKS.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border bg-background text-heading hover:border-primary/60 hover:text-primary transition-colors"
                            >
                                <span>LinkedIn</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <a
                                href={SOCIAL_LINKS.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border bg-background text-heading hover:border-primary/60 hover:text-primary transition-colors"
                            >
                                <span>GitHub EclipSec</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>

                    {/* Experience Timeline */}
                    <div className="space-y-4">
                        {EXPERIENCE_ITEMS.map((item) => (
                            <article
                                key={item.order}
                                className="rounded-xl border border-border/80 bg-background/60 p-5 md:p-6 space-y-3"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span className="font-code text-xs font-bold text-primary px-2 py-0.5 rounded bg-surface border border-border">
                                            {item.order}
                                        </span>
                                        <span className="text-base font-bold text-heading">
                                            {item.role}
                                        </span>
                                    </div>
                                    <span className="font-code text-xs text-text-muted">
                                        {item.period}
                                    </span>
                                </div>
                                <p className="text-xs font-medium text-primary/90">
                                    {item.organization}
                                </p>
                                <ul className="space-y-1.5 text-xs text-text-muted leading-relaxed">
                                    {item.highlights.map((hl) => (
                                        <li key={hl} className="flex items-start gap-2">
                                            <span
                                                aria-hidden="true"
                                                className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5"
                                            />
                                            <span>{hl}</span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Verifiable Projects & Technical Capabilities */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-4">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Proyectos ejecutados
                        </span>
                        <h2 className="text-2xl font-bold text-heading">
                            Experiencia técnica comprobable
                        </h2>
                        <div className="space-y-4">
                            {FEATURED_PROJECTS.map((proj) => (
                                <div
                                    key={proj.order}
                                    className="rounded-xl border border-border bg-surface/70 p-5 space-y-2"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-code text-xs font-bold text-primary">
                                            {proj.order} // {proj.year}
                                        </span>
                                        <span className="font-code text-[11px] text-text-muted">
                                            {proj.stack}
                                        </span>
                                    </div>
                                    <p className="text-base font-bold text-heading">{proj.title}</p>
                                    <p className="text-xs text-text-muted leading-relaxed">
                                        {proj.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                        <span className="text-xs font-code uppercase tracking-widest text-primary font-semibold">
                            Especialidades
                        </span>
                        <h2 className="text-2xl font-bold text-heading">
                            Áreas y herramientas
                        </h2>
                        <div className="space-y-4">
                            {SKILL_GROUPS.map((group) => (
                                <div
                                    key={group.label}
                                    className="rounded-xl border border-border bg-surface/70 p-5 space-y-3"
                                >
                                    <p className="text-sm font-bold text-heading">{group.label}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {group.items.map((skill) => (
                                            <span
                                                key={skill}
                                                className="text-xs px-2.5 py-1 rounded-md bg-background border border-border text-text-muted"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-2 flex flex-wrap gap-3">
                            <Link
                                to={NAV_ROUTES.quote}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-bold text-background bg-primary hover:bg-primary-hover transition-colors"
                            >
                                <span>Cotizar un proyecto</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                to={NAV_ROUTES.contact}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-border bg-surface text-heading hover:border-primary/50 transition-colors"
                            >
                                <span>Contactar</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
