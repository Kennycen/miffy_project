'use client';

import { useEffect, useRef, useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon } from '@/components/ui/pixel-icon';
import { PixelToggle } from '@/components/ui/pixel-toggle';
import type { Mode, Status } from '@/features/timer/engine';
import { spotifyPlaylistId, youtubeEmbedUrl } from '../links';
import { createSpotifyPlayer, type SpotifyHandle, type TrackInfo } from '../spotify-sdk';
import { useMusicStore } from '../store';
import { CHARACTER } from '@/features/mascot/character';

type SpotifyStatus = { configured: boolean; connected: boolean } | null;

const field = 'pixel-inset w-full bg-paper-2 px-2 py-1 text-base text-text placeholder:text-text-soft';

/** Pixel cassette; reels turn (in steps) while music plays. */
function Cassette({ track, playing }: { track: TrackInfo | null; playing: boolean }) {
  return (
    <div className="pixel-border-sm flex flex-col gap-2 bg-accent px-3 py-3 text-accent-text">
      <div className="truncate bg-paper px-2 py-1 text-base text-text">
        {track ? `${track.name} by ${track.artist}` : 'Nothing playing yet'}
      </div>
      <div className="flex items-center justify-center gap-10" aria-hidden>
        {[0, 1].map((i) => (
          <span
            key={i}
            className={`block h-7 w-7 bg-paper shadow-[0_0_0_3px_var(--line)] ${playing ? 'animate-[spin_1.6s_steps(4)_infinite]' : ''}`}
          >
            <span className="m-[10px] block h-2 w-2 bg-line" />
          </span>
        ))}
      </div>
    </div>
  );
}

function SpotifyPremiumPlayer({
  focusId,
  breakId,
  mode,
  status,
}: {
  focusId: string | null;
  breakId: string | null;
  mode: Mode;
  status: Status;
}) {
  const { autoSwitch, pauseWithTimer } = useMusicStore();
  const handle = useRef<SpotifyHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [track, setTrack] = useState<TrackInfo | null>(null);
  const [error, setError] = useState<{ kind: 'premium' | 'auth' | 'other'; message: string } | null>(null);
  const wanted = mode === 'focus' ? focusId : (breakId ?? focusId);

  useEffect(() => {
    let cancelled = false;
    void createSpotifyPlayer({
      onReady: () => !cancelled && setReady(true),
      onTrack: (t) => !cancelled && setTrack(t),
      onError: (kind, message) => !cancelled && setError({ kind, message }),
    }).then((h) => {
      if (cancelled) h.player.disconnect();
      else handle.current = h;
    });
    return () => {
      cancelled = true;
      handle.current?.player.disconnect();
    };
  }, []);

  // switch playlists with the timer mode
  useEffect(() => {
    if (ready && autoSwitch && wanted && status === 'running') void handle.current?.playPlaylist(wanted);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to mode/playlist changes
  }, [ready, autoSwitch, wanted]);

  // pause / resume with the timer
  useEffect(() => {
    if (!ready || !pauseWithTimer || !handle.current) return;
    if (status === 'paused') void handle.current.player.pause();
    if (status === 'running' && track?.paused) void handle.current.player.resume();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to timer status
  }, [ready, pauseWithTimer, status]);

  if (error?.kind === 'premium') {
    return (
      <p className="text-text-soft">
        Full playback control needs Spotify Premium. The player below still works for free accounts.
      </p>
    );
  }
  if (error) return <p className="text-text-soft">Spotify couldn’t start ({error.message}). Try reconnecting.</p>;
  return (
    <div className="flex flex-col gap-3">
      <Cassette track={track} playing={Boolean(track && !track.paused)} />
      <div className="flex justify-center gap-3">
        <PixelButton
          size="sm"
          icon={track && !track.paused ? 'pause' : 'play'}
          disabled={!ready}
          onClick={() => {
            if (!track && wanted) void handle.current?.playPlaylist(wanted);
            else void handle.current?.player.togglePlay();
          }}
        >
          {track && !track.paused ? 'Pause' : 'Play'}
        </PixelButton>
        <PixelButton
          size="sm"
          icon="skip"
          disabled={!ready || !track}
          onClick={() => void handle.current?.player.nextTrack()}
        >
          Next
        </PixelButton>
      </div>
      {!ready && <p className="text-center text-sm text-text-soft">Connecting to Spotify…</p>}
    </div>
  );
}

/** Music: Spotify (Premium SDK or free embed) or a YouTube embed. Off by default. */
export function MusicPlayer({ mode, status }: { mode: Mode; status: Status }) {
  const music = useMusicStore();
  const [spotify, setSpotify] = useState<SpotifyStatus>(null);

  useEffect(() => {
    if (music.source !== 'spotify' || spotify) return;
    fetch('/api/spotify/status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((s: SpotifyStatus) => setSpotify(s))
      .catch(() => setSpotify({ configured: false, connected: false }));
  }, [music.source, spotify]);

  const focusId = spotifyPlaylistId(music.focusPlaylist);
  const breakId = spotifyPlaylistId(music.breakPlaylist);
  const embedId = music.autoSwitch && mode !== 'focus' ? (breakId ?? focusId) : focusId;
  const yt = youtubeEmbedUrl(music.youtubeUrl);

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Music source" className="flex flex-wrap gap-3">
        {(['off', 'spotify', 'youtube'] as const).map((s) => (
          <PixelButton
            key={s}
            size="sm"
            role="radio"
            aria-checked={music.source === s}
            variant={music.source === s ? 'primary' : 'secondary'}
            onClick={() => music.update({ source: s })}
          >
            {s === 'off' ? 'Off' : s === 'spotify' ? 'Spotify' : 'YouTube'}
          </PixelButton>
        ))}
      </div>

      {music.source === 'off' && (
        <p className="text-text-soft">
          Bring your own playlist from Spotify or YouTube. The ambient sounds above work on their own too.
        </p>
      )}

      {music.source === 'spotify' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              Focus playlist
              <input
                className={field}
                value={music.focusPlaylist}
                onChange={(e) => music.update({ focusPlaylist: e.target.value })}
                placeholder="open.spotify.com/playlist/…"
              />
            </label>
            <label className="flex flex-col gap-1">
              Break playlist
              <input
                className={field}
                value={music.breakPlaylist}
                onChange={(e) => music.update({ breakPlaylist: e.target.value })}
                placeholder="optional"
              />
            </label>
          </div>
          {music.focusPlaylist && !focusId && (
            <p className="text-sm text-berry">That doesn’t look like a Spotify playlist link.</p>
          )}
          <PixelToggle
            id="music-switch"
            label="Switch playlists with the timer"
            checked={music.autoSwitch}
            onChange={(v) => music.update({ autoSwitch: v })}
          />

          {spotify?.connected ? (
            <>
              <PixelToggle
                id="music-pause"
                label="Pause music when the timer pauses"
                checked={music.pauseWithTimer}
                onChange={(v) => music.update({ pauseWithTimer: v })}
              />
              <SpotifyPremiumPlayer focusId={focusId} breakId={breakId} mode={mode} status={status} />
            </>
          ) : (
            spotify && (
              <p className="text-sm text-text-soft">
                {spotify.configured ? (
                  <>
                    <a className="underline" href="/api/spotify/login">
                      Connect Spotify
                    </a>{' '}
                    (Premium) to control playback from here. The player below works without connecting.
                  </>
                ) : (
                  'Spotify login isn’t set up on this server, so you get the embedded player. It works with any account.'
                )}
              </p>
            )
          )}

          {embedId && (
            <iframe
              key={embedId}
              title="Spotify playlist"
              src={`https://open.spotify.com/embed/playlist/${embedId}?theme=0`}
              className="h-[152px] w-full border-0 shadow-[0_0_0_2px_var(--line)]"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
        </>
      )}

      {music.source === 'youtube' && (
        <>
          <label className="flex flex-col gap-1">
            YouTube video or playlist link
            <input
              className={field}
              value={music.youtubeUrl}
              onChange={(e) => music.update({ youtubeUrl: e.target.value })}
              placeholder="youtube.com/watch?v=…"
            />
          </label>
          {music.youtubeUrl && !yt && <p className="text-sm text-berry">That doesn’t look like a YouTube link.</p>}
          {yt && (
            <iframe
              title="YouTube player"
              src={yt}
              className="aspect-video w-full border-0 shadow-[0_0_0_2px_var(--line)]"
              allow="autoplay; encrypted-media; picture-in-picture"
              loading="lazy"
            />
          )}
        </>
      )}

      <p className="flex items-center gap-2 text-sm text-text-soft">
        <PixelIcon name="note" size={12} /> Music plays through Spotify or YouTube. {CHARACTER.name} never stores your
        account.
      </p>
    </div>
  );
}
