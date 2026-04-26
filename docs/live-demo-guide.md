# Want: Earth Live Demo Guide

## Best working path

Use this project from:

`C:\Users\howon\want-earth-app`

Avoid the OneDrive workspace for live runs because it caused Next.js startup and build hangs.

## Fastest local start

```powershell
cd C:\Users\howon\want-earth-app
npm install
npm run build
npm run start:3001
```

Check:

- `http://localhost:3001`
- `http://localhost:3001/api/health`

## Fastest public URL with Cloudflare

Start the app:

```powershell
cd C:\Users\howon\want-earth-app
npm run build
npm run start:public
```

In a second terminal:

```powershell
cd C:\Users\howon\want-earth-app
cloudflared tunnel --url http://localhost:3000
```

Cloudflare will print a `https://...trycloudflare.com` URL.

Use that URL as the `App URL` in World Developer.

## ngrok flow

First-time setup:

```powershell
ngrok config add-authtoken "<YOUR_AUTHTOKEN>"
```

Then:

```powershell
cd C:\Users\howon\want-earth-app
npm run build
npm run start:public
ngrok http 3000
```

Use the generated `https://...ngrok...` URL as the `App URL` in World Developer.

## World Developer settings

- App name: `Want: Earth`
- Display name: `Want: Earth`
- Category: `Earn`
- Mini App: enabled
- App URL: your public HTTPS tunnel URL

## Replit use case

Replit is useful here for:

- trying alternate UI copy or interaction flows quickly
- sharing a cloud-editable prototype
- spinning up a temporary live web demo

Replit is not the best long-term host for the current SQLite-based setup.
Use it as an experimentation layer, not the final production path.

## Replit quick start

1. Upload or import `C:\Users\howon\want-earth-app` into Replit.
2. Replit should detect the included `.replit` file.
3. Let it run the default command and confirm port `3000` is exposed.
4. For deployment, use the publish flow after confirming the preview works.

## Important limitation

The current app stores demo data in a local SQLite file.
That is fine for hackathon demo flows, but for longer-lived hosting you should move the data layer to an external database before relying on the host environment.
