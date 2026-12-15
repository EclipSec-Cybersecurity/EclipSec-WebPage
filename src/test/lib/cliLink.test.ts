import { describe, it, expect, beforeEach } from 'vitest';
import { isJwtExpired, isLoggedIn } from '../../services/auth';
import {
    buildCliLinkPayload,
    CLI_INSTALLERS,
    injectAuthIntoInstaller,
} from '../../lib/cliLink';

function makeFakeJwt(expOffsetSeconds: number): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const exp = Math.floor(Date.now() / 1000) + expOffsetSeconds;
    const payload = btoa(JSON.stringify({ sub: 'user-1', exp }));
    return `${header}.${payload}.sig`;
}

describe('JWT expiry & CLI linking helpers', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('recognizes valid vs expired 4-hour JWT tokens in isLoggedIn()', () => {
        const validJwt = makeFakeJwt(4 * 3600);
        expect(isJwtExpired(validJwt)).toBe(false);
        localStorage.setItem('eclipsec_token', validJwt);
        expect(isLoggedIn()).toBe(true);

        const expiredJwt = makeFakeJwt(-60);
        expect(isJwtExpired(expiredJwt)).toBe(true);
        localStorage.setItem('eclipsec_token', expiredJwt);
        expect(isLoggedIn()).toBe(false);
        expect(localStorage.getItem('eclipsec_token')).toBeNull();
    });

    it('builds eclipsec-link.json payload and exposes installer paths', () => {
        expect(CLI_INSTALLERS.windowsBat).toBe('/downloads/install-eclipsec-cli.bat');
        expect(CLI_INSTALLERS.linuxSh).toBe('/downloads/install-eclipsec-cli.sh');

        localStorage.setItem('eclipsec_token', makeFakeJwt(3600));
        localStorage.setItem(
            'eclipsec_ctf_user',
            JSON.stringify({ id: 'u1', username: 'neo', nationality: 'CL', score: 0, role: 'user' })
        );

        const payload = buildCliLinkPayload({ challengeId: 'web-sqli-001' });
        expect(payload).not.toBeNull();
        expect(payload?.username).toBe('neo');
        expect(payload?.challenge_id).toBe('web-sqli-001');
        expect(payload?.version).toBe(1);
    });

    it('embeds Base64 account credentials cleanly into both .sh and .bat installers', () => {
        const payload = {
            version: 1 as const,
            api_url: 'https://api.eclipsec.cl',
            token: 'jwt-secret-token',
            username: 'trigo',
            challenge_id: 'web-sqli-001',
            issued_at: '2026-12-15T19:00:00Z',
        };

        const shResult = injectAuthIntoInstaller(
            '#!/usr/bin/env bash\nECLIPSEC_LINK_B64=""\necho ok\n',
            'linux',
            payload
        );
        const shMatch = shResult.match(/ECLIPSEC_LINK_B64="([A-Za-z0-9+/=]+)"/);
        expect(shMatch).not.toBeNull();
        expect(JSON.parse(atob(shMatch![1]))).toEqual(payload);

        const batResult = injectAuthIntoInstaller(
            '@echo off\nset "ECLIPSEC_LINK_B64="\necho ok\n',
            'windows',
            payload
        );
        const batMatch = batResult.match(/set "ECLIPSEC_LINK_B64=([A-Za-z0-9+/=]+)"/);
        expect(batMatch).not.toBeNull();
        expect(JSON.parse(atob(batMatch![1]))).toEqual(payload);
        expect(batResult).toContain('\r\n');
    });
});
