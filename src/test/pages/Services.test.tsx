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

    it('renders all 5 business lines collapsed by default to avoid content overload', () => {
        render(<Services />);

        for (const category of QUOTE_CATEGORIES) {
            expect(
                screen.getByRole('heading', { level: 2, name: new RegExp(category.name) })
            ).toBeInTheDocument();
        }

        // Services inside collapsed dropdowns are hidden initially
        expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    });

    it('expands a category dropdown to show synchronized catalog prices and expands all on click', async () => {
        const user = userEvent.setup();
        render(<Services />);

        // Expand GRC dropdown
        const grcToggle = screen.getByRole('button', {
            name: /Seguridad de la información y GRC/i,
        });
        expect(grcToggle).toHaveAttribute('aria-expanded', 'false');
        await user.click(grcToggle);
        expect(grcToggle).toHaveAttribute('aria-expanded', 'true');

        expect(screen.getByText(/Gap Analysis/i)).toBeInTheDocument();
        expect(screen.getByText(formatCLP(649900))).toBeInTheDocument();

        // Expand all categories -> renders all 40 services
        await user.click(screen.getByRole('button', { name: /Desplegar todas/i }));
        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(QUOTE_SERVICES.length);
        expect(screen.getByText(`Desde ${formatCLP(1190000)}`)).toBeInTheDocument();
    });

    it('renders expandable glossary definitions for technical acronyms (*)', async () => {
        const user = userEvent.setup();
        render(<Services />);

        const glossaryBtn = screen.getByRole('button', {
            name: /\* Definiciones de siglas y conceptos técnicos/i,
        });
        expect(glossaryBtn).toHaveAttribute('aria-expanded', 'false');
        await user.click(glossaryBtn);
        expect(glossaryBtn).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('Pentesting*')).toBeInTheDocument();
        expect(screen.getByText('RTO / RPO*')).toBeInTheDocument();
    });
});
