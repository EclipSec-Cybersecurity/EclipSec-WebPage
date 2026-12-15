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

export type InstallerPlatform = 'windows' | 'linux';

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

function encodeUtf8ToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

export function injectAuthIntoInstaller(
    template: string,
    platform: InstallerPlatform,
    payload: CliLinkPayload
): string {
    const encoded = encodeUtf8ToBase64(JSON.stringify(payload));
    if (platform === 'linux') {
        const marker = 'ECLIPSEC_LINK_B64=""';
        if (template.includes(marker)) {
            return template.replace(marker, `ECLIPSEC_LINK_B64="${encoded}"`);
        }
        return `${template}\nECLIPSEC_LINK_B64="${encoded}"\n`;
    }

    const batMarker = 'set "ECLIPSEC_LINK_B64="';
    const replaced = template.includes(batMarker)
        ? template.replace(batMarker, `set "ECLIPSEC_LINK_B64=${encoded}"`)
        : template;
    // Ensure Windows CRLF endings
    return replaced.replace(/\r?\n/g, '\r\n');
}

function triggerBlobDownload(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function downloadCliLinkFile(options?: { challengeId?: string }): boolean {
    const payload = buildCliLinkPayload(options);
    if (!payload) return false;

    const json = JSON.stringify(payload, null, 2);
    triggerBlobDownload(json, 'eclipsec-link.json', 'application/json');
    return true;
}

/**
 * Downloads the .bat (Windows) or .sh (Linux) installer pre-configured with the
 * currently authenticated user's link payload so running the installer
 * automatically authenticates EclipSec CLI with their account.
 */
export async function downloadCliInstaller(
    platform: InstallerPlatform,
    options?: { challengeId?: string }
): Promise<'authenticated' | 'generic'> {
    const staticUrl =
        platform === 'windows' ? CLI_INSTALLERS.windowsBat : CLI_INSTALLERS.linuxSh;
    const filename =
        platform === 'windows' ? 'install-eclipsec-cli.bat' : 'install-eclipsec-cli.sh';
    const payload = buildCliLinkPayload(options);

    if (!payload) {
        return 'generic';
    }

    try {
        const res = await fetch(staticUrl);
        if (!res.ok) return 'generic';
        const template = await res.text();
        const personalized = injectAuthIntoInstaller(template, platform, payload);
        triggerBlobDownload(personalized, filename, 'text/plain;charset=utf-8');
        return 'authenticated';
    } catch {
        return 'generic';
    }
}
