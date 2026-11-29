import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, spotifyConfig } from '@/lib/spotify/server';

/** Lets the client know whether Spotify is set up on the server and whether this browser is connected. */
export function GET(request: NextRequest) {
  const configured = spotifyConfig(request) !== null;
  const connected = configured && Boolean(request.cookies.get(COOKIE.refresh)?.value);
  return NextResponse.json({ configured, connected }, { headers: { 'Cache-Control': 'no-store' } });
}
