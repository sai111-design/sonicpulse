import { isCacheStale, saveRefreshData, getTimeUntilRefresh, canManualRefresh, setManualRefreshTime } from './storage.js';

const out = document.getElementById('output');

if (typeof chrome === 'undefined' || !chrome.storage) {
  out.innerHTML = '<span class="fail">chrome.storage unavailable — open via chrome-extension:// URL</span>';
  throw new Error('no chrome.storage');
}

const results = [];
const log = (label, value, pass) => results.push({ label, value, pass });

try {
  await new Promise(r => chrome.storage.local.clear(r));

  // ── BEFORE ──────────────────────────────────────────────────────────────
  const staleBefore = await isCacheStale();
  log('isCacheStale() BEFORE saveRefreshData()', staleBefore, staleBefore === true);

  const timeBefore = await getTimeUntilRefresh();
  log('getTimeUntilRefresh() BEFORE save', timeBefore + ' ms', timeBefore === 0);

  const canBefore = await canManualRefresh();
  log('canManualRefresh() BEFORE throttle', canBefore, canBefore === true);

  // ── saveRefreshData ──────────────────────────────────────────────────────
  await saveRefreshData({
    topArtists: [
      { id: 'artist_1', name: 'Daft Punk' },
      { id: 'artist_2', name: 'Tame Impala' },
    ],
    topTracks: [
      { id: 'track_1', name: 'One More Time' },
      { id: 'track_2', name: 'The Less I Know' },
    ],
    recentlyPlayed: [
      { trackId: 'track_1', trackName: 'One More Time', playedAt: new Date().toISOString() }
    ],
    weeklyHighlight: { text: 'Daft Punk was your top artist this week!' },
  });

  // ── AFTER ───────────────────────────────────────────────────────────────
  const staleAfter = await isCacheStale();
  log('isCacheStale() AFTER saveRefreshData()', staleAfter, staleAfter === false);

  const timeAfter = await getTimeUntilRefresh();
  log('getTimeUntilRefresh() AFTER save', (timeAfter / 3600000).toFixed(2) + 'h', timeAfter > 23 * 3600000);

  await setManualRefreshTime();
  const canAfter = await canManualRefresh();
  log('canManualRefresh() AFTER setManualRefreshTime()', canAfter, canAfter === false);

  // ── Storage dump ────────────────────────────────────────────────────────
  const allData = await new Promise(r => chrome.storage.local.get(null, r));
  const keys = Object.keys(allData).sort();

  const rows = results.map(r =>
    `<div class="row ${r.pass ? 'pass' : 'fail'}">${r.pass ? '✓' : '✗'} <strong>${r.label}</strong>: ${JSON.stringify(r.value)}</div>`
  ).join('');

  out.innerHTML = rows +
    '<br><strong style="color:#1DB954">Storage dump (' + keys.length + ' keys):</strong>' +
    '<pre>' + JSON.stringify(Object.fromEntries(keys.map(k => [k, allData[k]])), null, 2) + '</pre>';

} catch (e) {
  out.innerHTML = '<span class="fail">RUNTIME ERROR: ' + e.message + '<br><pre>' + e.stack + '</pre></span>';
}
