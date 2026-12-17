/**
 * Site-wide configuration constants.
 * Change values here to update them across the entire application.
 */

export const SITE_CONFIG = {
    /** Company / brand name */
    name: 'EclipSec',
    /** Legal entity name for copyright */
    legalName: 'EclipSec E.I.R.L.',
    /** Primary contact email */
    email: 'contacto@eclipsec.cl',
    /** Formspree form endpoint for the contact form */
    formspreeEndpoint: import.meta.env.VITE_FORMSPREE_ENDPOINT || '',
    /** Commercial endpoint for public quote requests (falls back to formspreeEndpoint if omitted) */
    quoteEndpoint:
        import.meta.env.VITE_QUOTE_ENDPOINT || import.meta.env.VITE_FORMSPREE_ENDPOINT || '',
    /** Backend API URL (e.g. Railway) - falls back to same-origin /api if empty */
    apiUrl: ((import.meta.env.VITE_API_URL || (import.meta.env as Record<string, string | undefined>).NEXT_PUBLIC_API_URL || '') as string).replace(/\/+$/, ''),
    /** Gemini Gem URL for the EclipSec CTF Academy AI Mentor */
    ctfMentorUrl:
        'https://gemini.google.com/customize/skills/d/10yWR81Fs3r7XwvxjuzA3z4e8hopYRbP_?usp=sharing',
} as const;

export const SOCIAL_LINKS = {
    github: 'https://github.com/EclipSec-Cybersecurity',
    linkedin: 'https://www.linkedin.com/in/eclipsec/',
    instagram: 'https://instagram.com/eclipsec_cl',
} as const;

export const NAV_ROUTES = {
    home: '/',
    services: '/servicios',
    quote: '/cotizar',
    about: '/nosotros',
    contact: '/contacto',
    ctf: '/ctf',
    ctfLobby: '/ctf/lobby',
    ctfChallenges: '/ctf/challenges',
    ctfLeaderboard: '/ctf/leaderboard',
    ctfProfile: '/ctf/profile',
    ctfDashboard: '/ctf/profile',
} as const;

/** Detail route for a single challenge in the CTF catalog. */
export const ctfChallengeRoute = (id: string) => `/ctf/challenges/${encodeURIComponent(id)}`;
