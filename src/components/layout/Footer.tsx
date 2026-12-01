import { Github, Linkedin, Instagram } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SITE_CONFIG, SOCIAL_LINKS } from '../../config/site';

const Footer = () => {
    const { t } = useTranslation();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-surface border-t border-border py-8 mt-auto">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">

                    {/* Brand & Tagline */}
                    <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left">
                        <img
                            src="/images/EclipSecLogo.png"
                            alt="EclipSec Logo"
                            className="w-8 h-8 object-contain"
                        />
                        <div>
                            <h3 className="text-xl font-bold text-heading">{SITE_CONFIG.name}</h3>
                            <p className="text-sm text-text-muted mt-0.5">
                                {t('hero.title')}
                            </p>
                        </div>
                    </div>

                    {/* Social Links */}
                    <div className="flex gap-4">
                        <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="text-text hover:text-primary transition-colors">
                            <Github className="w-5 h-5" />
                        </a>
                        <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="text-text hover:text-primary transition-colors">
                            <Linkedin className="w-5 h-5" />
                        </a>
                        <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="text-text hover:text-primary transition-colors">
                            <Instagram className="w-5 h-5" />
                        </a>
                    </div>

                    {/* Copyright */}
                    <div className="text-sm text-text-muted">
                        &copy; {currentYear} {SITE_CONFIG.legalName}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
