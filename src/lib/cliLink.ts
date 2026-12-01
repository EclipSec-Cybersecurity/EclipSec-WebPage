import { SITE_CONFIG } from '../config/site';
import { getAuthToken } from './api';
import { getStoredUser } from '../services/auth';

export const CLI_INSTALLERS = {
    windowsBat: '/downloads/install-eclipsec-cli.bat',
    linuxSh: '/downloads/install-eclipsec-cli.sh',
    releasesUrl: 'https://github.com/EclipSec-Cybersecurity/eclipsec-cli/releases',
    repoUrl: 'https://github.com/EclipSec-Cybersecurity/eclipsec-cli',
} as const;

export const DEFAULT_PRODUCTION_CTF_API =
    'https://academiahackingucncqbo-production-23e2.up.railway.app';

export interface CliLinkPayload {
    version: 1;
    api_url: string;
    token: string;
    username: string;
    challenge_id?: string;
    issued_at: string;
}

export function buildCliLinkPayload(options?: {
    challengeId?: string;
}): CliLinkPayload | null {
    const token = getAuthToken();
    const user = getStoredUser();
    if (!token || !user?.username) {
        return null;
    }

    const apiUrl = SITE_CONFIG.apiUrl || DEFAULT_PRODUCTION_CTF_API;

    return {
        version: 1,
        api_url: apiUrl,
        token,
        username: user.username,
        ...(options?.challengeId ? { challenge_id: options.challengeId } : {}),
        issued_at: new Date().toISOString(),
    };
}

export function downloadCliLinkFile(options?: { challengeId?: string }): boolean {
    const payload = buildCliLinkPayload(options);
    if (!payload) return false;

    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eclipsec-link.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
}
