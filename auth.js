import { CONFIG } from './config.js';

// ── Helpers ──────────────────────────────────────────────────────────────────

function base64urlEncode(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function storageGet(keys) {
  return new Promise(resolve => chrome.storage.local.get(keys, resolve));
}

function storageSet(items) {
  return new Promise(resolve => chrome.storage.local.set(items, resolve));
}

function storageRemove(keys) {
  return new Promise(resolve => chrome.storage.local.remove(keys, resolve));
}

// ── 1. generateCodeVerifier ───────────────────────────────────────────────────

export function generateCodeVerifier() {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return base64urlEncode(bytes);
}

// ── 2. generateCodeChallenge ──────────────────────────────────────────────────

export async function generateCodeChallenge(verifier) {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return base64urlEncode(digest);
}

// ── 3. initiateLogin ─────────────────────────────────────────────────────────

export async function initiateLogin() {
  try {
    const verifier = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);

    const stateBytes = new Uint8Array(12);
    crypto.getRandomValues(stateBytes);
    const state = base64urlEncode(stateBytes).slice(0, 16);

    await storageSet({ 'auth.codeVerifier': verifier, 'auth.state': state });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: CONFIG.CLIENT_ID,
      scope: CONFIG.SCOPES.join(' '),
      redirect_uri: CONFIG.REDIRECT_URI,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      state,
    });

    const authorizeUrl = `${CONFIG.AUTH_BASE}/authorize?${params}`;

    const redirectUrl = await new Promise((resolve, reject) => {
      chrome.identity.launchWebAuthFlow(
        { url: authorizeUrl, interactive: true },
        url => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else resolve(url);
        }
      );
    });

    if (!redirectUrl) throw new Error('Auth flow was cancelled or returned no URL');

    // chromiumapp.org redirects may carry params in query string OR fragment
    const parsed = new URL(redirectUrl);
    const redirectParams = new URLSearchParams(parsed.search || parsed.hash.replace('#', '?'));
    const code = redirectParams.get('code');
    const returnedState = redirectParams.get('state');

    const { 'auth.state': savedState } = await storageGet(['auth.state']);
    if (returnedState !== savedState) throw new Error('State mismatch — possible CSRF attack');
    if (!code) throw new Error('No authorization code in redirect URL');

    await exchangeCodeForTokens(code);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ── 4. exchangeCodeForTokens ─────────────────────────────────────────────────

export async function exchangeCodeForTokens(code) {
  const { 'auth.codeVerifier': codeVerifier } = await storageGet(['auth.codeVerifier']);
  if (!codeVerifier) throw new Error('Code verifier missing from storage');

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: CONFIG.REDIRECT_URI,
    client_id: CONFIG.CLIENT_ID,
    code_verifier: codeVerifier,
  });

  const response = await fetch(`${CONFIG.AUTH_BASE}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`Token exchange failed: ${err.error_description || response.status}`);
  }

  const data = await response.json();

  await storageSet({
    'auth.accessToken': data.access_token,
    'auth.refreshToken': data.refresh_token,
    'auth.expiresAt': Date.now() + data.expires_in * 1000,
  });

  await storageRemove(['auth.codeVerifier', 'auth.state']);

  return data;
}

// ── 5. refreshAccessToken ────────────────────────────────────────────────────

export async function refreshAccessToken() {
  const { 'auth.refreshToken': refreshToken } = await storageGet(['auth.refreshToken']);
  if (!refreshToken) throw new Error('No refresh token — user must log in');

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: CONFIG.CLIENT_ID,
  });

  const response = await fetch(`${CONFIG.AUTH_BASE}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`Token refresh failed: ${err.error_description || response.status}`);
  }

  const data = await response.json();

  const updates = {
    'auth.accessToken': data.access_token,
    'auth.expiresAt': Date.now() + data.expires_in * 1000,
  };
  if (data.refresh_token) updates['auth.refreshToken'] = data.refresh_token;

  await storageSet(updates);
  return data.access_token;
}

// ── 6. getValidAccessToken ───────────────────────────────────────────────────

export async function getValidAccessToken() {
  const { 'auth.accessToken': accessToken, 'auth.expiresAt': expiresAt } =
    await storageGet(['auth.accessToken', 'auth.expiresAt']);

  if (accessToken && expiresAt - Date.now() > 60_000) return accessToken;
  return refreshAccessToken();
}

// ── 7. logout ────────────────────────────────────────────────────────────────

export async function logout() {
  return new Promise(resolve => chrome.storage.local.clear(resolve));
}

// ── 8. isLoggedIn ────────────────────────────────────────────────────────────

export async function isLoggedIn() {
  const { 'auth.accessToken': token } = await storageGet(['auth.accessToken']);
  return Boolean(token);
}
