import { getCachedData, getUserProfile, getArtistStreaks, getTimeUntilRefresh } from './storage.js';
import { computeListeningTimeToday } from './insights.js';
import { initiateLogin } from './auth.js';

const CARDS = ['artists', 'tracks', 'highlight', 'stats'];
const FULL_DAY_MS = 86400000;
let activeCard = 0;
let countdownInterval = null;

// ── Messaging ───────────────────────────────────────────

function sendMessage(msg) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(msg, response => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(response);
    });
  });
}

// ── Helpers ──────────────────────────────────────────────

function getInitials(name) {
  if (!name) return '?';
  return name.split(/\s+/).filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function showToast(text) {
  const existing = document.querySelector('.sp-toast');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'sp-toast';
  el.textContent = text;
  Object.assign(el.style, {
    position: 'fixed', bottom: '80px', left: '50%', transform: 'translateX(-50%)',
    background: '#333', color: '#fff', padding: '8px 16px', borderRadius: '6px',
    fontSize: '13px', fontWeight: '500', zIndex: '999', opacity: '0',
    transition: 'opacity 200ms ease',
  });
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.opacity = '1'; });
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 200);
  }, 3000);
}

// ── Image Fallbacks (replaces inline onload/onerror blocked by MV3 CSP) ──

function setupImageFallbacks() {
  document.querySelectorAll('.artist-photo, .track-art, .avatar img').forEach(img => {
    img.addEventListener('load', function () {
      this.style.opacity = '1';
      if (this.previousElementSibling) this.previousElementSibling.style.display = 'none';
    });
    img.addEventListener('error', function () {
      this.style.opacity = '0';
      if (this.previousElementSibling) this.previousElementSibling.style.display = 'flex';
    });
  });
}

// ── Screen Manager ──────────────────────────────────────

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
}

// ── Carousel Navigation ─────────────────────────────────

function navigateToCard(index) {
  if (index < 0 || index >= CARDS.length) return;
  activeCard = index;

  const track = document.getElementById('carousel-track');
  if (track) track.style.transform = `translateX(-${index * 380}px)`;

  CARDS.forEach((_, i) => {
    const dot = document.getElementById(`dot-${i}`);
    if (dot) dot.classList.toggle('active', i === index);
  });

  CARDS.forEach((name, i) => {
    const tab = document.getElementById(`tab-${name}`);
    if (!tab) return;
    const on = i === index;
    const icon = tab.querySelector('.tab-icon');
    const label = tab.querySelector('.tab-label');
    const indicator = tab.querySelector('.tab-indicator');
    if (icon) icon.style.color = on ? '#1DB954' : '#6A6A6A';
    if (label) label.style.color = on ? '#1DB954' : '#6A6A6A';
    if (indicator) indicator.style.opacity = on ? '1' : '0';
  });
}

// ── Rendering: Header ───────────────────────────────────

function renderHeader(profile) {
  const el = document.getElementById('user-name');
  if (el) el.textContent = profile?.displayName || 'Music Fan';
}

// ── Rendering: Countdown ────────────────────────────────

function renderCountdown(timeUntilRefresh) {
  const hours = Math.floor(timeUntilRefresh / 3600000);
  const minutes = Math.floor((timeUntilRefresh % 3600000) / 60000);

  const valueEl = document.getElementById('countdown-value');
  if (valueEl) valueEl.textContent = `${hours}h ${minutes}m`;

  const barEl = document.getElementById('countdown-bar');
  if (barEl) {
    const pct = ((FULL_DAY_MS - timeUntilRefresh) / FULL_DAY_MS) * 100;
    barEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }
}

function startCountdownInterval() {
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(async () => {
    const remaining = await getTimeUntilRefresh();
    renderCountdown(remaining);
  }, 60000);
}

// ── Rendering: Top Artists ──────────────────────────────

function renderTopArtists(topArtists, artistStreaks) {
  if (!topArtists?.length) return;

  topArtists.slice(0, 5).forEach((artist, i) => {
    const row = document.querySelector(`[data-row="artist-${i + 1}"]`);
    if (!row) return;

    const nameEl = row.querySelector('.artist-name');
    if (nameEl) nameEl.textContent = artist.name;

    const initialsEl = document.getElementById(`artist-${i + 1}-initials`);
    if (initialsEl) initialsEl.textContent = getInitials(artist.name);

    const imgEl = document.getElementById(`artist-${i + 1}-img`);
    if (imgEl) {
      imgEl.dataset.artistId = artist.id;
      if (artist.imageUrl) imgEl.src = artist.imageUrl;
    }

    const streakEl = row.querySelector('.artist-streak');
    if (streakEl) {
      const streak = artistStreaks?.[artist.id];
      if (streak && streak.consecutiveWeeks >= 2) {
        streakEl.textContent = `${streak.consecutiveWeeks} months in top 5`;
        streakEl.style.display = '';
      } else {
        streakEl.style.display = 'none';
      }
    }
  });
}

// ── Rendering: Top Tracks ───────────────────────────────

function renderTopTracks(topTracks) {
  if (!topTracks?.length) return;

  topTracks.slice(0, 5).forEach((track, i) => {
    const row = document.querySelector(`[data-row="track-${i + 1}"]`);
    if (!row) return;

    const nameEl = row.querySelector('.track-name');
    if (nameEl) nameEl.textContent = track.name;

    const artistEl = row.querySelector('.track-artist');
    if (artistEl) artistEl.textContent = track.artistName;

    const imgEl = row.querySelector('.track-art');
    if (imgEl) {
      imgEl.dataset.trackId = track.id;
      if (track.albumArt) imgEl.src = track.albumArt;
    }

    const playsEl = row.querySelector('.track-plays');
    if (playsEl) playsEl.textContent = `Pop. ${track.popularity}`;
  });
}

// ── Rendering: Weekly Highlight ─────────────────────────

function getWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const start = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const end = sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${start} – ${end}`;
}

function setAvatar(imgEl, initialsEl, name, imageUrl) {
  if (initialsEl) initialsEl.textContent = getInitials(name);
  if (imgEl && imageUrl) imgEl.src = imageUrl;
}

function renderWeeklyHighlight(highlight) {
  if (!highlight) return;

  const headlineEl = document.getElementById('highlight-headline');
  const copyEl = document.getElementById('highlight-copy');
  const dateEl = document.getElementById('highlight-date');
  const av1Img = document.getElementById('highlight-avatar-1-img');
  const av1Init = document.getElementById('highlight-avatar-1-initials');
  const av2Img = document.getElementById('highlight-avatar-2-img');
  const av2Init = document.getElementById('highlight-avatar-2-initials');
  const av2Box = document.querySelector('.avatar-2');

  if (copyEl) copyEl.textContent = highlight.copy;
  if (dateEl) dateEl.textContent = getWeekRange();
  if (av2Box) av2Box.style.display = 'none';

  switch (highlight.type) {
    case 'repeat':
      if (headlineEl) headlineEl.textContent = 'On Repeat';
      setAvatar(av1Img, av1Init, highlight.track?.artistName, null);
      break;
    case 'new_obsession':
      if (headlineEl) headlineEl.textContent = 'New Obsession';
      setAvatar(av1Img, av1Init, highlight.artist?.name, highlight.artist?.imageUrl);
      break;
    case 'unique_combo':
      if (headlineEl) headlineEl.textContent = 'Unique Combo';
      setAvatar(av1Img, av1Init, highlight.artist1?.name, highlight.artist1?.imageUrl);
      setAvatar(av2Img, av2Init, highlight.artist2?.name, highlight.artist2?.imageUrl);
      if (av2Box) av2Box.style.display = '';
      break;
    case 'streak':
      if (headlineEl) headlineEl.textContent = `${highlight.weeks}-Week Streak`;
      setAvatar(av1Img, av1Init, highlight.artist?.name, highlight.artist?.imageUrl);
      break;
    case 'top_artist':
      if (headlineEl) headlineEl.textContent = "This Week's Leader";
      setAvatar(av1Img, av1Init, highlight.artist?.name, highlight.artist?.imageUrl);
      break;
  }
}

// ── Rendering: Stats Card ───────────────────────────────

function renderStats(data) {
  const { recentlyPlayed, topArtists } = data;
  const listening = computeListeningTimeToday(recentlyPlayed || []);

  const totalEl = document.getElementById('stat-total-time');
  if (totalEl) totalEl.textContent = listening.totalMinutes.toLocaleString();

  const genreEl = document.getElementById('stat-top-genre');
  if (genreEl) {
    const genre = topArtists?.[0]?.genres?.[0];
    genreEl.textContent = genre ? genre.charAt(0).toUpperCase() + genre.slice(1) : '—';
  }

  const bpmEl = document.getElementById('stat-avg-bpm');
  if (bpmEl) bpmEl.textContent = '—';

  const uniqueArtists = new Set((recentlyPlayed || []).map(r => r.artistName));
  const uniqueTracks = new Set((recentlyPlayed || []).map(r => r.trackId));

  const uaEl = document.getElementById('stat-unique-artists');
  if (uaEl) uaEl.textContent = uniqueArtists.size;

  const utEl = document.getElementById('stat-unique-tracks');
  if (utEl) utEl.textContent = uniqueTracks.size;

  if (topArtists?.[0] && recentlyPlayed?.length) {
    const topName = topArtists[0].name;
    const topCount = recentlyPlayed.filter(r => r.artistName === topName).length;
    const pct = Math.round((topCount / recentlyPlayed.length) * 100);

    const pctEl = document.getElementById('stat-distribution-pct');
    if (pctEl) pctEl.textContent = `${pct}% ${topName}`;

    const barEl = document.getElementById('stat-distribution-bar');
    if (barEl) barEl.style.width = `${pct}%`;
  }

  const periodEl = document.getElementById('stats-period');
  if (periodEl) periodEl.textContent = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// ── Main Load Flow ──────────────────────────────────────

async function loadDashboard() {
  try {
    showScreen('screen-loading');

    const status = await sendMessage({ type: 'GET_STATUS' });
    if (!status?.isLoggedIn) {
      showScreen('screen-login');
      return;
    }

    if (status.isCacheStale) {
      const result = await sendMessage({ type: 'MANUAL_REFRESH' });
      if (result?.error) console.warn('[SonicPulse]', result.error);
    }

    const data = await getCachedData();
    const profile = await getUserProfile();
    const artistStreaks = await getArtistStreaks();
    const timeUntilRefresh = await getTimeUntilRefresh();

    if (!data.topArtists && !data.topTracks) {
      showScreen('screen-error');
      const errEl = document.getElementById('error-message');
      if (errEl) errEl.textContent = 'No data available yet. Try refreshing.';
      return;
    }

    renderHeader(profile);
    renderCountdown(timeUntilRefresh);
    renderTopArtists(data.topArtists, artistStreaks);
    renderTopTracks(data.topTracks);
    renderWeeklyHighlight(data.weeklyHighlight);
    renderStats(data);

    const monthYear = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const ap = document.getElementById('artists-period');
    if (ap) ap.textContent = monthYear;
    const tp = document.getElementById('tracks-period');
    if (tp) tp.textContent = monthYear;

    showScreen('screen-dashboard');
    navigateToCard(0);
    startCountdownInterval();

  } catch (err) {
    console.error('[SonicPulse]', err);
    showScreen('screen-error');
    const errEl = document.getElementById('error-message');
    if (errEl) errEl.textContent = err.message || 'Something went wrong.';
  }
}

// ── DOMContentLoaded ────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  setupImageFallbacks();

  CARDS.forEach((name, i) => {
    const tab = document.getElementById(`tab-${name}`);
    if (tab) tab.addEventListener('click', () => navigateToCard(i));
  });

  const track = document.getElementById('carousel-track');
  if (track && !document.body.classList.contains('hint-played')) {
    track.addEventListener('animationend', () => {
      document.body.classList.add('hint-played');
      track.style.animation = 'none';
    }, { once: true });
  }

  document.getElementById('btn-connect')?.addEventListener('click', async () => {
    showScreen('screen-loading');
    const result = await initiateLogin();
    if (result?.success) {
      await loadDashboard();
    } else {
      showScreen('screen-error');
      const errEl = document.getElementById('error-message');
      if (errEl) errEl.textContent = result?.error || 'Login failed.';
    }
  });

  document.getElementById('btn-refresh')?.addEventListener('click', async () => {
    const result = await sendMessage({ type: 'MANUAL_REFRESH' });
    if (result?.error) {
      showToast('Come back in 1 hour');
    } else {
      await loadDashboard();
    }
  });

  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    await sendMessage({ type: 'LOGOUT' });
    if (countdownInterval) clearInterval(countdownInterval);
    showScreen('screen-login');
  });

  document.getElementById('btn-retry')?.addEventListener('click', () => loadDashboard());

  loadDashboard();
});

window.addEventListener('unload', () => {
  if (countdownInterval) clearInterval(countdownInterval);
});

// ── Swipe Gesture ───────────────────────────────────────

(function initSwipe() {
  const viewport = document.getElementById('carousel-viewport');
  if (!viewport) return;
  let startX = 0, startY = 0, isDragging = false;

  viewport.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    isDragging = true;
  }, { passive: true });

  viewport.addEventListener('touchend', e => {
    if (!isDragging) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      navigateToCard(activeCard + (dx < 0 ? 1 : -1));
    }
    isDragging = false;
  }, { passive: true });
})();

// ── Keyboard Navigation ─────────────────────────────────

document.addEventListener('keydown', e => {
  const dashboard = document.getElementById('screen-dashboard');
  if (!dashboard?.classList.contains('active')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); navigateToCard(activeCard + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); navigateToCard(activeCard - 1); }
});

// ── Mouse Wheel Navigation ──────────────────────────────

(function initWheel() {
  const viewport = document.getElementById('carousel-viewport');
  if (!viewport) return;
  let cooldown = false;
  viewport.addEventListener('wheel', e => {
    if (cooldown) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
      e.preventDefault();
      cooldown = true;
      navigateToCard(activeCard + (e.deltaX > 0 ? 1 : -1));
      setTimeout(() => { cooldown = false; }, 400);
    }
  }, { passive: false });
})();
