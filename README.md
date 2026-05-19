# SonicPulse

> Your Spotify listening insights -- top artists, top tracks, weekly highlights.
> Refreshes every 24 hours. Free. Open source. No backend.

![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-yellow)
![No Backend](https://img.shields.io/badge/backend-none-brightgreen)

## What It Does

SonicPulse is a Chrome extension that surfaces your Spotify listening data in a clean, Spotify-native dark UI. It shows your **top 5 artists** and **top 5 tracks** (short-term), computes your **daily listening time**, and generates a **weekly highlight card** -- detecting pathbreaking new artists in your rotation, repeat-played tracks, unique genre combinations, and artist streaks. Data refreshes automatically every 24 hours with a live countdown timer. Inspired by Spotify's Sound Capsule feature, brought to desktop browsers for free.

## Screenshots

<!-- Add screenshots here after first run -->
| Dashboard | Top Artists | Weekly Highlight |
|-----------|-------------|-----------------|
| screenshot1.png | screenshot2.png | screenshot3.png |

## Installation

1. **Clone this repo:**
   ```bash
   git clone https://github.com/sai111-design/sonicpulse.git
   ```
2. **Get a free Spotify Client ID** -- see [docs/spotify-setup.md](docs/spotify-setup.md)
3. **Open `config.js`** and paste your Client ID into the `CLIENT_ID` field
4. **Open Chrome** -> navigate to `chrome://extensions` -> enable **Developer Mode** (top-right toggle)
5. **Click "Load Unpacked"** -> select the `sonicpulse/` folder

## Features

- Top 5 Artists with streak tracking
- Top 5 Tracks with popularity scores
- Listening time today
- Weekly highlight: pathbreaking artists, repeat tracks, unique combos, streaks
- 24-hour auto-refresh with live countdown
- Manual refresh (rate-limited to once per hour)
- Spotify-native dark design
- 100% local -- no data ever leaves your browser

## Tech Stack

Chrome Extension Manifest V3 . Vanilla JavaScript . Spotify Web API . OAuth 2.0 PKCE . chrome.storage.local . chrome.alarms

## Privacy

This extension stores data only in your browser's local storage. No analytics, no tracking, no remote servers. Source is fully open for audit.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

SonicPulse is an independent project, not affiliated with Spotify AB. Spotify is a trademark of Spotify AB.

## License

[MIT](LICENSE)
