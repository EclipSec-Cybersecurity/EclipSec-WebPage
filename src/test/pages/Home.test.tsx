import { describe, it, expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '../test-utils';
import Home from '../../pages/Home';
import { NAV_ROUTES, SITE_CONFIG } from '../../config/site';

describe('Home Page', () => {
    it('renders the hero title and subtitle', () => {
        render(<Home />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toBeInTheDocument();
        expect(heading.textContent).toMatch(/Seguridad, tecnología y confianza|Security, technology, and trust/i);
        expect(
            screen.getByText(/identificar riesgos, fortalecer su seguridad digital|identify risks, strengthen their digital security/i)
        ).toBeInTheDocument();
    });

    it('renders primary quote CTA and secondary services CTA', () => {
        render(<Home />);
        const quoteCta = screen.getByRole('link', { name: /Cotizar un proyecto|Get a Project Quote/i });
        expect(quoteCta).toHaveAttribute('href', NAV_ROUTES.quote);

        const servicesCta = screen.getByRole('link', { name: /Explorar servicios|Explore Services/i });
        expect(servicesCta).toHaveAttribute('href', NAV_ROUTES.services);
    });

    it('renders all 5 business service lines and the 5-step workflow', () => {
        render(<Home />);
        expect(screen.getAllByText('Ciberseguridad ofensiva').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Seguridad de la información y GRC').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Continuidad operacional').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Desarrollo de software y DevSecOps').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Capacitación y concientización').length).toBeGreaterThanOrEqual(1);

        expect(screen.getByText('Levantamiento de necesidades')).toBeInTheDocument();
        expect(screen.getByText('Seguimiento y mejora')).toBeInTheDocument();
    });

    it('renders verifiable projects, interactive FAQ accordion, and contact section', async () => {
        const user = userEvent.setup();
        render(<Home />);

        expect(
            screen.getByText(/Academia de Ciberseguridad UCN|UCN Cybersecurity Academy/i)
        ).toBeInTheDocument();
        expect(screen.getByText(/EclipSec CTF Academy/i)).toBeInTheDocument();
        expect(screen.getByText(SITE_CONFIG.email)).toBeInTheDocument();

        const faqBtn = screen.getByRole('button', {
            name: /¿Las estimaciones del cotizador son precios finales\?/i,
        });
        expect(faqBtn).toHaveAttribute('aria-expanded', 'false');
        await user.click(faqBtn);
        expect(faqBtn).toHaveAttribute('aria-expanded', 'true');
        expect(
            screen.getByText(/La cotización definitiva se emite tras una evaluación técnica/i)
        ).toBeInTheDocument();
    });
});
