import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NAV_ROUTES } from '../../config/site';

interface ServiceCardProps {
    title: string;
    description: string;
    code: string;
    order?: string;
    icon?: LucideIcon;
    delay?: number;
    price?: string;
    features?: string[];
    badge?: string;
    quoteMessage?: string;
    quoteLabel?: string;
    isHighlighted?: boolean;
}

const ServiceCard = ({
    title,
    description,
    code,
    order,
    delay = 0,
    price,
    features,
    badge,
    quoteMessage,
    quoteLabel = 'Cotiza ahora',
    isHighlighted = false,
}: ServiceCardProps) => {
    const contactUrl = quoteMessage
        ? `${NAV_ROUTES.contact}?message=${encodeURIComponent(quoteMessage)}`
        : NAV_ROUTES.contact;

    return (
        <motion.div
            id={code}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay }}
            className={`group relative h-full ${isHighlighted ? 'ring-2 ring-primary ring-offset-2 ring-offset-background rounded-xl' : ''}`}
        >
            <div className="relative h-full bg-surface/80 backdrop-blur-sm border border-border p-6 rounded-xl hover:border-primary/50 transition-colors duration-300 flex flex-col overflow-hidden">
                <div className="absolute top-0 left-0 h-0.5 w-14 bg-primary/70 group-hover:w-full group-hover:bg-primary transition-all duration-300" />

                <div className="flex items-start justify-between mb-5 pt-1">
                    <div className="flex items-center gap-2.5">
                        {order && (
                            <span className="font-code text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-background border border-border text-primary">
                                {order}
                            </span>
                        )}
                        <span className="text-xs font-code text-text-muted/70 group-hover:text-primary/80 transition-colors">
                            #{code}
                        </span>
                    </div>
                    {badge && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/15 text-accent border border-primary/30">
                            {badge}
                        </span>
                    )}
                </div>

                <h3 className="text-xl font-bold text-heading mb-2.5 group-hover:text-primary transition-colors duration-300">
                    {title}
                </h3>

                <p className="text-text-muted text-sm leading-relaxed mb-5">
                    {description}
                </p>

                {features && features.length > 0 && (
                    <ul className="space-y-2.5 mb-6 flex-1">
                        {features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-text-muted">
                                <span
                                    aria-hidden="true"
                                    className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2"
                                />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Footer: price + quote button */}
                <div className="mt-auto pt-4 border-t border-border/60 flex items-end justify-between gap-4">
                    {price ? (
                        <div>
                            <p className="text-xs text-text-muted/70 mb-0.5">Precio estimado desde</p>
                            <p className="text-lg font-bold text-primary font-mono">{price}</p>
                        </div>
                    ) : (
                        <div />
                    )}

                    <Link
                        to={contactUrl}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-background bg-primary rounded-lg hover:bg-primary-hover transition-all duration-200 group/btn"
                    >
                        {quoteLabel}
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default ServiceCard;
