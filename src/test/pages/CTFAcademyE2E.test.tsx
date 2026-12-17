import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../i18n';
import CTF from '../../pages/CTF';
import CTFLobby from '../../pages/CTFLobby';
import CTFProfile from '../../pages/CTFProfile';
import CTFChallengeCatalog from '../../pages/CTFChallengeCatalog';
import CTFChallengeDetail from '../../pages/CTFChallengeDetail';
import CTFChallengeRedirect from '../../pages/CTFChallengeRedirect';
import CTFLeaderboard from '../../pages/CTFLeaderboard';

const MOCK_CHALLENGES = [
  {
    id: 'ch-1',
    slug: 'web-sqli-001',
    title: 'Login Bypass',
    name: 'Login Bypass',
    description: 'Bypass del formulario de acceso mediante SQL.',
    category: 'web',
    difficulty: 'EASY',
    points: 100,
    version: '1.0',
    repository: 'ElRetrillo/retos_ctf',
    path: 'web/sqli-001',
    solves_count: 12,
    is_solved: false,
    cwe: 'CWE-89',
    owasp_category: 'A03:2021 — Injection',
    tiered_hints: [
      { level: 1, title: 'Dónde observar', content: 'Revisa el login.' },
      { level: 2, title: 'Concepto técnico', content: 'Parámetros SQL.' },
    ],
    remediation: null,
  },
  {
    id: 'ch-2',
    slug: 'pwn-ret2win-004',
    title: 'Redirección de Flujo (ret2win)',
    name: 'Redirección de Flujo (ret2win)',
    description: 'Reto avanzado de memoria en C.',
    category: 'pwn',
    difficulty: 'HARD',
    points: 450,
    version: '1.0',
    repository: 'ElRetrillo/retos_ctf',
    path: 'pwn/ret2win-004',
    solves_count: 2,
    is_solved: false,
    cwe: 'CWE-121',
    owasp_category: 'Seguridad en Memoria',
    tiered_hints: [
      { level: 1, title: 'Dónde observar', content: 'Inspecciona vuln.c.' },
    ],
    remediation: null,
  },
];

const MOCK_USER = {
  id: 'u-1',
  username: 'tester_ucn',
  email: 'tester@ucn.cl',
  nationality: 'CL',
  role: 'user',
  score: 100,
  rankName: 'Script Kiddie',
  globalRank: 1,
  solves_count: 1,
  mfa_enabled: false,
  created_at: '2026-12-01T10:00:00Z',
};

const MOCK_EVENTS = [
  {
    id: 'ev-1',
    slug: 'taller-e2e',
    title: 'Torneo Privado E2E',
    description: 'Evento de validación E2E',
    visibility: 'PRIVATE',
    status: 'LIVE',
    registration_status: 'OPEN',
    registration_start: '2026-12-01T00:00:00Z',
    registration_end: '2026-12-30T00:00:00Z',
    starts_at: '2026-12-01T00:00:00Z',
    ends_at: '2026-12-30T00:00:00Z',
    participants_count: 3,
    challenges_count: 1,
    is_registered: false,
    is_active: true,
  },
];

function createRoutedFetchMock() {
  let joined = false;
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = (init?.method || 'GET').toUpperCase();

    const jsonResp = (data: unknown, status = 200) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => data,
    });

    if (url.includes('/api/ctf-academy')) {
      return jsonResp({
        ok: true,
        data: {
          session: { username: MOCK_USER.username, role: MOCK_USER.role },
          currentUser: MOCK_USER,
          leaderboard: [{ username: MOCK_USER.username, score: 100, nationality: 'CL', rank: 1 }],
          participants: 1,
        },
      });
    }
    if (url.includes('/api/v1/auth/me')) {
      return jsonResp(MOCK_USER);
    }
    if (url.includes('/api/v1/users/')) {
      return jsonResp({
        ...MOCK_USER,
        badges: [],
        category_breakdown: [],
        recent_solves: [],
      });
    }
    if (url.includes('/api/v1/leaderboard')) {
      return jsonResp({
        total_players: 1,
        leaderboard: [
          {
            rank: 1,
            user_id: MOCK_USER.id,
            username: MOCK_USER.username,
            nationality: 'CL',
            score: 100,
            solves_count: 1,
          },
        ],
      });
    }
    if (url.includes('/api/v1/challenges/recent')) {
      return jsonResp(MOCK_CHALLENGES);
    }
    if (url.includes('/api/v1/challenges/categories')) {
      return jsonResp([
        { category: 'web', count: 1 },
        { category: 'pwn', count: 1 },
      ]);
    }
    if (url.match(/\/api\/v1\/challenges\/(web-sqli-001|ch-1)$/)) {
      return jsonResp(MOCK_CHALLENGES[0]);
    }
    if (url.includes('/api/v1/challenges')) {
      return jsonResp(MOCK_CHALLENGES);
    }
    if (url.includes('/api/v1/events/ev-1/join') && method === 'POST') {
      joined = true;
      return jsonResp({ ...MOCK_EVENTS[0], is_registered: true, participants_count: 4 });
    }
    if (url.includes('/api/v1/events/ev-1') && method === 'GET') {
      return jsonResp({
        ...MOCK_EVENTS[0],
        is_registered: joined,
        challenges: [MOCK_CHALLENGES[0]],
        scoreboard: [{ rank: 1, user_id: MOCK_USER.id, username: MOCK_USER.username, score: 100, solved_count: 1 }],
      });
    }
    if (url.includes('/api/v1/mentor/chat') && method === 'POST') {
      return jsonResp({
        reply: '[Reto: Login Bypass | Nivel de pista: 1/4]\nInspecciona cómo valida las credenciales el formulario.',
        model: 'gemini-3.5-flash-lite',
      });
    }
    if (url.includes('/api/v1/events')) {
      return jsonResp([{ ...MOCK_EVENTS[0], is_registered: joined }]);
    }

    return jsonResp({ detail: `Unhandled route: ${url}` }, 404);
  });
}

function renderCtfApp(initialEntries: string[]) {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/ctf" element={<CTF />} />
          <Route path="/ctf/lobby" element={<CTFLobby />} />
          <Route path="/ctf/challenges" element={<CTFChallengeCatalog />} />
          <Route path="/ctf/leaderboard" element={<CTFLeaderboard />} />
          <Route path="/ctf/challenges/:challengeId" element={<CTFChallengeDetail />} />
          <Route path="/ctf/challenge/:challengeId" element={<CTFChallengeRedirect />} />
          <Route path="/ctf/profile" element={<CTFProfile />} />
          <Route path="/ctf/profile/:username" element={<CTFProfile />} />
          <Route path="/ctf/dashboard" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/dashboard" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/perfil" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/profile" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/" element={<div data-testid="eclipsec-home">EclipSec Main Home</div>} />
        </Routes>
      </MemoryRouter>
    </I18nextProvider>
  );
}

describe('CTF Academy E2E navigation, challenge redirects & event flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', createRoutedFetchMock());
  });

  it('redirects unauthenticated visitors from /ctf/lobby to /ctf login', async () => {
    renderCtfApp(['/ctf/lobby']);
    expect(await screen.findByRole('heading', { name: /ucn ctf academy/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /autenticar/i })).toBeInTheDocument();
  });

  it('redirects legacy singular /ctf/challenge/:id to /ctf/challenges/:id and loads challenge detail', async () => {
    renderCtfApp(['/ctf/challenge/web-sqli-001']);

    expect(await screen.findByRole('heading', { name: /login bypass/i })).toBeInTheDocument();
    expect(screen.getByText(/ElRetrillo\/retos_ctf/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /volver al catálogo/i })).toHaveAttribute(
      'href',
      '/ctf/challenges'
    );
  });

  it('navigates from public catalog (/ctf/challenges) to challenge detail and back', async () => {
    const user = userEvent.setup();
    renderCtfApp(['/ctf/challenges']);

    expect(await screen.findByText('Login Bypass')).toBeInTheDocument();
    const detailLinks = screen.getAllByRole('link', { name: /ver challenge/i });
    await user.click(detailLinks[0]);

    expect(await screen.findByRole('heading', { name: /login bypass/i })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /volver al catálogo/i }));
    expect(await screen.findByText('Redirección de Flujo (ret2win)')).toBeInTheDocument();
  });

  it('redirects legacy /ctf/dashboard shortcut to /ctf/profile for authenticated users', async () => {
    localStorage.setItem('eclipsec_token', 'valid-jwt-token');
    renderCtfApp(['/ctf/dashboard']);

    expect(await screen.findByRole('heading', { name: /tester_ucn/i })).toBeInTheDocument();
  });

  it('completes full authenticated /ctf/lobby flow: shelves, challenge modal, hints, events arena, leaderboard, and return to eclipsec.cl', async () => {
    const user = userEvent.setup();
    localStorage.setItem('eclipsec_token', 'valid-jwt-token');

    renderCtfApp(['/ctf/lobby']);

    // 1. Shelves + HTB list + Mentor IA header button render
    expect(await screen.findByRole('region', { name: /aprende con guía/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /ponte a prueba/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mentor ia/i })).toBeInTheDocument();

    // 2. Open challenge from shelf -> inspect CLI launch, progressive hints & embedded Mentor IA chat
    const shelf = screen.getByRole('region', { name: /aprende con guía/i });
    await user.click(within(shelf).getByText('Login Bypass'));

    const dialog = screen.getByRole('dialog', { name: /login bypass/i });
    expect(within(dialog).getByText(/eclipsec challenge start web-sqli-001/i)).toBeInTheDocument();
    expect(within(dialog).getByText('CWE-89')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /desbloquear nivel 1/i }));
    expect(within(dialog).getByText(/revisa el login/i)).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /abrir laboratorio ctf/i })).toHaveAttribute(
      'href',
      '/ctf/challenges/web-sqli-001'
    );

    await user.click(within(dialog).getByRole('button', { name: /abrir mentor ia/i }));
    const mentorDialog = screen.getByRole('dialog', { name: /mentor ia eclipsec/i });
    expect(within(mentorDialog).getByText(/reto activo: login bypass/i)).toBeInTheDocument();
    await user.type(
      within(mentorDialog).getByLabelText(/mensaje para mentor ia/i),
      'Probé enviar admin en el login'
    );
    await user.click(within(mentorDialog).getByRole('button', { name: /enviar/i }));
    expect(
      await within(mentorDialog).findByText(/inspecciona cómo valida las credenciales/i)
    ).toBeInTheDocument();
    await user.click(within(mentorDialog).getByRole('button', { name: /cerrar mentor ia/i }));

    // 3. Switch to Eventos CTF -> join private event with 6-char code -> enter event arena
    await user.click(screen.getByRole('tab', { name: /eventos ctf/i }));
    expect(await screen.findByText('Torneo Privado E2E')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /unirse con código/i }));
    const joinModal = screen.getByRole('dialog', { name: /unirse a torneo privado e2e/i });
    await user.type(within(joinModal).getByLabelText(/código secreto/i), 'ABC123');
    await user.click(within(joinModal).getByRole('button', { name: /confirmar acceso/i }));

    const enterBtn = await screen.findByRole('button', { name: /entrar al evento/i });
    await user.click(enterBtn);
    expect(await screen.findByText(/ranking del evento/i)).toBeInTheDocument();
    expect(screen.getAllByText('Login Bypass').length).toBeGreaterThanOrEqual(1);

    // 4. Navigate to Ranking (/ctf/leaderboard)
    await user.click(screen.getByRole('link', { name: /ranking/i }));
    await waitFor(() => expect(screen.getByText(/tester_ucn/i)).toBeInTheDocument());

    // 5. Return to eclipsec.cl from lobby
    const { unmount } = renderCtfApp(['/ctf/lobby']);
    await screen.findAllByRole('region', { name: /aprende con guía/i });
    const homeLinks = screen.getAllByRole('link', { name: /volver a eclipsec\.cl/i });
    await user.click(homeLinks[homeLinks.length - 1]);
    expect(await screen.findByTestId('eclipsec-home')).toBeInTheDocument();
    unmount();
  });
});
