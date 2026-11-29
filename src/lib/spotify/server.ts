import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import type { TokenResponse } from './pkce';

export const COOKIE = {
  verifier: 'sp_verifier',
  state: 'sp_state',
  access: 'sp_access',
  refresh: 'sp_refresh',
  expires: 'sp_expires',
} as const;

const secure = process.env.NODE_ENV === 'production';
const base = { httpOnly: true, secure, sameSite: 'lax' as const, path: '/' };

export function spotifyConfig(request: NextRequest) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const redirectUri =
    process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI ?? new URL('/api/spotify/callback', request.nextUrl.origin).toString();
  return clientId ? { clientId, redirectUri } : null;
}

export function notConfigured() {
  return NextResponse.json({ error: 'not_configured' }, { status: 503 });
}

export async function requestToken(body: Record<string, string>): Promise<TokenResponse | null> {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return (await res.json()) as TokenResponse;
}

/** Store tokens in httpOnly cookies; the access token is only handed to the SDK via /api/spotify/token. */
export function setTokenCookies(res: NextResponse, t: TokenResponse): number {
  const expiresAt = Date.now() + t.expires_in * 1000;
  res.cookies.set(COOKIE.access, t.access_token, { ...base, maxAge: t.expires_in });
  res.cookies.set(COOKIE.expires, String(expiresAt), { ...base, maxAge: 60 * 60 * 24 * 30 });
  if (t.refresh_token) res.cookies.set(COOKIE.refresh, t.refresh_token, { ...base, maxAge: 60 * 60 * 24 * 30 });
  return expiresAt;
}

export function setPkceCookies(res: NextResponse, verifier: string, state: string) {
  res.cookies.set(COOKIE.verifier, verifier, { ...base, maxAge: 600 });
  res.cookies.set(COOKIE.state, state, { ...base, maxAge: 600 });
}

export function clearAll(res: NextResponse) {
  for (const name of Object.values(COOKIE)) res.cookies.delete(name);
}

export async function refreshTokens(request: NextRequest, clientId: string) {
  const refresh = request.cookies.get(COOKIE.refresh)?.value;
  if (!refresh) return null;
  return requestToken({ grant_type: 'refresh_token', refresh_token: refresh, client_id: clientId });
}
