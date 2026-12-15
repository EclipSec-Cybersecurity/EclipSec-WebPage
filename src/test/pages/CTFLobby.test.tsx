import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor, within } from '../test-utils';
import CTFLobby from '../../pages/CTFLobby';
import type { BackendChallenge } from '../../services/challenges';

const mocks = vi.hoisted(() => ({
  getChallenges: vi.fn(),
  getRecentChallenges: vi.fn(),
  getChallengeCategories: vi.fn(),
  getAcademyState: vi.fn(),
  logoutAcademy: vi.fn(),
  getEvents: vi.fn(),
  getEventDetail: vi.fn(),
  joinEvent: vi.fn(),
  adminGetEvents: vi.fn(),
  adminCreateEvent: vi.fn(),
  adminUpdateEvent: vi.fn(),
  adminDeleteEvent: vi.fn(),
  adminGetEventParticipants: vi.fn(),
  adminRemoveEventParticipant: vi.fn(),
}));

vi.mock('../../services/challenges', () => ({
  getChallenges: mocks.getChallenges,
  getRecentChallenges: mocks.getRecentChallenges,
  getChallengeCategories: mocks.getChallengeCategories,
}));

vi.mock('../../services/events', () => ({
  getEvents: mocks.getEvents,
  getEventDetail: mocks.getEventDetail,
  joinEvent: mocks.joinEvent,
  adminGetEvents: mocks.adminGetEvents,
  adminCreateEvent: mocks.adminCreateEvent,
  adminUpdateEvent: mocks.adminUpdateEvent,
  adminDeleteEvent: mocks.adminDeleteEvent,
  adminGetEventParticipants: mocks.adminGetEventParticipants,
  adminRemoveEventParticipant: mocks.adminRemoveEventParticipant,
}));

vi.mock('../../lib/ctfAcademy', () => ({
  getAcademyState: mocks.getAcademyState,
  logoutAcademy: mocks.logoutAcademy,
}));

const make = (over: Partial<BackendChallenge>): BackendChallenge => ({
  id: 'id',
  slug: 'slug',
  title: 'Reto',
  description: 'Descripción del reto',
  category: 'web',
  difficulty: 'EASY',
  points: 100,
  solves_count: 0,
  is_solved: false,
  ...over,
});

// Backend returns lowercase categories and uppercase difficulties (verified against the live API).
const CHALLENGES: BackendChallenge[] = [
  make({ id: '1', slug: 'web-001', title: 'Hidden in Plain Sight', points: 100, is_solved: true, solves_count: 4 }),
  make({ id: '2', slug: 'web-006', title: 'SQLi Login Bypass', points: 300, difficulty: 'MEDIUM' }),
  make({ id: '3', slug: 'crypto-001', title: 'Caesar Salad', category: 'crypto', points: 50 }),
];

// Scoped to the feed cards: the sidebars also render h3 headings.
const cardTitles = () =>
  screen.getAllByRole('article').map((card) => within(card).getByRole('heading', { level: 3 }).textContent?.trim());

describe('CTFLobby page', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('eclipsec_token', 'test-token');
    vi.clearAllMocks();
    mocks.getChallenges.mockResolvedValue(CHALLENGES);
    mocks.getRecentChallenges.mockResolvedValue([]);
    mocks.getChallengeCategories.mockResolvedValue([]);
    mocks.getEvents.mockResolvedValue([]);
    mocks.adminGetEvents.mockResolvedValue([]);
    mocks.getAcademyState.mockResolvedValue({
      session: { username: 'neo', role: 'user' },
      currentUser: { id: 'u', username: 'neo', role: 'user', nationality: 'CL', score: 100, rankName: 'Noob', globalRank: 3 },
      leaderboard: [],
      participants: 1,
    });
  });

  it('loads the real catalog (no longer hidden) and shows player progress over the full set', async () => {
    render(<CTFLobby />);

    expect((await screen.findAllByText('SQLi Login Bypass')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('region', { name: /aprende con guía/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /ponte a prueba/i })).toBeInTheDocument();
    expect(mocks.getChallenges).toHaveBeenCalledTimes(1);

    const progress = screen.getByRole('region', { name: /progreso del jugador/i });
    expect(within(progress).getByText(/3 retos activos · 450 PTS en juego/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: /retos resueltos/i })).toHaveAttribute('aria-valuenow', '33');
  });

  it('sorts pending challenges first, easiest and cheapest first', async () => {
    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    expect(cardTitles()).toEqual(['Caesar Salad', 'SQLi Login Bypass', 'Hidden in Plain Sight']);
  });

  it('filters by status without refetching', async () => {
    const user = userEvent.setup();
    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    await user.click(screen.getByRole('button', { name: 'Resueltos' }));
    expect(cardTitles()).toEqual(['Hidden in Plain Sight']);

    await user.click(screen.getByRole('button', { name: 'Pendientes' }));
    expect(cardTitles()).toEqual(['Caesar Salad', 'SQLi Login Bypass']);

    expect(mocks.getChallenges).toHaveBeenCalledTimes(1);
  });

  it('matches category chips case-insensitively against lowercase backend categories', async () => {
    const user = userEvent.setup();
    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    await user.click(screen.getByRole('button', { name: /crypto: 0 de 1 resueltos/i }));
    expect(cardTitles()).toEqual(['Caesar Salad']);
  });

  it('shows a filtered-empty state that is distinct from "no challenges", and can clear it', async () => {
    const user = userEvent.setup();
    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    await user.type(screen.getByRole('textbox', { name: /buscar retos/i }), 'zzz-no-existe');
    expect(await screen.findByText(/ningún reto coincide con tus filtros/i)).toBeInTheDocument();
    expect(screen.queryByText(/aún no hay retos disponibles/i)).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /limpiar filtros/i })[0]);
    expect((await screen.findAllByText('SQLi Login Bypass')).length).toBeGreaterThanOrEqual(1);
  });

  it('shows the real empty state when the backend has no challenges', async () => {
    mocks.getChallenges.mockResolvedValue([]);
    render(<CTFLobby />);

    expect(await screen.findByText(/aún no hay retos disponibles/i)).toBeInTheDocument();
  });

  it('surfaces a load error and refetches on retry instead of swallowing it', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockRejectedValueOnce(new Error('Error HTTP 500'));
    render(<CTFLobby />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Error HTTP 500');

    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect((await screen.findAllByText('SQLi Login Bypass')).length).toBeGreaterThanOrEqual(1);
    expect(mocks.getChallenges).toHaveBeenCalledTimes(2);
  });

  it('keeps showing challenges when the profile request fails', async () => {
    mocks.getAcademyState.mockRejectedValue(new Error('boom'));
    render(<CTFLobby />);

    expect((await screen.findAllByText('SQLi Login Bypass')).length).toBeGreaterThanOrEqual(1);
  });

  it('opens the real lab in a new tab when the challenge has an absolute target_url', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockResolvedValue([
      make({ id: '9', slug: 'web-009', title: 'Lab Reto', target_url: 'https://ctf.example.com/web-009/' }),
    ]);
    render(<CTFLobby />);
    await screen.findAllByText('Lab Reto');

    await user.click(screen.getByRole('button', { name: /lanzar reto/i }));

    const link = within(screen.getByRole('dialog')).getByRole('link', { name: /abrir reto/i });
    expect(link).toHaveAttribute('href', 'https://ctf.example.com/web-009/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('does not render a broken link when target_url is relative (backend base URL not configured)', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockResolvedValue([
      make({ id: '9', slug: 'web-009', title: 'Lab Reto', target_url: '/web-009/' }),
    ]);
    render(<CTFLobby />);
    await screen.findAllByText('Lab Reto');

    await user.click(screen.getByRole('button', { name: /lanzar reto/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).queryByRole('link', { name: /abrir reto/i })).not.toBeInTheDocument();
    expect(within(dialog).getByRole('status')).toHaveTextContent(/url pública/i);
  });

  it('refuses to link non-http(s) schemes such as javascript:', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockResolvedValue([
      make({ id: '9', slug: 'web-009', title: 'Lab Reto', target_url: 'javascript:alert(1)' }),
    ]);
    render(<CTFLobby />);
    await screen.findAllByText('Lab Reto');

    await user.click(screen.getByRole('button', { name: /lanzar reto/i }));

    expect(within(screen.getByRole('dialog')).queryByRole('link', { name: /abrir reto/i })).not.toBeInTheDocument();
  });

  it('does not fetch anything when there is no session', async () => {
    localStorage.clear();
    render(<CTFLobby />);

    await waitFor(() => expect(mocks.getChallenges).not.toHaveBeenCalled());
  });

  it('renders official EclipSec and UCN logos in the header and switches grid/list view', async () => {
    const user = userEvent.setup();
    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    expect(screen.getByAltText('Logo EclipSec')).toHaveAttribute('src', '/images/EclipSecLogo.png');
    expect(screen.getByAltText('Logo Academia de Ciberseguridad UCN')).toHaveAttribute(
      'src',
      '/images/ucn-colaboracion.png'
    );
    expect(screen.getByRole('link', { name: /volver a eclipsec\.cl/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /windows \(\.bat\)/i })).toHaveAttribute(
      'href',
      '/downloads/install-eclipsec-cli.bat'
    );
    expect(screen.getByRole('link', { name: /linux \(\.sh\)/i })).toHaveAttribute(
      'href',
      '/downloads/install-eclipsec-cli.sh'
    );

    const listBtn = screen.getByRole('button', { name: /vista en lista/i });
    const gridBtn = screen.getByRole('button', { name: /vista en cuadrícula/i });
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(gridBtn).toHaveAttribute('aria-pressed', 'false');

    // List view renders the table columns (category, name, status, solves count)
    expect(screen.getByText('Ejercicio')).toBeInTheDocument();
    expect(screen.getByText('Categoría')).toBeInTheDocument();
    expect(screen.getByText('Resueltos', { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText('Estado')).toBeInTheDocument();
    expect(screen.getByText('Resuelto')).toBeInTheDocument();
    expect(screen.getAllByText('Pendiente').length).toBe(2);

    await user.click(gridBtn);
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
    expect(listBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows CTF events section to regular users with status and 6-char join flow, without admin controls', async () => {
    const user = userEvent.setup();
    mocks.getEvents.mockResolvedValue([
      {
        id: 'ev-1',
        slug: 'torneo-privado',
        title: 'Torneo Privado UCN',
        description: 'Evento por invitación',
        visibility: 'PRIVATE',
        status: 'LIVE',
        registration_status: 'OPEN',
        registration_start: '2026-12-01T12:00:00Z',
        registration_end: '2026-12-20T12:00:00Z',
        starts_at: '2026-12-10T12:00:00Z',
        ends_at: '2026-12-20T12:00:00Z',
        participants_count: 5,
        challenges_count: 3,
        is_registered: false,
        is_active: true,
      },
    ]);
    mocks.joinEvent.mockResolvedValue({
      id: 'ev-1',
      slug: 'torneo-privado',
      title: 'Torneo Privado UCN',
      description: 'Evento por invitación',
      visibility: 'PRIVATE',
      status: 'LIVE',
      registration_status: 'OPEN',
      registration_start: '2026-12-01T12:00:00Z',
      registration_end: '2026-12-20T12:00:00Z',
      starts_at: '2026-12-10T12:00:00Z',
      ends_at: '2026-12-20T12:00:00Z',
      participants_count: 6,
      challenges_count: 3,
      is_registered: true,
      is_active: true,
    });

    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    await user.click(screen.getByRole('tab', { name: /eventos ctf/i }));

    expect(await screen.findByText('Torneo Privado UCN')).toBeInTheDocument();
    expect(screen.getByText('Privado')).toBeInTheDocument();
    expect(screen.getAllByText('En curso').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByRole('button', { name: /crear evento ctf/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /unirse con código/i }));
    const dialog = screen.getByRole('dialog', { name: /unirse a torneo privado ucn/i });
    await user.type(within(dialog).getByLabelText(/código secreto/i), 'eclp26');
    await user.click(within(dialog).getByRole('button', { name: /confirmar acceso/i }));

    await waitFor(() => expect(mocks.joinEvent).toHaveBeenCalledWith('ev-1', 'ECLP26'));
  });

  it('shows admin event creator, secret join code, and management controls when user is admin', async () => {
    const user = userEvent.setup();
    mocks.getAcademyState.mockResolvedValue({
      session: { username: 'admin', role: 'admin' },
      currentUser: { id: 'a1', username: 'admin', role: 'admin', nationality: 'CL', score: 0, rankName: 'Root', globalRank: 1 },
      leaderboard: [],
      participants: 1,
    });
    mocks.adminGetEvents.mockResolvedValue([
      {
        id: 'ev-adm',
        slug: 'torneo-admin',
        title: 'Laboratorio Privado Red Team',
        description: 'Solo invitados',
        visibility: 'PRIVATE',
        join_code: 'SEC777',
        status: 'UPCOMING',
        registration_status: 'OPEN',
        registration_start: '2026-12-01T12:00:00Z',
        registration_end: '2026-12-20T12:00:00Z',
        starts_at: '2026-12-18T12:00:00Z',
        ends_at: '2026-12-19T18:00:00Z',
        participants_count: 2,
        challenges_count: 1,
        challenge_ids: ['1'],
        is_registered: false,
        is_active: true,
        created_at: '2026-12-01T10:00:00Z',
      },
    ]);

    render(<CTFLobby />);
    await screen.findAllByText('SQLi Login Bypass');

    await user.click(screen.getByRole('tab', { name: /eventos ctf/i }));

    expect(await screen.findByText('Laboratorio Privado Red Team')).toBeInTheDocument();
    expect(screen.getByText('SEC777')).toBeInTheDocument();
    expect(screen.getByText('Próximo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /crear evento ctf/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /participantes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
  });

  it('allows admin to generate a complete event from a difficulty preset and custom challenge count', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockResolvedValue([
      make({ id: 'c-e1', slug: 'e1', title: 'Fácil Web', category: 'web', difficulty: 'EASY', points: 100 }),
      make({ id: 'c-e2', slug: 'e2', title: 'Fácil Crypto', category: 'crypto', difficulty: 'EASY', points: 100 }),
      make({ id: 'c-h1', slug: 'h1', title: 'Difícil Pwn', category: 'pwn', difficulty: 'HARD', points: 450 }),
    ]);
    mocks.getAcademyState.mockResolvedValue({
      session: { username: 'admin', role: 'admin' },
      currentUser: { id: 'a1', username: 'admin', role: 'admin', nationality: 'CL', score: 0, rankName: 'Root', globalRank: 1 },
      leaderboard: [],
      participants: 1,
    });
    mocks.adminGetEvents.mockResolvedValue([]);
    mocks.adminCreateEvent.mockResolvedValue({
      id: 'new-ev',
      slug: 'taller-practico',
      title: 'Taller Práctico CTF — Nivel Inicial',
      description: 'Desc',
      visibility: 'PRIVATE',
      join_code: 'ABC123',
      status: 'UPCOMING',
      registration_status: 'OPEN',
      registration_start: '2026-12-14T18:00:00Z',
      registration_end: '2026-12-15T00:00:00Z',
      starts_at: '2026-12-14T20:00:00Z',
      ends_at: '2026-12-14T23:00:00Z',
      participants_count: 0,
      challenges_count: 1,
      challenge_ids: ['c-e2'],
      is_registered: false,
      is_active: true,
      created_at: '2026-12-14T18:00:00Z',
    });

    render(<CTFLobby />);
    await screen.findAllByText('Fácil Web');
    await user.click(screen.getByRole('tab', { name: /eventos ctf/i }));

    await user.click(await screen.findByRole('button', { name: /crear evento ctf/i }));
    const dialog = screen.getByRole('dialog', { name: /crear evento ctf/i });

    // Pick EASY preset
    await user.click(within(dialog).getByRole('button', { name: /iniciación \/ taller \(fácil\)/i }));

    expect(
      within(dialog).getByDisplayValue('Taller Práctico CTF — Nivel Inicial')
    ).toBeInTheDocument();

    // Change count to 1 and apply custom selection
    const countInput = within(dialog).getByLabelText(/cantidad de ejercicios/i);
    await user.clear(countInput);
    await user.type(countInput, '1');
    await user.click(within(dialog).getByRole('button', { name: /aplicar selección/i }));

    expect(within(dialog).getByText(/1 ejercicios · 100 pts/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /^crear evento ctf$/i }));

    await waitFor(() =>
      expect(mocks.adminCreateEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Taller Práctico CTF — Nivel Inicial',
          visibility: 'PRIVATE',
          max_participants: 40,
          challenge_ids: ['c-e2'],
        })
      )
    );
  });

  it('unlocks progressive tiered hints step-by-step and displays post-solve remediation', async () => {
    const user = userEvent.setup();
    mocks.getChallenges.mockResolvedValue([
      make({
        id: 'ch-guide',
        slug: 'web-sqli-001',
        title: 'Login Bypass',
        is_solved: true,
        cwe: 'CWE-89',
        owasp_category: 'A03:2021 — Injection',
        tiered_hints: [
          { level: 1, title: 'Dónde observar', content: 'Revisa el formulario de acceso.' },
          { level: 2, title: 'Concepto técnico', content: 'Consultas parametrizadas.' },
        ],
        remediation: {
          summary: 'Concatenación directa de entrada en SQL.',
          secure_fix: 'Usar prepared statements.',
        },
      }),
    ]);

    render(<CTFLobby />);
    await screen.findAllByText('Login Bypass');

    await user.click(screen.getByRole('button', { name: /ver reto/i }));
    const dialog = screen.getByRole('dialog', { name: /login bypass/i });

    expect(within(dialog).getByText('CWE-89')).toBeInTheDocument();
    expect(within(dialog).getByText(/análisis y remediación defensiva/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/usar prepared statements/i)).toBeInTheDocument();

    expect(within(dialog).queryByText(/revisa el formulario de acceso/i)).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /desbloquear nivel 1/i }));
    expect(within(dialog).getByText(/revisa el formulario de acceso/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /desbloquear nivel 2/i }));
    expect(within(dialog).getByText(/consultas parametrizadas/i)).toBeInTheDocument();
  });
});
