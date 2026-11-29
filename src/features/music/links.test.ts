import { describe, expect, it } from 'vitest';
import { spotifyPlaylistId, youtubeEmbedUrl } from './links';

describe('music links', () => {
  it('parses Spotify playlist URLs and URIs', () => {
    expect(spotifyPlaylistId('https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn?si=abc')).toBe(
      '37i9dQZF1DWWQRwui0ExPn',
    );
    expect(spotifyPlaylistId('spotify:playlist:37i9dQZF1DWWQRwui0ExPn')).toBe('37i9dQZF1DWWQRwui0ExPn');
    expect(spotifyPlaylistId('https://evil.example/playlist/37i9dQZF1DWWQRwui0ExPn')).toBeNull();
    expect(spotifyPlaylistId('https://open.spotify.com/album/37i9dQZF1DWWQRwui0ExPn')).toBeNull();
    expect(spotifyPlaylistId('nope')).toBeNull();
  });
  it('turns YouTube links into nocookie embeds', () => {
    expect(youtubeEmbedUrl('https://www.youtube.com/watch?v=jfKfPfyJRdk')).toBe(
      'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
    );
    expect(youtubeEmbedUrl('https://youtu.be/jfKfPfyJRdk')).toBe('https://www.youtube-nocookie.com/embed/jfKfPfyJRdk');
    expect(youtubeEmbedUrl('https://www.youtube.com/playlist?list=PL0123456789abcdef')).toBe(
      'https://www.youtube-nocookie.com/embed/videoseries?list=PL0123456789abcdef',
    );
    expect(youtubeEmbedUrl('https://vimeo.com/123')).toBeNull();
    expect(youtubeEmbedUrl('javascript:alert(1)')).toBeNull();
  });
});
