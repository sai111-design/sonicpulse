import { isLoggedIn, getValidAccessToken, logout } from './auth.js';
import { getTopArtists, getTopTracks, getRecentlyPlayed } from './api.js';
import { computeWeeklyHighlight } from './insights.js';
import {
  isCacheStale,
  saveRefreshData,
  getArtistStreaks,
  canManualRefresh,
  setManualRefreshTime,
  getTimeUntilRefresh,
  getCachedData,
} from './storage.js';

const REFRESH_ALARM = 'sonicpulse_daily_refresh';

// ── onInstalled ──────────────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(REFRESH_ALARM, {
    delayInMinutes: 0,
    periodInMinutes: 1440,
  });
  console.log('[SonicPulse] Extension installed. Daily refresh alarm set.');
});

// ── onStartup ────────────────────────────────────────────────────────────────

chrome.runtime.onStartup.addListener(async () => {
  const stale = await isCacheStale();
  if (stale) {
    console.log('[SonicPulse] Browser started. Cache stale — refreshing.');
    await performFullRefresh();
  } else {
    console.log('[SonicPulse] Browser started. Cache is fresh — skipping refresh.');
  }
});

// ── onAlarm ──────────────────────────────────────────────────────────────────

chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name === REFRESH_ALARM) {
    await performFullRefresh();
  }
});

// ── performFullRefresh ───────────────────────────────────────────────────────

async function performFullRefresh() {
  console.log('[SonicPulse] Starting data refresh...');

  try {
    // Step 1 — auth check
    const loggedIn = await isLoggedIn();
    if (!loggedIn) {
      console.log('[SonicPulse] Not logged in — skipping refresh.');
      return;
    }

    // Step 2 — ensure token is fresh
    await getValidAccessToken();

    // Step 3 — parallel API fetch
    const [topArtistsShortTerm, topArtistsMediumTerm, topTracks, recentlyPlayed] =
      await Promise.all([
        getTopArtists('short_term', 5),
        getTopArtists('medium_term', 20),
        getTopTracks('short_term', 5),
        getRecentlyPlayed(50),
      ]);

    // Step 4 — compute highlight
    const artistStreaks = await getArtistStreaks();
    const weeklyHighlight = computeWeeklyHighlight({
      topArtistsShortTerm,
      topArtistsMediumTerm,
      topTracks,
      recentlyPlayed,
      artistStreaks,
    });

    // Step 5 — persist
    await saveRefreshData({
      topArtists: topArtistsShortTerm,
      topTracks,
      recentlyPlayed,
      weeklyHighlight,
    });

    // Step 6 — notify user
    chrome.notifications.create(REFRESH_ALARM, {
      type: 'basic',
      iconUrl: 'assets/icons/icon128.png',
      title: 'SonicPulse Updated',
      message: 'Your top artists and tracks are fresh.',
    });

    console.log('[SonicPulse] Refresh complete at ' + new Date().toISOString());

  } catch (err) {
    console.error('[SonicPulse] Refresh failed:', err.message);
  }
}

// ── onMessage ────────────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse).catch(err => {
    console.error('[SonicPulse] Message handler error:', err.message);
    sendResponse({ error: err.message });
  });
  return true; // keep channel open for async response
});

async function handleMessage(message) {
  switch (message.type) {

    case 'GET_STATUS': {
      const [loggedIn, stale, cached, canRefresh] = await Promise.all([
        isLoggedIn(),
        isCacheStale(),
        getCachedData(),
        canManualRefresh(),
      ]);
      const timeUntil = stale ? 0 : await getTimeUntilRefresh();
      return {
        isLoggedIn: loggedIn,
        isCacheStale: stale,
        lastRefresh: cached.lastRefresh,
        timeUntilRefresh: timeUntil,
        canManualRefresh: canRefresh,
      };
    }

    case 'MANUAL_REFRESH': {
      const allowed = await canManualRefresh();
      if (!allowed) return { error: 'Too soon. Wait 1 hour.' };
      await setManualRefreshTime();
      await performFullRefresh();
      return { success: true };
    }

    case 'LOGOUT': {
      await logout();
      return { success: true };
    }

    default:
      return { error: 'Unknown message type: ' + message.type };
  }
}
