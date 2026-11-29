import { NextResponse, type NextRequest } from 'next/server';
import { clearAll, notConfigured, refreshTokens, setTokenCookies, spotifyConfig } from '@/lib/spotify/server';

/** Refresh the access token using the httpOnly refresh-token cookie. */
export async function POST(request: NextRequest) {
  const config = spotifyConfig(request);
  if (!config) return notConfigured();
  const tokens = await refreshTokens(request, config.clientId);
  if (!tokens) {
    const res = NextResponse.json({ error: 'not_connected' }, { status: 401 });
    clearAll(res);
    return res;
  }
  const res = NextResponse.json({ ok: true });
  const expiresAt = setTokenCookies(res, tokens);
  return NextResponse.json({ ok: true, expiresAt }, { headers: res.headers });
}
