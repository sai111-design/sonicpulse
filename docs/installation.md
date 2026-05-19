# Installation Guide

Detailed instructions for installing SonicPulse as a Chrome extension.

## Prerequisites

- Google Chrome (version 88 or later)
- A Spotify account (free or premium)
- A Spotify Client ID (see [spotify-setup.md](spotify-setup.md))

## Step 1: Download the Source

Clone the repository or download as ZIP:

```bash
git clone https://github.com/sai111-design/sonicpulse.git
```

Or click **Code > Download ZIP** on the GitHub page and extract it.

## Step 2: Add Your Client ID

1. Open the `sonicpulse/` folder
2. Open `config.js` in any text editor
3. Paste your Spotify Client ID into the `CLIENT_ID` field:
   ```js
   CLIENT_ID: 'your_client_id_here',
   ```
4. Save the file

## Step 3: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer Mode** using the toggle in the top-right corner
3. Click **Load unpacked**
4. Select the `sonicpulse/` folder (the one containing `manifest.json`)
5. SonicPulse should appear in your extensions list

## Step 4: Set the Redirect URI

After loading, Chrome assigns an extension ID. You need this for Spotify auth:

1. Copy the extension ID from `chrome://extensions` (shown under the extension name)
2. Go to your [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
3. Open your SonicPulse app settings
4. Under **Redirect URIs**, add: `chrome-extension://YOUR_EXTENSION_ID/callback.html`
5. Save

## Step 5: First Login

1. Click the SonicPulse icon in your Chrome toolbar
2. Click **Connect with Spotify**
3. Authorize the app in the Spotify login window
4. Your dashboard will load with your listening data

## Troubleshooting

### Extension ID changed after reload

Every time you remove and re-load the extension, Chrome may assign a new ID. Update the redirect URI in your Spotify app settings accordingly.

### Redirect URI mismatch error

Make sure the redirect URI in your Spotify app settings **exactly** matches `chrome-extension://YOUR_ID/callback.html`. No trailing slashes, no typos.

### "Something went wrong" error screen

- Check that your Client ID is correct in `config.js`
- Verify the redirect URI matches your current extension ID
- Try clicking **Try Again**

### No data on dashboard

Data loads on first refresh. If you just connected, wait a moment for the background fetch to complete, then re-open the popup.
