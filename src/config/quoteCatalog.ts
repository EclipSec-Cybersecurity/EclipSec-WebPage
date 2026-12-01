import type {
    OrganizationSize,
    OrganizationType,
    ProjectComplexity,
    ProjectModality,
    QuoteCategory,
    QuoteService,
    QuoteTaxConfig,
} from '../types/quote';

export const QUOTE_TAX_CONFIG: QuoteTaxConfig = {
    enabled: true,
    label: 'IVA (19%)',
    rate: 0.19,
    pricesIncludeTax: false,
    note: 'Valores netos referenciales en CLP; el IVA (19%) se muestra como referencia tributaria chilena y se confirma en la cotización formal.',
};

export const ORGANIZATION_SIZE_FACTORS: Record<OrganizationSize, number | null> = {
    '1-10': 0.8,
    '11-50': 0.9,
    '51-100': 1.0,
    '100+': null,
};

export const COMPLEXITY_FACTORS: Record<ProjectComplexity, number> = {
    basic: 1.0,
    intermediate: 1.1,
    advanced: 1.25,
};

export const QUOTE_PRICING_LIMITS = {
    minCombinedFactor: 0.8,
    maxCombinedFactor: 1.25,
} as const;

export const getOrganizationSizeFactor = (
    size: OrganizationSize | '' | undefined
): number | null => {
    if (!size) return 1.0;
    return ORGANIZATION_SIZE_FACTORS[size];
};

export const getComplexityFactor = (
    complexity: ProjectComplexity | '' | undefined
): number => {
    if (!complexity) return 1.0;
    return COMPLEXITY_FACTORS[complexity];
};

export const QUOTE_CATEGORIES: QuoteCategory[] = [
    {
        id: 'offensive-security',
        order: '01',
        name: 'Ciberseguridad ofensiva',
        shortName: 'Ciberseguridad',
        description:
            'Evaluaciones técnicas orientadas a detectar brechas y vulnerabilidades en aplicaciones, servidores e infraestructura.',
    },
    {
        id: 'grc',
        order: '02',
        name: 'Seguridad de la información y GRC',
        shortName: 'Seguridad y GRC',
        description:
            'Diagnósticos, matrices de riesgo, políticas y base documental para fortalecer la gobernanza de seguridad.',
    },
    {
        id: 'business-continuity',
        order: '03',
        name: 'Continuidad operacional',
        shortName: 'Continuidad',
        description:
            'Estrategias de respaldo, definición de objetivos de recuperación, planes DRP y ejercicios de resiliencia.',
    },
    {
        id: 'software-devsecops',
        order: '04',
        name: 'Desarrollo de software y DevSecOps',
        shortName: 'Software y DevSecOps',
        description:
            'Construcción de sitios, plataformas web, APIs, automatizaciones y pipelines con prácticas de seguridad integradas.',
    },
    {
        id: 'training',
        order: '05',
        name: 'Capacitación y concientización',
        shortName: 'Capacitación',
        description:
            'Charlas, talleres prácticos y programas para fortalecer el criterio técnico y humano frente a incidentes.',
    },
];

export const QUOTE_SERVICES: QuoteService[] = [
    // Ciberseguridad ofensiva (8)
    {
        id: 'sec-diagnostico',
        categoryId: 'offensive-security',
        name: 'Diagnóstico de seguridad',
        description: 'Revisión inicial del estado de exposición y controles técnicos prioritarios.',
        basePrice: 149900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-vulnerabilidades',
        categoryId: 'offensive-security',
        name: 'Análisis de vulnerabilidades',
        description: 'Identificación y priorización técnica de vulnerabilidades conocidas en activos definidos.',
        basePrice: 279900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-pentest-basico',
        categoryId: 'offensive-security',
        name: 'Pentesting web básico',
        description: 'Pruebas de intrusión controladas sobre una aplicación web de alcance acotado.',
        basePrice: 749900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-pentest-avanzado',
        categoryId: 'offensive-security',
        name: 'Pentesting web avanzado',
        description: 'Evaluación ofensiva profunda sobre flujos complejos, APIs y controles de negocio.',
        basePrice: 1190000,
        pricingType: 'from',
    },
    {
        id: 'sec-auditoria-servidor',
        categoryId: 'offensive-security',
        name: 'Auditoría de servidor',
        description: 'Inspección de configuración, servicios expuestos, permisos y superficie de ataque en servidor.',
        basePrice: 279900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-infraestructura-pequena',
        categoryId: 'offensive-security',
        name: 'Evaluación de infraestructura pequeña',
        description: 'Revisión integral de red, nodos y servicios críticos para entornos de escala acotada.',
        basePrice: 399900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-osint',
        categoryId: 'offensive-security',
        name: 'OSINT',
        description: 'Recolección y análisis de exposición pública de dominios, credenciales filtradas y huella digital.',
        basePrice: 149900,
        pricingType: 'fixed',
    },
    {
        id: 'sec-hardening-servidor',
        categoryId: 'offensive-security',
        name: 'Hardening de servidor',
        description: 'Aplicación de medidas de endurecimiento técnico para reducir la superficie de exposición.',
        basePrice: 249900,
        pricingType: 'fixed',
    },

    // Seguridad de la información y GRC (9)
    {
        id: 'grc-diagnostico',
        categoryId: 'grc',
        name: 'Diagnóstico de seguridad de la información',
        description: 'Levantamiento inicial de prácticas, controles organizacionales y nivel de madurez.',
        basePrice: 179900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-gap-analysis',
        categoryId: 'grc',
        name: 'Gap Analysis',
        description: 'Análisis de brechas frente a marcos de referencia como ISO 27001 o NIST.',
        basePrice: 649900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-aplicabilidad-normativa',
        categoryId: 'grc',
        name: 'Evaluación de aplicabilidad normativa',
        description: 'Revisión preliminar de requisitos legales y regulatorios aplicables al contexto de la organización.',
        basePrice: 219900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-politica-seguridad',
        categoryId: 'grc',
        name: 'Elaboración de política de seguridad',
        description: 'Redacción estructurada de política general y lineamientos base adaptados a la operación.',
        basePrice: 259900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-gestion-incidentes',
        categoryId: 'grc',
        name: 'Procedimiento de gestión de incidentes',
        description: 'Definición de roles, escalamiento, contención y registro ante eventos de seguridad.',
        basePrice: 229900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-clasificacion-activos',
        categoryId: 'grc',
        name: 'Clasificación de activos',
        description: 'Inventario base y criterios de criticidad para información, sistemas y responsables.',
        basePrice: 249900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-evaluacion-riesgos',
        categoryId: 'grc',
        name: 'Evaluación de riesgos',
        description: 'Identificación de amenazas, impacto y matriz de priorización para toma de decisiones.',
        basePrice: 329900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-plan-mejora',
        categoryId: 'grc',
        name: 'Plan de mejora',
        description: 'Hoja de ruta priorizada con acciones técnicas y organizacionales por etapas.',
        basePrice: 279900,
        pricingType: 'fixed',
    },
    {
        id: 'grc-pack-documental',
        categoryId: 'grc',
        name: 'Pack documental',
        description: 'Conjunto base de políticas, procedimientos y registros operativos listos para adopción.',
        basePrice: 549900,
        pricingType: 'fixed',
    },

    // Continuidad operacional (7)
    {
        id: 'cont-diagnostico-respaldos',
        categoryId: 'business-continuity',
        name: 'Diagnóstico de respaldos',
        description: 'Revisión del estado actual de copias de seguridad, frecuencia, cobertura y resguardo.',
        basePrice: 149900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-estrategia-respaldos',
        categoryId: 'business-continuity',
        name: 'Estrategia de respaldos',
        description: 'Diseño de política de backups, retención, aislamiento y verificación periódica.',
        basePrice: 229900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-rto-rpo',
        categoryId: 'business-continuity',
        name: 'Definición de RTO/RPO',
        description: 'Establecimiento de tiempos y puntos objetivo de recuperación según criticidad del negocio.',
        basePrice: 189900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-drp',
        categoryId: 'business-continuity',
        name: 'Plan de recuperación ante desastres (DRP)',
        description: 'Documentación operativa para restablecer servicios tecnológicos tras interrupciones severas.',
        basePrice: 729900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-simulacion-incidentes',
        categoryId: 'business-continuity',
        name: 'Simulación de incidentes',
        description: 'Ejercicio guiado de respuesta ante escenarios críticos para validar coordinación y tiempos.',
        basePrice: 399900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-evaluacion-continuidad',
        categoryId: 'business-continuity',
        name: 'Evaluación de continuidad operacional',
        description: 'Análisis integral de dependencias críticas, puntos únicos de falla y capacidad de respuesta.',
        basePrice: 729900,
        pricingType: 'fixed',
    },
    {
        id: 'cont-revision-recuperacion',
        categoryId: 'business-continuity',
        name: 'Revisión de recuperación',
        description: 'Validación práctica de procedimientos de restauración y lecciones aprendidas.',
        basePrice: 229900,
        pricingType: 'fixed',
    },

    // Desarrollo de software y DevSecOps (10)
    {
        id: 'dev-landing-page',
        categoryId: 'software-devsecops',
        name: 'Landing page',
        description: 'Sitio promocional responsive optimizado en rendimiento, estructura y buenas prácticas.',
        basePrice: 249900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-sitio-corporativo',
        categoryId: 'software-devsecops',
        name: 'Sitio web corporativo',
        description: 'Presencia web multi-sección para empresa con arquitectura clara y diseño adaptable.',
        basePrice: 449900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-catalogo-digital',
        categoryId: 'software-devsecops',
        name: 'Catálogo digital',
        description: 'Plataforma web para exhibir productos o servicios con búsqueda, filtros y ficha técnica.',
        basePrice: 579900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-sistema-reservas',
        categoryId: 'software-devsecops',
        name: 'Sistema de reservas',
        description: 'Aplicación web para agendamiento de horas, disponibilidad y gestión operativa básica.',
        basePrice: 699900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-app-autenticacion',
        categoryId: 'software-devsecops',
        name: 'Aplicación con autenticación',
        description: 'Sistema web con control de acceso, roles de usuario y flujo seguro de sesiones.',
        basePrice: 899900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-sistema-inventario',
        categoryId: 'software-devsecops',
        name: 'Sistema de inventario',
        description: 'Plataforma de control de stock, movimientos, trazabilidad y reportes operativos.',
        basePrice: 1190000,
        pricingType: 'fixed',
    },
    {
        id: 'dev-api-rest',
        categoryId: 'software-devsecops',
        name: 'API REST',
        description: 'Diseño e implementación de endpoints documentados con validación de entrada y control de acceso.',
        basePrice: 329900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-automatizacion',
        categoryId: 'software-devsecops',
        name: 'Automatización de procesos',
        description: 'Scripts o integraciones para reducir tareas repetitivas y errores operativos manuales.',
        basePrice: 229900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-cicd',
        categoryId: 'software-devsecops',
        name: 'Implementación CI/CD',
        description: 'Configuración de flujo automatizado de pruebas, análisis básico y despliegue continuo.',
        basePrice: 329900,
        pricingType: 'fixed',
    },
    {
        id: 'dev-revision-pipeline',
        categoryId: 'software-devsecops',
        name: 'Revisión de pipeline',
        description: 'Auditoría de permisos, secretos, dependencias y controles en flujos CI/CD existentes.',
        basePrice: 229900,
        pricingType: 'fixed',
    },

    // Capacitación y concientización (6)
    {
        id: 'cap-charla-introductoria',
        categoryId: 'training',
        name: 'Charla introductoria',
        description: 'Sesión expositiva sobre riesgos digitales cotidianos y medidas prácticas de prevención.',
        basePrice: 109900,
        pricingType: 'fixed',
    },
    {
        id: 'cap-taller-2h',
        categoryId: 'training',
        name: 'Taller de 2 horas',
        description: 'Instancia práctica enfocada en casos reales de seguridad operativa o desarrollo seguro.',
        basePrice: 179900,
        pricingType: 'fixed',
    },
    {
        id: 'cap-empresarial',
        categoryId: 'training',
        name: 'Capacitación empresarial',
        description: 'Formación estructurada para equipos técnicos o administrativos adaptada al rubro.',
        basePrice: 219900,
        pricingType: 'fixed',
    },
    {
        id: 'cap-taller-phishing',
        categoryId: 'training',
        name: 'Taller de phishing',
        description: 'Entrenamiento práctico para reconocer intentos de suplantación e ingeniería social.',
        basePrice: 179900,
        pricingType: 'fixed',
    },
    {
        id: 'cap-simulacion-phishing',
        categoryId: 'training',
        name: 'Simulación autorizada de phishing',
        description: 'Campaña controlada bajo autorización previa con métricas de reporte y retroalimentación.',
        basePrice: 299900,
        pricingType: 'fixed',
    },
    {
        id: 'cap-programa-concientizacion',
        categoryId: 'training',
        name: 'Programa de concientización',
        description: 'Ciclo planificado de sesiones, material de apoyo y seguimiento periódico para equipos.',
        basePrice: 449900,
        pricingType: 'fixed',
    },
];

export interface SelectOption<T extends string> {
    value: T;
    label: string;
    description: string;
}

export const ORGANIZATION_TYPES: SelectOption<OrganizationType>[] = [
    {
        value: 'startup',
        label: 'Emprendimiento',
        description: 'Proyecto temprano o negocio en fase inicial.',
    },
    {
        value: 'sme',
        label: 'Pyme',
        description: 'Pequeña o mediana empresa con operación activa.',
    },
    {
        value: 'education',
        label: 'Institución educativa',
        description: 'Colegio, instituto, centro de formación o universidad.',
    },
    {
        value: 'public',
        label: 'Institución pública',
        description: 'Organismo estatal, municipal o servicio público.',
    },
    {
        value: 'midsize',
        label: 'Empresa mediana',
        description: 'Organización consolidada con múltiples áreas y sistemas.',
    },
];

export const ORGANIZATION_SIZES: SelectOption<OrganizationSize>[] = [
    {
        value: '1-10',
        label: '1–10 usuarios',
        description: 'Equipo reducido o entorno acotado.',
    },
    {
        value: '11-50',
        label: '11–50 usuarios',
        description: 'Operación en crecimiento con varios perfiles.',
    },
    {
        value: '51-100',
        label: '51–100 usuarios',
        description: 'Referencia estándar del catálogo para múltiples áreas y activos.',
    },
    {
        value: '100+',
        label: 'Más de 100 usuarios',
        description: 'Requiere evaluación personalizada del alcance y los activos.',
    },
];

export const PROJECT_COMPLEXITIES: SelectOption<ProjectComplexity>[] = [
    {
        value: 'basic',
        label: 'Básica',
        description: 'Alcance acotado, pocos activos o requerimientos estándar.',
    },
    {
        value: 'intermediate',
        label: 'Intermedia',
        description: 'Múltiples componentes, integraciones o criterios específicos.',
    },
    {
        value: 'advanced',
        label: 'Avanzada',
        description: 'Alta criticidad, múltiples entornos o requerimientos a medida.',
    },
];

export const PROJECT_MODALITIES: SelectOption<ProjectModality>[] = [
    {
        value: 'remote',
        label: 'Remota',
        description: 'Ejecución y reuniones 100% en línea.',
    },
    {
        value: 'onsite',
        label: 'Presencial',
        description: 'Actividades en terreno; requiere coordinar logística.',
    },
    {
        value: 'hybrid',
        label: 'Mixta',
        description: 'Combinación de trabajo remoto y sesiones presenciales.',
    },
];

export const formatCLP = (amount: number): string => {
    const formatted = new Intl.NumberFormat('es-CL', {
        maximumFractionDigits: 0,
    }).format(Math.round(amount));
    return `$${formatted}`;
};

export const getCategoryById = (id: string): QuoteCategory | undefined =>
    QUOTE_CATEGORIES.find((cat) => cat.id === id);

export const getServicesByCategory = (categoryId: string): QuoteService[] =>
    QUOTE_SERVICES.filter((service) => service.categoryId === categoryId);
