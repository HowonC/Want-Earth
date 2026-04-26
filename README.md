# Want: Earth Mini App

Want: Earth is a World Mini App MVP for a verified contribution economy.

This prototype demonstrates:

- verified-human-gated participation
- curated quests
- proof submission
- human review
- offchain reward ledger
- community value dashboard

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Build once:

```bash
npm run build
```

3. Start the production server:

```bash
npm run start
```

4. Open `http://localhost:3000`

If port 3000 is busy, use:

```bash
npm run dev:3001
```

or:

```bash
npm run start:3001
```

Then open `http://localhost:3001`.

For a stable public-facing demo from this machine, use:

```bash
npm run build
npm run start:public
```

That binds the app to `0.0.0.0:3000`, which is convenient for tunnels and public preview links.

If you want live World testing without relying on localhost, use one of these:

1. Public tunnel from your machine

```bash
ngrok http 3000
```

or

```bash
cloudflared tunnel --url http://localhost:3000
```

Convenience scripts:

```bash
npm run tunnel:ngrok
npm run tunnel:cloudflared
```

2. A hosted deployment

- Vercel
- Railway
- Render

For World Developer, you will eventually want a public HTTPS URL even if local development works.

## Health check

You can verify that the app and seeded SQLite data are responding by visiting:

- `http://localhost:3000/api/health`
- `http://localhost:3001/api/health`

Expected response:

```json
{
  "ok": true
}
```

## Demo mode

The current MVP uses local demo profiles instead of full live World verification so the hackathon loop is inspectable without external setup.

Profiles included:

- verified contributor
- unverified observer
- organizer
- verifier

## Tech notes

- Built with Next.js 15
- Uses `@worldcoin/minikit-js`
- Uses SQLite via `better-sqlite3` for local persistence
- Rewards are offchain credits in MVP

## Current MVP boundary

Included:

- quest listing
- quest acceptance
- completion submission
- review flow
- reward ledger
- community metrics

Deferred:

- remittance
- group buying
- full token economy
- live onchain claim path
- full World verification production integration

## Troubleshooting

If localhost hangs or never loads:

1. Stop old Node processes in PowerShell:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

2. Rebuild:

```bash
npm run build
```

3. Start again:

```bash
npm run start
```

4. Check the health endpoint before opening the UI:

```text
http://localhost:3000/api/health
```

If that endpoint does not respond, the server is not up yet.

## World portal setup

For World Build 3 submission/dev portal setup:

- App name: `Want: Earth`
- Display name: `Want: Earth`
- Category: `Earn`
- Mini App: enabled
- App URL: your public tunnel URL pointing to this app

Example tunnel flow:

```bash
ngrok http 3000
```

Then paste the generated `https://...ngrok...` URL into the World app setup page.

For a fuller step-by-step guide, see `docs/live-demo-guide.md`.
