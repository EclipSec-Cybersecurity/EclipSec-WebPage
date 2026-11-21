import { useTranslation } from 'react-i18next';
import { ShieldAlert, Code, GraduationCap, Swords, LayoutTemplate } from 'lucide-react';
import ServiceCard from '../components/ui/ServiceCard';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Services = () => {
    const { t } = useTranslation();
    const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
            }
        }
    }, [location.hash]);

    const services = [
        {
            title: t('services.items.development.title'),
            description: t('services.items.development.description'),
            code: '620900',
            icon: Code,
            badge: t('services.items.development.badge'),
            price: t('services.items.development.price'),
            features: t('services.items.development.features', { returnObjects: true }) as string[],
            quoteMessage: t('services.items.development.quoteTemplate'),
        },
        {
            title: t('services.items.consulting.title'),
            description: t('services.items.consulting.description'),
            code: '620200',
            icon: ShieldAlert,
            badge: t('services.items.consulting.badge'),
            price: t('services.items.consulting.price'),
            features: t('services.items.consulting.features', { returnObjects: true }) as string[],
            quoteMessage: t('services.items.consulting.quoteTemplate'),
        },
        {
            title: t('services.items.redteam.title'),
            description: t('services.items.redteam.description'),
            code: '620201',
            icon: Swords,
            badge: t('services.items.redteam.badge'),
            price: t('services.items.redteam.price'),
            features: t('services.items.redteam.features', { returnObjects: true }) as string[],
            quoteMessage: t('services.items.redteam.quoteTemplate'),
        },
        {
            title: t('services.items.tutoring.title'),
            description: t('services.items.tutoring.description'),
            code: '639900',
            icon: GraduationCap,
            badge: t('services.items.tutoring.badge'),
            price: t('services.items.tutoring.price'),
            features: t('services.items.tutoring.features', { returnObjects: true }) as string[],
            quoteMessage: t('services.items.tutoring.quoteTemplate'),
        },
        {
            title: t('services.items.landing.title'),
            description: t('services.items.landing.description'),
            code: '620901',
            icon: LayoutTemplate,
            badge: t('services.items.landing.badge'),
            price: t('services.items.landing.price'),
            features: t('services.items.landing.features', { returnObjects: true }) as string[],
            quoteMessage: t('services.items.landing.quoteTemplate'),
        },
    ];

    return (
        <div className="container mx-auto px-4 py-16 md:py-24">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center max-w-3xl mx-auto mb-16"
            >
                <h1 className="text-4xl font-bold text-heading mb-4">{t('services.title')}</h1>
                <p className="text-xl text-text-muted">{t('services.subtitle')}</p>
            </motion.div>

            <section aria-labelledby="services-list-heading">
                <h2 id="services-list-heading" className="sr-only">{t('services.title')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {services.map((service, index) => (
                        <ServiceCard
                            key={service.code}
                            {...service}
                            quoteLabel={t('services.quoteBtn')}
                            delay={index * 0.1}
                            isHighlighted={location.hash === `#${service.code}`}
                        />
                    ))}
                </div>
            </section>

            {/* Disclaimer note */}
            <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-center text-xs text-text-muted/50 mt-12"
            >
                {t('services.disclaimer')}
            </motion.p>
        </div>
    );
};

export default Services;
