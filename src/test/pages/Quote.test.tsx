import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '../test-utils';
import Quote from '../../pages/Quote';
import { SITE_CONFIG } from '../../config/site';
import * as quoteSubmission from '../../services/quoteSubmission';

describe('Quote Page (Cotiza tu proyecto)', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('renders the main heading and all 5 service categories in Step 1', () => {
        render(<Quote />);

        expect(screen.getByRole('heading', { name: /Cotiza tu proyecto/i })).toBeInTheDocument();
        expect(screen.getByText('Ciberseguridad ofensiva')).toBeInTheDocument();
        expect(screen.getByText('Seguridad de la información y GRC')).toBeInTheDocument();
        expect(screen.getByText('Continuidad operacional')).toBeInTheDocument();
        expect(screen.getByText('Desarrollo de software y DevSecOps')).toBeInTheDocument();
        expect(screen.getByText('Capacitación y concientización')).toBeInTheDocument();
    });

    it('validates mandatory service selection in Step 2 and project fields in Step 3', async () => {
        const user = userEvent.setup();
        render(<Quote />);

        // Step 1 -> Step 2
        await user.click(screen.getByRole('button', { name: /Explorar servicios/i }));
        expect(screen.getByText(/2\. Selecciona los servicios/i)).toBeInTheDocument();

        // Try continuing without selecting any service
        await user.click(screen.getByRole('button', { name: /Continuar \(0\)/i }));
        expect(screen.getByRole('alert')).toHaveTextContent(/Selecciona al menos un servicio/i);

        // Select a service and advance to Step 3
        await user.click(screen.getByRole('checkbox', { name: /Diagnóstico de seguridad/i }));
        await user.click(screen.getByRole('button', { name: /Continuar \(1\)/i }));
        expect(screen.getByText(/3\. Características del proyecto/i)).toBeInTheDocument();

        // Try continuing without completing required Step 3 fields
        await user.click(screen.getByRole('button', { name: /Ver resumen de estimación/i }));
        expect(screen.getByRole('alert')).toHaveTextContent(/Completa tipo de organización/i);
    });

    it('preserves selected services and details when navigating back and forward', async () => {
        const user = userEvent.setup();
        render(<Quote />);

        // Step 1 -> Select GRC category -> Step 2
        await user.click(screen.getByRole('button', { name: /Seguridad de la información y GRC/i }));
        await user.click(screen.getByRole('button', { name: /Explorar servicios/i }));

        // Select Gap Analysis ($649.900)
        const gapCheckbox = screen.getByRole('checkbox', { name: /Gap Analysis/i });
        await user.click(gapCheckbox);
        expect(gapCheckbox).toHaveAttribute('aria-checked', 'true');

        // Go back to Step 1 and then back to Step 2
        await user.click(screen.getByRole('button', { name: /Volver a categorías/i }));
        await user.click(screen.getByRole('button', { name: /Explorar servicios/i }));
        expect(screen.getByRole('checkbox', { name: /Gap Analysis/i })).toHaveAttribute(
            'aria-checked',
            'true'
        );

        // Continue to Step 3, fill details, go to Step 4
        await user.click(screen.getByRole('button', { name: /Continuar \(1\)/i }));
        await user.click(screen.getByRole('radio', { name: /Pyme/i }));
        await user.click(screen.getByRole('radio', { name: /11–50 usuarios/i }));
        await user.click(screen.getByRole('radio', { name: /Básica/i }));
        await user.click(screen.getByRole('radio', { name: /Remota/i }));
        await user.click(screen.getByRole('button', { name: /Ver resumen de estimación/i }));

        // Step 4 checks
        expect(screen.getByText(/4\. Resumen de estimación referencial/i)).toBeInTheDocument();
        expect(screen.getByText(/Estimación aproximada sujeta a evaluación de alcance/i)).toBeInTheDocument();
        expect(screen.getAllByText(/IVA \(19%\)/i).length).toBeGreaterThanOrEqual(1);

        // Go back to Step 3 and verify radio selection persisted
        await user.click(screen.getByRole('button', { name: /Volver a características/i }));
        expect(screen.getByRole('radio', { name: /Pyme/i })).toHaveAttribute('aria-checked', 'true');
        expect(screen.getByRole('radio', { name: /Remota/i })).toHaveAttribute('aria-checked', 'true');
    });

    it('does NOT simulate success when commercial channel is not configured and validates Step 5 fields', async () => {
        const user = userEvent.setup();
        vi.spyOn(quoteSubmission, 'isQuoteChannelConfigured').mockReturnValue(false);
        vi.spyOn(quoteSubmission, 'submitQuoteRequest').mockResolvedValue({
            ok: false,
            reason: 'unconfigured',
        });

        render(<Quote />);

        await user.click(screen.getByRole('button', { name: /Explorar servicios/i }));
        await user.click(screen.getByRole('checkbox', { name: /Diagnóstico de seguridad/i }));
        await user.click(screen.getByRole('button', { name: /Continuar \(1\)/i }));

        await user.click(screen.getByRole('radio', { name: /Emprendimiento/i }));
        await user.click(screen.getByRole('radio', { name: /1–10 usuarios/i }));
        await user.click(screen.getByRole('radio', { name: /Básica/i }));
        await user.click(screen.getByRole('radio', { name: /Remota/i }));
        await user.click(screen.getByRole('button', { name: /Ver resumen de estimación/i }));
        await user.click(screen.getByRole('button', { name: /Solicitar cotización formal/i }));

        // Unconfigured warning + fallback actions visible
        expect(
            screen.getByText(/Envío automático pendiente de configuración comercial/i)
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /Copiar resumen de cotización/i })
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Enviar por correo/i })).toHaveAttribute(
            'href',
            expect.stringContaining(`mailto:${SITE_CONFIG.email}`)
        );

        // Submit empty form -> validation errors
        await user.click(screen.getByRole('button', { name: /Enviar solicitud a EclipSec/i }));
        expect(await screen.findByText(/Ingresa tu nombre completo/i)).toBeInTheDocument();
        expect(screen.getByText(/Debes autorizar el contacto/i)).toBeInTheDocument();

        // Fill valid fields and submit -> still does NOT fake success
        await user.type(screen.getByLabelText(/Nombre/i), 'Camila Rojas');
        await user.type(screen.getByLabelText(/Organización/i), 'Acme SpA');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'camila@acme.cl');
        await user.type(
            screen.getByLabelText(/Descripción del proyecto/i),
            'Necesitamos diagnóstico inicial de nuestra plataforma web.'
        );
        await user.click(screen.getByRole('checkbox'));
        await user.click(screen.getByRole('button', { name: /Enviar solicitud a EclipSec/i }));

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(
                /canal de envío automático no está configurado/i
            );
        });
        expect(screen.queryByText(/Solicitud comercial enviada/i)).not.toBeInTheDocument();
    });

    it('submits successfully when commercial channel is configured and endpoint returns 200 OK', async () => {
        const user = userEvent.setup();
        vi.spyOn(quoteSubmission, 'isQuoteChannelConfigured').mockReturnValue(true);
        const submitSpy = vi
            .spyOn(quoteSubmission, 'submitQuoteRequest')
            .mockResolvedValue({ ok: true });

        render(<Quote />);

        await user.click(screen.getByRole('button', { name: /Explorar servicios/i }));
        await user.click(screen.getByRole('checkbox', { name: /OSINT/i }));
        await user.click(screen.getByRole('button', { name: /Continuar \(1\)/i }));

        await user.click(screen.getByRole('radio', { name: /Pyme/i }));
        await user.click(screen.getByRole('radio', { name: /1–10 usuarios/i }));
        await user.click(screen.getByRole('radio', { name: /Básica/i }));
        await user.click(screen.getByRole('radio', { name: /Remota/i }));
        await user.click(screen.getByRole('button', { name: /Ver resumen de estimación/i }));
        await user.click(screen.getByRole('button', { name: /Solicitar evaluación personalizada/i }));

        expect(screen.getByText('Evaluación personalizada')).toBeInTheDocument();

        await user.type(screen.getByLabelText(/Nombre/i), 'Diego Muñoz');
        await user.type(screen.getByLabelText(/Organización/i), 'Norte Tech');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'diego@nortetech.cl');
        await user.type(
            screen.getByLabelText(/Descripción del proyecto/i),
            'Revisión OSINT de dominios corporativos.'
        );
        await user.click(screen.getByRole('checkbox'));
        await user.click(screen.getByRole('button', { name: /Enviar solicitud a EclipSec/i }));

        expect(await screen.findByText(/Solicitud comercial enviada/i)).toBeInTheDocument();
        expect(submitSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                selectedServiceIds: ['sec-osint'],
                personalizedEvaluation: true,
                contact: expect.objectContaining({
                    name: 'Diego Muñoz',
                    organization: 'Norte Tech',
                    email: 'diego@nortetech.cl',
                    consentAccepted: true,
                }),
            })
        );
    });
});
