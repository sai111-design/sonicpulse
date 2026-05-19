// Pure analytics — no API calls, no storage side effects.

const DAY_MS  = 24 * 60 * 60 * 1000;
const WEEK_MS =  7 * DAY_MS;

// ── 1. computeListeningTimeToday ─────────────────────────────────────────────

export function computeListeningTimeToday(recentlyPlayed = []) {
  const cutoff = Date.now() - DAY_MS;
  const recent = recentlyPlayed.filter(item => new Date(item.playedAt).getTime() >= cutoff);
  const totalMs = recent.reduce((sum, item) => sum + (item.durationMs ?? 0), 0);
  return {
    totalMs,
    totalMinutes: Math.round(totalMs / 60_000),
    trackCount: recent.length,
  };
}

// ── 2. detectPathbreakingArtist ──────────────────────────────────────────────

export function detectPathbreakingArtist(topArtistsShortTerm = [], topArtistsMediumTerm = []) {
  const mediumIds = new Set(topArtistsMediumTerm.slice(0, 20).map(a => a.id));
  return topArtistsShortTerm.find(a => !mediumIds.has(a.id)) ?? null;
}

// ── 3. detectRepeatTrack ─────────────────────────────────────────────────────

export function detectRepeatTrack(recentlyPlayed = []) {
  const cutoff = Date.now() - WEEK_MS;
  const recent = recentlyPlayed.filter(item => new Date(item.playedAt).getTime() >= cutoff);

  const counts = {};
  for (const item of recent) {
    const key = item.trackId;
    counts[key] = counts[key] ?? { trackName: item.trackName, artistName: item.artistName, count: 0 };
    counts[key].count += 1;
  }

  const top = Object.values(counts).sort((a, b) => b.count - a.count)[0];
  if (!top || top.count < 3) return null;

  return { trackName: top.trackName, artistName: top.artistName, playCount: top.count };
}

// ── 4. detectUniqueCombination ───────────────────────────────────────────────

function genreWords(artist) {
  return new Set((artist.genres ?? []).flatMap(g => g.toLowerCase().split(/\s+/)));
}

function sharesGenreWords(a, b) {
  const wordsA = genreWords(a);
  for (const word of genreWords(b)) {
    if (wordsA.has(word)) return true;
  }
  return false;
}

export function detectUniqueCombination(topArtistsShortTerm = [], recentlyPlayed = []) {
  const cutoff = Date.now() - WEEK_MS;

  // Build a map of date-string → Set of artistNames that played that day
  const dayArtists = {};
  for (const item of recentlyPlayed) {
    if (new Date(item.playedAt).getTime() < cutoff) continue;
    const day = item.playedAt.slice(0, 10); // "YYYY-MM-DD"
    dayArtists[day] = dayArtists[day] ?? new Set();
    dayArtists[day].add(item.artistName);
  }

  // Build lookup: artistName → artist object (from topArtists)
  const artistByName = Object.fromEntries(topArtistsShortTerm.map(a => [a.name, a]));

  // For each day, find pairs of known top-artists who share no genre words
  for (const names of Object.values(dayArtists)) {
    const knownThatDay = [...names].map(n => artistByName[n]).filter(Boolean);
    for (let i = 0; i < knownThatDay.length; i++) {
      for (let j = i + 1; j < knownThatDay.length; j++) {
        const a = knownThatDay[i];
        const b = knownThatDay[j];
        if (!sharesGenreWords(a, b)) {
          return {
            artist1: { name: a.name, imageUrl: a.imageUrl },
            artist2: { name: b.name, imageUrl: b.imageUrl },
          };
        }
      }
    }
  }

  return null;
}

// ── 5. computeStreakHighlight ────────────────────────────────────────────────

export function computeStreakHighlight(topArtistsShortTerm = [], artistStreaks = {}) {
  let best = null;
  for (const artist of topArtistsShortTerm) {
    const streak = artistStreaks[artist.id];
    if (!streak) continue;
    if (streak.consecutiveWeeks >= 2) {
      if (!best || streak.consecutiveWeeks > best.weeks) {
        best = { type: 'streak', artist: { name: artist.name, imageUrl: artist.imageUrl }, weeks: streak.consecutiveWeeks };
      }
    }
  }
  return best;
}

// ── 6. computeWeeklyHighlight ────────────────────────────────────────────────

export function computeWeeklyHighlight({ topArtistsShortTerm = [], topArtistsMediumTerm = [], topTracks = [], recentlyPlayed = [], artistStreaks = {} }) {
  // Priority 1 — repeat track
  const repeat = detectRepeatTrack(recentlyPlayed);
  if (repeat) {
    return {
      type: 'repeat',
      copy: `You hit ${repeat.playCount} plays of "${repeat.trackName}". Such a fan.`,
      track: { name: repeat.trackName, artistName: repeat.artistName },
      playCount: repeat.playCount,
    };
  }

  // Priority 2 — new obsession
  const newArtist = detectPathbreakingArtist(topArtistsShortTerm, topArtistsMediumTerm);
  if (newArtist) {
    return {
      type: 'new_obsession',
      copy: `${newArtist.name} just entered your world this week.`,
      artist: { name: newArtist.name, imageUrl: newArtist.imageUrl },
    };
  }

  // Priority 3 — unique combo
  const combo = detectUniqueCombination(topArtistsShortTerm, recentlyPlayed);
  if (combo) {
    return {
      type: 'unique_combo',
      copy: `A combo as unique as you — ${combo.artist1.name} and ${combo.artist2.name} in the same week.`,
      artist1: combo.artist1,
      artist2: combo.artist2,
    };
  }

  // Priority 4 — streak
  const streak = computeStreakHighlight(topArtistsShortTerm, artistStreaks);
  if (streak) {
    return {
      type: 'streak',
      copy: `${streak.artist.name} has been in your top 5 for ${streak.weeks} weeks straight.`,
      artist: streak.artist,
      weeks: streak.weeks,
    };
  }

  // Priority 5 — fallback
  const top = topArtistsShortTerm[0] ?? { name: 'Your top artist', imageUrl: null };
  return {
    type: 'top_artist',
    copy: `${top.name} led your week.`,
    artist: { name: top.name, imageUrl: top.imageUrl ?? null },
  };
}

// ── 7. computeAverageBPM ────────────────────────────────────────────────────

export function computeAverageBPM(audioFeatures = []) {
  const valid = audioFeatures.filter(f => f !== null && typeof f?.tempo === 'number');
  if (!valid.length) return null;

  const tempos = valid.map(f => f.tempo);
  const avg = tempos.reduce((s, t) => s + t, 0) / tempos.length;
  return {
    avgBpm: Math.round(avg),
    minBpm: Math.round(Math.min(...tempos)),
    maxBpm: Math.round(Math.max(...tempos)),
  };
}
