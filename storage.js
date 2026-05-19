import { CONFIG } from './config.js';

// ── Low-level helpers ────────────────────────────────────────────────────────

function _get(key) {
  return new Promise(resolve =>
    chrome.storage.local.get([key], result => resolve(result[key] ?? null))
  );
}

function _set(key, value) {
  return new Promise(resolve =>
    chrome.storage.local.set({ [key]: value }, resolve)
  );
}

function _remove(keys) {
  return new Promise(resolve =>
    chrome.storage.local.remove(keys, resolve)
  );
}

// ── Cache management ─────────────────────────────────────────────────────────

export async function saveRefreshData({ topArtists, topTracks, recentlyPlayed, weeklyHighlight }) {
  const now = Date.now();

  await new Promise(resolve =>
    chrome.storage.local.set({
      'cache.topArtists': topArtists,
      'cache.topTracksST': topTracks,
      'cache.recentlyPlayed': recentlyPlayed,
      'cache.weeklyHighlight': weeklyHighlight,
      'cache.lastRefresh': now,
    }, resolve)
  );

  await updateArtistStreaks(topArtists);
  await appendWeeklySnapshot(topArtists, topTracks);
}

export async function getCachedData() {
  const keys = [
    'cache.topArtists',
    'cache.topTracksST',
    'cache.recentlyPlayed',
    'cache.weeklyHighlight',
    'cache.lastRefresh',
  ];
  const data = await new Promise(resolve =>
    chrome.storage.local.get(keys, resolve)
  );
  return {
    topArtists: data['cache.topArtists'] ?? null,
    topTracks: data['cache.topTracksST'] ?? null,
    recentlyPlayed: data['cache.recentlyPlayed'] ?? null,
    weeklyHighlight: data['cache.weeklyHighlight'] ?? null,
    lastRefresh: data['cache.lastRefresh'] ?? null,
  };
}

export async function isCacheStale() {
  const lastRefresh = await _get('cache.lastRefresh');
  if (lastRefresh === null) return true;
  return (Date.now() - lastRefresh) >= CONFIG.CACHE_DURATION_MS;
}

export async function getTimeUntilRefresh() {
  const lastRefresh = await _get('cache.lastRefresh');
  if (lastRefresh === null) return 0;
  const remaining = CONFIG.CACHE_DURATION_MS - (Date.now() - lastRefresh);
  return Math.max(0, remaining);
}

export async function canManualRefresh() {
  const last = await _get('cache.lastManualRefresh');
  if (last === null) return true;
  return (Date.now() - last) >= CONFIG.MANUAL_REFRESH_COOLDOWN_MS;
}

export async function setManualRefreshTime() {
  await _set('cache.lastManualRefresh', Date.now());
}

// ── User data ────────────────────────────────────────────────────────────────

export async function saveUserProfile(profile) {
  await _set('user.profile', profile);
}

export async function getUserProfile() {
  return _get('user.profile');
}

// ── History ──────────────────────────────────────────────────────────────────

const EIGHT_DAYS_MS = 8 * 24 * 60 * 60 * 1000;

export async function getArtistStreaks() {
  return (await _get('history.artistStreaks')) ?? {};
}

export async function updateArtistStreaks(currentTopArtists) {
  if (!currentTopArtists?.length) return;

  const streaks = await getArtistStreaks();
  const now = Date.now();

  for (const artist of currentTopArtists) {
    const existing = streaks[artist.id];
    if (existing && (now - existing.lastSeen) < EIGHT_DAYS_MS) {
      existing.consecutiveWeeks += 1;
      existing.lastSeen = now;
    } else {
      streaks[artist.id] = {
        name: artist.name,
        consecutiveWeeks: 1,
        lastSeen: now,
      };
    }
  }

  await _set('history.artistStreaks', streaks);
}

async function appendWeeklySnapshot(topArtists, topTracks) {
  const snapshots = (await _get('history.weeklySnapshots')) ?? [];

  snapshots.push({
    weekStart: Date.now(),
    topArtistIds: (topArtists ?? []).map(a => a.id),
    topTrackIds: (topTracks ?? []).map(t => t.id),
  });

  if (snapshots.length > 8) snapshots.splice(0, snapshots.length - 8);

  await _set('history.weeklySnapshots', snapshots);
}

// ── Full wipe ────────────────────────────────────────────────────────────────

export async function clearAll() {
  return new Promise(resolve => chrome.storage.local.clear(resolve));
}
