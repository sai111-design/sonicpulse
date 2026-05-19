import {
  computeListeningTimeToday,
  detectRepeatTrack,
  detectPathbreakingArtist,
  detectUniqueCombination,
  computeStreakHighlight,
  computeWeeklyHighlight,
  computeAverageBPM,
} from './insights.js';

const out = document.getElementById('output');
const results = [];

const pass = (label, got, expected) => {
  const ok = JSON.stringify(got) === JSON.stringify(expected);
  results.push({ label, ok, got, expected });
};
const truthy = (label, val) => results.push({ label, ok: Boolean(val), got: val });
const falsy  = (label, val) => results.push({ label, ok: !val, got: val });

// ── Shared mock data ─────────────────────────────────────────────────────────

const now = Date.now();
const ago = ms => new Date(now - ms).toISOString();

const shortTerm = [
  { id: 'a1', name: 'Daft Punk',   imageUrl: 'img/dp.jpg',  genres: ['electronic', 'french house'], popularity: 90 },
  { id: 'a2', name: 'Tame Impala', imageUrl: 'img/ti.jpg',  genres: ['psychedelic rock', 'indie'],   popularity: 85 },
  { id: 'a3', name: 'Kendrick',    imageUrl: 'img/kl.jpg',  genres: ['hip hop', 'rap'],              popularity: 95 },
  { id: 'a4', name: 'NewArtist',   imageUrl: 'img/na.jpg',  genres: ['ambient'],                     popularity: 70 },
  { id: 'a5', name: 'Radiohead',   imageUrl: 'img/rh.jpg',  genres: ['alternative rock'],            popularity: 88 },
];

const mediumTerm = [
  { id: 'a1', name: 'Daft Punk' },
  { id: 'a2', name: 'Tame Impala' },
  { id: 'a3', name: 'Kendrick' },
  { id: 'a5', name: 'Radiohead' },
  // a4 (NewArtist) is intentionally absent → pathbreaking
];

const recentlyPlayed = [
  // One More Time: 4 plays in last 7 days → detectRepeatTrack fires
  { trackId: 't1', trackName: 'One More Time', artistName: 'Daft Punk', playedAt: ago(1 * 60 * 60 * 1000),  durationMs: 200_000 },
  { trackId: 't1', trackName: 'One More Time', artistName: 'Daft Punk', playedAt: ago(3 * 60 * 60 * 1000),  durationMs: 200_000 },
  { trackId: 't1', trackName: 'One More Time', artistName: 'Daft Punk', playedAt: ago(5 * 60 * 60 * 1000),  durationMs: 200_000 },
  { trackId: 't1', trackName: 'One More Time', artistName: 'Daft Punk', playedAt: ago(7 * 60 * 60 * 1000),  durationMs: 200_000 },
  // Daft Punk + Kendrick on the same day (different genres → unique combo)
  { trackId: 't2', trackName: 'HUMBLE.',        artistName: 'Kendrick',  playedAt: ago(2 * 60 * 60 * 1000),  durationMs: 180_000 },
  // Old track outside 24h window
  { trackId: 't3', trackName: 'Exit Music',     artistName: 'Radiohead', playedAt: ago(30 * 60 * 60 * 1000), durationMs: 240_000 },
];

const artistStreaks = {
  a1: { name: 'Daft Punk',   consecutiveWeeks: 3, lastSeen: ago(2 * 24 * 60 * 60 * 1000) },
  a2: { name: 'Tame Impala', consecutiveWeeks: 1, lastSeen: ago(1 * 24 * 60 * 60 * 1000) },
};

const audioFeatures = [
  { id: 't1', tempo: 128, energy: 0.9, valence: 0.8, danceability: 0.85 },
  { id: 't2', tempo: 144, energy: 0.95, valence: 0.7, danceability: 0.9 },
  { id: 't3', tempo: 76,  energy: 0.5, valence: 0.4, danceability: 0.4 },
  null, // should be filtered
];

// ── Test 1: computeListeningTimeToday ────────────────────────────────────────

const today = computeListeningTimeToday(recentlyPlayed);
// 5 tracks within 24h (t3 is 30h old, excluded). 4×200000 + 1×180000 = 980000ms
pass('computeListeningTimeToday — trackCount', today.trackCount, 5);
pass('computeListeningTimeToday — totalMs',    today.totalMs,    980_000);
pass('computeListeningTimeToday — totalMinutes', today.totalMinutes, 16);

// ── Test 2: detectRepeatTrack ────────────────────────────────────────────────

const repeat = detectRepeatTrack(recentlyPlayed);
truthy('detectRepeatTrack — finds 4-play track', repeat);
pass('detectRepeatTrack — playCount', repeat?.playCount, 4);
pass('detectRepeatTrack — trackName', repeat?.trackName, 'One More Time');

const noRepeat = detectRepeatTrack([
  { trackId: 'x', trackName: 'Song A', artistName: 'X', playedAt: ago(1000), durationMs: 100 },
  { trackId: 'y', trackName: 'Song B', artistName: 'Y', playedAt: ago(2000), durationMs: 100 },
]);
falsy('detectRepeatTrack — returns null when < 3 plays', noRepeat);

// ── Test 3: detectPathbreakingArtist ─────────────────────────────────────────

const newArtist = detectPathbreakingArtist(shortTerm, mediumTerm);
pass('detectPathbreakingArtist — finds NewArtist', newArtist?.id, 'a4');

// ── Test 4: detectUniqueCombination ─────────────────────────────────────────

const combo = detectUniqueCombination(shortTerm, recentlyPlayed);
truthy('detectUniqueCombination — finds cross-genre pair', combo);

// ── Test 5: computeStreakHighlight ───────────────────────────────────────────

const streak = computeStreakHighlight(shortTerm, artistStreaks);
pass('computeStreakHighlight — best streak artist', streak?.artist?.name, 'Daft Punk');
pass('computeStreakHighlight — weeks', streak?.weeks, 3);

const noStreak = computeStreakHighlight(shortTerm, {});
falsy('computeStreakHighlight — null when no streaks', noStreak);

// ── Test 6: computeWeeklyHighlight (all 5 priorities) ────────────────────────

// Priority 1: repeat fires when repeat track present
const h1 = computeWeeklyHighlight({ topArtistsShortTerm: shortTerm, topArtistsMediumTerm: mediumTerm, topTracks: [], recentlyPlayed, artistStreaks });
pass('computeWeeklyHighlight — priority 1 type', h1.type, 'repeat');
truthy('computeWeeklyHighlight — copy has no [undefined]', h1.copy && !h1.copy.includes('undefined'));

// Priority 2: no repeat → pathbreaking
const noRepeatPlayed = recentlyPlayed.filter(r => r.trackId !== 't1');
const h2 = computeWeeklyHighlight({ topArtistsShortTerm: shortTerm, topArtistsMediumTerm: mediumTerm, topTracks: [], recentlyPlayed: noRepeatPlayed, artistStreaks });
pass('computeWeeklyHighlight — priority 2 type', h2.type, 'new_obsession');
truthy('computeWeeklyHighlight — copy has artist name', h2.copy?.includes('NewArtist'));

// Priority 3: no repeat, no new artist → unique combo
// Two cross-genre artists (Daft Punk=electronic, Kendrick=hip hop) played same day,
// single play each so no repeat, all artists in medium term so no new obsession.
const allInMedium = shortTerm.map(a => ({ id: a.id, name: a.name }));
const comboPlayed = [
  { trackId: 'c1', trackName: 'Get Lucky', artistName: 'Daft Punk', playedAt: ago(1 * 60 * 60 * 1000), durationMs: 200_000 },
  { trackId: 'c2', trackName: 'HUMBLE.',   artistName: 'Kendrick',  playedAt: ago(2 * 60 * 60 * 1000), durationMs: 180_000 },
];
const h3 = computeWeeklyHighlight({ topArtistsShortTerm: shortTerm, topArtistsMediumTerm: allInMedium, topTracks: [], recentlyPlayed: comboPlayed, artistStreaks: {} });
pass('computeWeeklyHighlight — priority 3 type', h3.type, 'unique_combo');

// Priority 4: no repeat, no new artist, no combo → streak
const h4 = computeWeeklyHighlight({ topArtistsShortTerm: shortTerm, topArtistsMediumTerm: allInMedium, topTracks: [], recentlyPlayed: [], artistStreaks });
pass('computeWeeklyHighlight — priority 4 type', h4.type, 'streak');

// Priority 5: fallback
const h5 = computeWeeklyHighlight({ topArtistsShortTerm: shortTerm, topArtistsMediumTerm: allInMedium, topTracks: [], recentlyPlayed: [], artistStreaks: {} });
pass('computeWeeklyHighlight — priority 5 type', h5.type, 'top_artist');
pass('computeWeeklyHighlight — fallback copy', h5.copy, 'Daft Punk led your week.');

// ── Test 7: computeAverageBPM ────────────────────────────────────────────────

const bpm = computeAverageBPM(audioFeatures);
pass('computeAverageBPM — avgBpm', bpm?.avgBpm, Math.round((128 + 144 + 76) / 3));
pass('computeAverageBPM — minBpm', bpm?.minBpm, 76);
pass('computeAverageBPM — maxBpm', bpm?.maxBpm, 144);
pass('computeAverageBPM — empty returns null', computeAverageBPM([]), null);
pass('computeAverageBPM — all-null returns null', computeAverageBPM([null, null]), null);

// ── Render ───────────────────────────────────────────────────────────────────

const passed = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok).length;

const rows = results.map(r =>
  `<div class="row ${r.ok ? 'pass' : 'fail'}">${r.ok ? '✓' : '✗'} <strong>${r.label}</strong>` +
  (r.ok ? '' : `<br>&nbsp;&nbsp;got: ${JSON.stringify(r.got)}<br>&nbsp;&nbsp;exp: ${JSON.stringify(r.expected)}`) +
  '</div>'
).join('');

out.innerHTML =
  `<div style="margin-bottom:12px;font-size:15px">
     <span class="pass">${passed} passed</span> &nbsp;|&nbsp;
     <span class="${failed ? 'fail' : 'pass'}">${failed} failed</span>
   </div>` + rows +
  '<br><strong style="color:#1DB954">computeWeeklyHighlight() — priority 1 output:</strong>' +
  '<pre>' + JSON.stringify(h1, null, 2) + '</pre>';
