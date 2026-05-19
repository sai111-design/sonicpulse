# Contributing to SonicPulse

Thanks for your interest in contributing! Here's how to get started.

## Fork and Clone

1. Fork this repository on GitHub
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/sonicpulse.git
   cd sonicpulse
   ```

## Development Setup

1. Get a Spotify Client ID (see [docs/spotify-setup.md](docs/spotify-setup.md))
2. Add your Client ID to `config.js`
3. Load the extension in Chrome via `chrome://extensions` > Load unpacked
4. Make your changes -- the popup reloads each time you open it
5. For background script changes, click the reload button on `chrome://extensions`

## Submitting a Pull Request

1. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your changes and commit with a descriptive message
3. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
4. Open a Pull Request against `main` with a clear description of what changed and why

## Code Style

- **Vanilla JavaScript** -- no frameworks, no build tools
- ES modules (`import`/`export`) for all `.js` files
- Comment all public/exported functions with a brief description
- Use `const` by default; `let` only when reassignment is needed
- Follow the existing naming conventions in the codebase

## Issue Labels

- **bug** -- something isn't working as expected
- **enhancement** -- a new feature or improvement
- **question** -- clarification or help needed

## Code of Conduct

Be respectful and constructive. We're all here to build something good.
