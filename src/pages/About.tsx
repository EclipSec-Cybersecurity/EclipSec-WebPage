import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const About = () => {
    const { t } = useTranslation();

    const features = [
        { key: 'students', order: '01' },
        { key: 'experience', order: '02' },
        { key: 'support', order: '03' },
    ];

    return (
        <div className="container mx-auto px-4 pt-24 pb-16 md:py-24">
            <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="text-center max-w-3xl mx-auto mb-16"
            >
                <h1 className="text-4xl font-bold text-heading mb-4">{t('about.title')}</h1>
                <p className="text-xl text-text-muted">{t('about.subtitle')}</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {features.map((feature, index) => (
                    <motion.div
                        key={feature.key}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: index * 0.12 }}
                        className="relative overflow-hidden bg-surface/60 border border-border p-8 rounded-2xl hover:border-primary/50 transition-colors"
                    >
                        <div className="absolute top-0 left-0 h-0.5 w-12 bg-primary" />
                        <span className="inline-block font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-background border border-border text-primary mb-6">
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
        </div>
    );
};

export default About;
