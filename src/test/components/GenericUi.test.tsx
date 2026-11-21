import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '../test-utils';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Skeleton,
  SkeletonCard,
  SkeletonTableRows,
} from '../../components/ui';
import { CtfLoadingState } from '../../components/ctf/CtfStateViews';

describe('Generic UI primitives (src/components/ui)', () => {
  it('renders Button variants and handles clicks and loading state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <Button variant="ctf-primary" onClick={onClick}>
        Enviar flag
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Enviar flag' });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="ctf-ghost" isLoading>
        Procesando
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Procesando' })).toBeDisabled();
  });

  it('renders Card semantically and Badge text', () => {
    render(
      <Card as="article" tone="ctf-active">
        <Badge variant="accent">WEB</Badge>
        <p>Contenido de tarjeta</p>
      </Card>
    );

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByText('WEB')).toBeInTheDocument();
  });

  it('renders Input with associated label, error message, and Select options', () => {
    render(
      <div>
        <Input label="Usuario" error="Campo requerido" placeholder="neo" />
        <Select
          label="Orden"
          options={[
            { value: 'ASC', label: 'Ascendente' },
            { value: 'DESC', label: 'Descendente' },
          ]}
        />
      </div>
    );

    expect(screen.getByLabelText('Usuario')).toHaveAttribute('placeholder', 'neo');
    expect(screen.getByText('Campo requerido')).toBeInTheDocument();
    expect(screen.getByLabelText('Orden')).toHaveValue('ASC');
  });

  it('renders Modal dialog and closes on close button or Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal isOpen title="Detalle" eyebrow="WEB" onClose={onClose}>
        <p>Cuerpo del modal</p>
      </Modal>
    );

    expect(screen.getByRole('dialog', { name: 'Detalle' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders Skeleton primitives and accessible CtfLoadingState', () => {
    const { container } = render(
      <div>
        <Skeleton variant="title" />
        <SkeletonCard count={2} />
        <SkeletonTableRows rows={3} />
        <CtfLoadingState message="Cargando arena..." cards={2} />
      </div>
    );

    expect(container.querySelectorAll('.ui-skeleton').length).toBeGreaterThan(5);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando arena...');
  });
});
