import { CONFIG } from './config.js';
import { getValidAccessToken, refreshAccessToken } from './auth.js';

// ── Core fetch wrapper ───────────────────────────────────────────────────────

async function spotifyFetch(endpoint, options = {}) {
  if (!CONFIG.CLIENT_ID) throw new Error('CLIENT_ID not configured. See setup guide.');

  let token = await getValidAccessToken();

  let response = await fetch(`${CONFIG.API_BASE}${endpoint}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...options.headers },
  });

  if (response.status === 401) {
    token = await refreshAccessToken();
    response = await fetch(`${CONFIG.API_BASE}${endpoint}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, ...options.headers },
    });
  }

  if (response.status === 429) {
    console.warn('[SonicPulse API] Rate limited by Spotify');
  }

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// ── 1. getUserProfile ────────────────────────────────────────────────────────

export async function getUserProfile() {
  try {
    const data = await spotifyFetch('/me');
    return {
      id: data.id,
      displayName: data.display_name,
      country: data.country,
      imageUrl: data.images?.[0]?.url ?? null,
      product: data.product,
    };
  } catch (error) {
    console.error('[SonicPulse API]', error);
    throw error;
  }
}

// ── 2. getTopArtists ─────────────────────────────────────────────────────────

export async function getTopArtists(timeRange = 'short_term', limit = 5) {
  try {
    const data = await spotifyFetch(`/me/top/artists?time_range=${timeRange}&limit=${limit}`);
    return data.items.map(artist => ({
      id: artist.id,
      name: artist.name,
      imageUrl: artist.images?.[0]?.url ?? null,
      genres: artist.genres,
      popularity: artist.popularity,
      spotifyUrl: artist.external_urls.spotify,
    }));
  } catch (error) {
    console.error('[SonicPulse API]', error);
    throw error;
  }
}

// ── 3. getTopTracks ──────────────────────────────────────────────────────────

export async function getTopTracks(timeRange = 'short_term', limit = 5) {
  try {
    const data = await spotifyFetch(`/me/top/tracks?time_range=${timeRange}&limit=${limit}`);
    return data.items.map(track => ({
      id: track.id,
      name: track.name,
      artistName: track.artists.map(a => a.name).join(', '),
      albumName: track.album.name,
      albumArt: track.album.images?.[0]?.url ?? null,
      popularity: track.popularity,
      spotifyUrl: track.external_urls.spotify,
      durationMs: track.duration_ms,
    }));
  } catch (error) {
    console.error('[SonicPulse API]', error);
    throw error;
  }
}

// ── 4. getRecentlyPlayed ─────────────────────────────────────────────────────

export async function getRecentlyPlayed(limit = 50) {
  try {
    const data = await spotifyFetch(`/me/player/recently-played?limit=${limit}`);
    return data.items.map(item => ({
      trackId: item.track.id,
      trackName: item.track.name,
      artistName: item.track.artists.map(a => a.name).join(', '),
      playedAt: item.played_at,
      durationMs: item.track.duration_ms,
    }));
  } catch (error) {
    console.error('[SonicPulse API]', error);
    throw error;
  }
}

// ── 5. getAudioFeatures ─────────────────────────────────────────────────────

export async function getAudioFeatures(trackIds) {
  try {
    const data = await spotifyFetch(`/audio-features?ids=${trackIds.join(',')}`);
    return data.audio_features
      .filter(f => f !== null)
      .map(f => ({
        id: f.id,
        tempo: f.tempo,
        energy: f.energy,
        valence: f.valence,
        danceability: f.danceability,
      }));
  } catch (error) {
    console.error('[SonicPulse API]', error);
    throw error;
  }
}
