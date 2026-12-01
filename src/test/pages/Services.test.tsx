import { describe, it, expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '../test-utils';
import Services from '../../pages/Services';
import { QUOTE_CATEGORIES, QUOTE_SERVICES, formatCLP } from '../../config/quoteCatalog';
import { NAV_ROUTES } from '../../config/site';

describe('Services Page', () => {
    it('renders the page title and primary quote CTA', () => {
        render(<Services />);
        expect(
            screen.getByRole('heading', { level: 1, name: /Servicios y Valores Referenciales/i })
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Abrir cotizador interactivo/i })
        ).toHaveAttribute('href', NAV_ROUTES.quote);
    });

    it('renders all 5 business lines and all 40 synchronized catalog services', () => {
        render(<Services />);

        for (const category of QUOTE_CATEGORIES) {
            expect(
                screen.getByRole('heading', { level: 2, name: category.name })
            ).toBeInTheDocument();
        }

        const serviceHeadings = screen.getAllByRole('heading', { level: 3 });
        expect(serviceHeadings).toHaveLength(QUOTE_SERVICES.length);

        // Spot check prices synchronized from quoteCatalog
        expect(screen.getByText('Gap Analysis')).toBeInTheDocument();
        expect(screen.getByText(formatCLP(649900))).toBeInTheDocument();
        expect(screen.getByText('Plan de recuperación ante desastres (DRP)')).toBeInTheDocument();
        expect(screen.getByText('Sistema de inventario')).toBeInTheDocument();
        expect(screen.getByText(`Desde ${formatCLP(1190000)}`)).toBeInTheDocument();
    });

    it('filters visible services by business line tab and links directly to /cotizar', async () => {
        const user = userEvent.setup();
        render(<Services />);

        const trainingTab = screen.getByRole('tab', { name: /Capacitación/i });
        await user.click(trainingTab);

        expect(
            screen.getByRole('heading', { level: 2, name: 'Capacitación y concientización' })
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('heading', { level: 2, name: 'Ciberseguridad ofensiva' })
        ).not.toBeInTheDocument();

        const serviceHeadings = screen.getAllByRole('heading', { level: 3 });
        expect(serviceHeadings).toHaveLength(6);

        const quoteLinks = screen.getAllByRole('link', { name: /^Cotizar$/i });
        expect(quoteLinks[0]).toHaveAttribute(
            'href',
            expect.stringContaining(`${NAV_ROUTES.quote}?categoria=training&servicio=`)
        );
    });
});
