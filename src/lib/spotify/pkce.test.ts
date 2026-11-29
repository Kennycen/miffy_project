import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { authorizeUrl, codeChallenge, randomString, SPOTIFY_SCOPES } from './pkce';

describe('PKCE', () => {
  it('is the base64url SHA-256 of the verifier (checked against node:crypto)', async () => {
    for (const v of ['dBjftJeZ4CVP-mJ92K27uhbUJU4ckThIRSxGSmUz-AI', randomString(64), randomString(128)]) {
      const expected = createHash('sha256').update(v).digest('base64url');
      expect(await codeChallenge(v)).toBe(expected);
    }
  });
  it('makes unreserved-character verifiers of the right length', () => {
    const v = randomString(64);
    expect(v).toHaveLength(64);
    expect(v).toMatch(/^[A-Za-z0-9\-._~]+$/);
    expect(randomString(64)).not.toBe(v);
  });
  it('builds the authorize URL with S256 and all scopes', () => {
    const url = new URL(authorizeUrl({ clientId: 'cid', redirectUri: 'http://x/cb', challenge: 'abc', state: 's1' }));
    expect(url.origin).toBe('https://accounts.spotify.com');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('scope')).toBe(SPOTIFY_SCOPES.join(' '));
    expect(url.searchParams.get('client_secret')).toBeNull();
  });
});
