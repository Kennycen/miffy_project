import { NextResponse, type NextRequest } from 'next/server';
import { authorizeUrl, codeChallenge, randomString } from '@/lib/spotify/pkce';
import { notConfigured, setPkceCookies, spotifyConfig } from '@/lib/spotify/server';

/** Start PKCE: remember verifier + state in short-lived httpOnly cookies, then go to Spotify. */
export async function GET(request: NextRequest) {
  const config = spotifyConfig(request);
  if (!config) return notConfigured();
  const verifier = randomString(64);
  const state = randomString(16);
  const url = authorizeUrl({ ...config, challenge: await codeChallenge(verifier), state });
  const res = NextResponse.redirect(url);
  setPkceCookies(res, verifier, state);
  return res;
}
