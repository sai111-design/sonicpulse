export const CONFIG = {
  CLIENT_ID: 'c93853925bbd4fd3b3a4f721bd88547f',
  get REDIRECT_URI() { return chrome.identity.getRedirectURL(); },
  SCOPES: ['user-top-read', 'user-read-recently-played', 'user-read-private'],
  API_BASE: 'https://api.spotify.com/v1',
  AUTH_BASE: 'https://accounts.spotify.com',
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000,
  MANUAL_REFRESH_COOLDOWN_MS: 60 * 60 * 1000,
};
