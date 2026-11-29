'use client';

import { CHARACTER } from '@/features/mascot/character';

/**
 * Minimal Spotify Web Playback SDK wrapper (Premium only). The SDK script is loaded on
 * demand; tokens come from /api/spotify/token (httpOnly cookies stay on the server).
 */
interface SpotifyPlayer {
  connect(): Promise<boolean>;
  disconnect(): void;
  pause(): Promise<void>;
  resume(): Promise<void>;
  togglePlay(): Promise<void>;
  nextTrack(): Promise<void>;
  setVolume(v: number): Promise<void>;
  addListener(event: string, cb: (payload: never) => void): boolean;
}
interface SpotifyNS {
  Player: new (opts: {
    name: string;
    getOAuthToken: (cb: (t: string) => void) => void;
    volume?: number;
  }) => SpotifyPlayer;
}
declare global {
  interface Window {
    Spotify?: SpotifyNS;
    onSpotifyWebPlaybackSDKReady?: () => void;
  }
}

export interface TrackInfo {
  name: string;
  artist: string;
  paused: boolean;
}

export async function fetchToken(): Promise<string | null> {
  const res = await fetch('/api/spotify/token', { cache: 'no-store' });
  if (!res.ok) return null;
  return ((await res.json()) as { accessToken?: string }).accessToken ?? null;
}

let sdkPromise: Promise<SpotifyNS> | null = null;
function loadSdk(): Promise<SpotifyNS> {
  if (window.Spotify) return Promise.resolve(window.Spotify);
  sdkPromise ??= new Promise((resolve) => {
    window.onSpotifyWebPlaybackSDKReady = () => resolve(window.Spotify!);
    const s = document.createElement('script');
    s.src = 'https://sdk.scdn.co/spotify-player.js';
    s.async = true;
    document.body.appendChild(s);
  });
  return sdkPromise;
}

export interface SpotifyHandle {
  player: SpotifyPlayer;
  playPlaylist: (playlistId: string) => Promise<boolean>;
}

export async function createSpotifyPlayer(handlers: {
  onReady: () => void;
  onTrack: (t: TrackInfo | null) => void;
  onError: (kind: 'premium' | 'auth' | 'other', message: string) => void;
}): Promise<SpotifyHandle> {
  const Spotify = await loadSdk();
  let deviceId = '';
  const player = new Spotify.Player({
    name: CHARACTER.appName,
    volume: 0.6,
    getOAuthToken: (cb) => void fetchToken().then((t) => t && cb(t)),
  });
  player.addListener('ready', ((e: { device_id: string }) => {
    deviceId = e.device_id;
    handlers.onReady();
  }) as (p: never) => void);
  player.addListener('player_state_changed', ((
    s: {
      paused: boolean;
      track_window: { current_track: { name: string; artists: { name: string }[] } };
    } | null,
  ) => {
    if (!s) return handlers.onTrack(null);
    const t = s.track_window.current_track;
    handlers.onTrack({ name: t.name, artist: t.artists.map((a) => a.name).join(', '), paused: s.paused });
  }) as (p: never) => void);
  player.addListener('account_error', ((e: { message: string }) => handlers.onError('premium', e.message)) as (
    p: never,
  ) => void);
  player.addListener('authentication_error', ((e: { message: string }) => handlers.onError('auth', e.message)) as (
    p: never,
  ) => void);
  player.addListener('initialization_error', ((e: { message: string }) => handlers.onError('other', e.message)) as (
    p: never,
  ) => void);
  await player.connect();

  const playPlaylist = async (playlistId: string) => {
    const token = await fetchToken();
    if (!token || !deviceId) return false;
    const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ context_uri: `spotify:playlist:${playlistId}` }),
    });
    return res.ok;
  };
  return { player, playPlaylist };
}
