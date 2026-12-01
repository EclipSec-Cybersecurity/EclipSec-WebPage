import { describe, it, expect } from 'vitest';
import { render, screen } from '../test-utils';
import About from '../../pages/About';

describe('About Page', () => {
    it('renders the page title', () => {
        render(<About />);
        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('renders all three core identity cards', () => {
        render(<About />);
        const headings = screen.getAllByRole('heading', { level: 3 });
        expect(headings.length).toBe(3);
    });

    it('renders verifiable experience, projects, and UCN/Coquimbo context without leaking private phone', () => {
        render(<About />);
        expect(screen.getByText(/Daniel Trigo — Fundador de EclipSec/i)).toBeInTheDocument();
        expect(screen.getAllByText(/Ilustre Municipalidad de Coquimbo/i).length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText(/ElquiHack CTF/i).length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText(/Sistema de Monitoreo de Tokens USB/i)).toBeInTheDocument();
        expect(screen.queryByText(/3038 5231/)).not.toBeInTheDocument();
    });
});
