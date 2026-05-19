export const CONFIG = {
  CLIENT_ID: '',
  get REDIRECT_URI() { return chrome.runtime.getURL('callback.html'); },
  SCOPES: ['user-top-read', 'user-read-recently-played', 'user-read-private'],
  API_BASE: 'https://api.spotify.com/v1',
  AUTH_BASE: 'https://accounts.spotify.com',
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000,
  MANUAL_REFRESH_COOLDOWN_MS: 60 * 60 * 1000,
};
