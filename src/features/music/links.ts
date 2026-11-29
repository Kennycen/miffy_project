/** Accepts a Spotify playlist URL or URI and returns the playlist id. */
export function spotifyPlaylistId(input: string): string | null {
  const s = input.trim();
  const uri = s.match(/^spotify:playlist:([A-Za-z0-9]{10,40})$/);
  if (uri) return uri[1];
  try {
    const url = new URL(s);
    if (!/(^|\.)spotify\.com$/.test(url.hostname)) return null;
    const m = url.pathname.match(/\/playlist\/([A-Za-z0-9]{10,40})/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

/** YouTube video or playlist URL → privacy-friendly embed URL. */
export function youtubeEmbedUrl(input: string): string | null {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.replace(/^www\.|^m\./, '');
    const list = url.searchParams.get('list');
    let video: string | null = null;
    if (host === 'youtu.be') video = url.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'music.youtube.com') {
      video = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{6,})/)?.[1] ?? null;
    } else return null;
    if (video && /^[\w-]{6,20}$/.test(video)) {
      return `https://www.youtube-nocookie.com/embed/${video}${list ? `?list=${encodeURIComponent(list)}` : ''}`;
    }
    if (list && /^[\w-]{10,64}$/.test(list)) return `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`;
    return null;
  } catch {
    return null;
  }
}
