export interface GlossaryTerm {
    term: string;
    meaning: string;
}

export const SERVICE_GLOSSARY_TERMS: GlossaryTerm[] = [
    {
        term: 'Pentesting*',
        meaning:
            'Pruebas de penetración autorizadas que simulan ataques reales para identificar vulnerabilidades explotables antes que un atacante.',
    },
    {
        term: 'OSINT*',
        meaning:
            'Inteligencia de Fuentes Abiertas: análisis de información y exposición pública disponible en internet sobre una organización o dominio.',
    },
    {
        term: 'Hardening*',
        meaning:
            'Endurecimiento técnico de servidores y sistemas mediante deshabilitación de servicios innecesarios, permisos mínimos y configuración segura.',
    },
    {
        term: 'GRC*',
        meaning:
            'Gobernanza, Riesgo y Cumplimiento: marco de políticas, controles y gestión normativa (como ISO/IEC 27001 o Ley 21.663) para la seguridad de la información.',
    },
    {
        term: 'Gap Analysis*',
        meaning:
            'Análisis de brechas que compara el estado actual de una organización frente a un estándar o normativa objetivo para priorizar mejoras.',
    },
    {
        term: 'RTO / RPO*',
        meaning:
            'RTO (Recovery Time Objective) es el tiempo máximo tolerable de caída de un servicio; RPO (Recovery Point Objective) es la pérdida máxima aceptable de datos en tiempo.',
    },
    {
        term: 'DRP*',
        meaning:
            'Plan de Recuperación ante Desastres: procedimientos documentados y probados para restaurar sistemas críticos tras una interrupción severa.',
    },
    {
        term: 'DevSecOps*',
        meaning:
            'Integración de prácticas y controles de seguridad desde el diseño, codificación, pruebas y despliegue del software.',
    },
    {
        term: 'API REST*',
        meaning:
            'Interfaz de programación estándar sobre HTTP/JSON que permite comunicar aplicaciones, sistemas internos y servicios externos de forma controlada.',
    },
    {
        term: 'CI/CD*',
        meaning:
            'Integración Continua y Despliegue Continuo: automatización de pruebas, revisiones de seguridad y publicación controlada de código.',
    },
];

const GLOSSARY_MATCH_MAP: { pattern: RegExp; term: string }[] = [
    { pattern: /\bPentesting\b/i, term: 'Pentesting*' },
    { pattern: /\bOSINT\b/i, term: 'OSINT*' },
    { pattern: /\bHardening\b/i, term: 'Hardening*' },
    { pattern: /\bGRC\b/i, term: 'GRC*' },
    { pattern: /\bGap Analysis\b/i, term: 'Gap Analysis*' },
    { pattern: /\bRTO\/RPO\b/i, term: 'RTO / RPO*' },
    { pattern: /\bDRP\b/i, term: 'DRP*' },
    { pattern: /\bDevSecOps\b/i, term: 'DevSecOps*' },
    { pattern: /\bAPI REST\b/i, term: 'API REST*' },
    { pattern: /\bCI\/CD\b/i, term: 'CI/CD*' },
];

export function hasGlossaryTerm(text: string): boolean {
    return GLOSSARY_MATCH_MAP.some((entry) => entry.pattern.test(text));
}
