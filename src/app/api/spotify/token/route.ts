import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, notConfigured, refreshTokens, setTokenCookies, spotifyConfig } from '@/lib/spotify/server';

/**
 * Hands the current access token to the Web Playback SDK (it needs one in the browser),
 * refreshing first when it's about to expire. The refresh token never leaves the server.
 */
export async function GET(request: NextRequest) {
  const config = spotifyConfig(request);
  if (!config) return notConfigured();
  const access = request.cookies.get(COOKIE.access)?.value;
  const expiresAt = Number(request.cookies.get(COOKIE.expires)?.value ?? 0);
  if (access && expiresAt - Date.now() > 60_000) {
    return NextResponse.json({ accessToken: access, expiresAt }, { headers: { 'Cache-Control': 'no-store' } });
  }
  const tokens = await refreshTokens(request, config.clientId);
  if (!tokens) return NextResponse.json({ error: 'not_connected' }, { status: 401 });
  const res = NextResponse.json({ accessToken: tokens.access_token }, { headers: { 'Cache-Control': 'no-store' } });
  setTokenCookies(res, tokens);
  return res;
}
