import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, notConfigured, requestToken, setTokenCookies, spotifyConfig } from '@/lib/spotify/server';

/** Exchange the authorization code (with the PKCE verifier) for tokens. */
export async function GET(request: NextRequest) {
  const config = spotifyConfig(request);
  if (!config) return notConfigured();
  const params = request.nextUrl.searchParams;
  const home = new URL('/', request.nextUrl.origin);
  const code = params.get('code');
  const state = params.get('state');
  const verifier = request.cookies.get(COOKIE.verifier)?.value;
  if (!code || !verifier || !state || state !== request.cookies.get(COOKIE.state)?.value) {
    home.searchParams.set('spotify', 'error');
    return NextResponse.redirect(home);
  }
  const tokens = await requestToken({
    grant_type: 'authorization_code',
    code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
    code_verifier: verifier,
  });
  home.searchParams.set('spotify', tokens ? 'connected' : 'error');
  const res = NextResponse.redirect(home);
  res.cookies.delete(COOKIE.verifier);
  res.cookies.delete(COOKIE.state);
  if (tokens) setTokenCookies(res, tokens);
  return res;
}
