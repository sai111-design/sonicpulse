# Spotify Developer Setup

Follow these steps to get your free Spotify Client ID for SonicPulse.

## Step 1: Open the Spotify Developer Dashboard

Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and log in with your Spotify account.

## Step 2: Create an App

1. Click **Create App**
2. Fill in the details:
   - **App name:** SonicPulse
   - **App description:** Personal listening insights
   - **Website:** (leave blank or enter your GitHub repo URL)

## Step 3: Set the Redirect URI

1. Under **Redirect URIs**, enter:
   ```
   chrome-extension://YOUR_EXTENSION_ID/callback.html
   ```
2. **How to find your extension ID:**
   - Load the extension unpacked in Chrome (see [installation.md](installation.md))
   - Go to `chrome://extensions`
   - Find SonicPulse and copy the **ID** shown below the extension name
   - It looks like: `abcdefghijklmnopqrstuvwxyz123456`
3. Replace `YOUR_EXTENSION_ID` in the redirect URI with your actual ID
4. Click **Add**

## Step 4: Select APIs

Under **Which API/SDKs are you planning to use?**, check **Web API**.

## Step 5: Save and Copy Client ID

1. Click **Save**
2. On the app dashboard, find your **Client ID**
3. Copy it

## Step 6: Paste into config.js

Open `config.js` in the SonicPulse project and replace the empty string:

```js
CLIENT_ID: 'paste_your_client_id_here',
```

Reload the extension in `chrome://extensions` and you're ready to go.
