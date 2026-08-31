# WhatsApp Bot V3 — Render + Vercel

Architecture:
- `bot/`: Node.js WhatsApp worker, intended for Render Background Worker.
- `dashboard/`: Next.js dashboard/API, intended for Vercel.
- Communication uses a small authenticated HTTP API.

## Quick start
1. Deploy `bot` to Render as a Background Worker.
2. Set `BOT_API_SECRET`.
3. Deploy `dashboard` to Vercel.
4. Set `BOT_API_URL` and `BOT_API_SECRET` in Vercel.
5. Open the dashboard and use the pairing page.
6. Store WhatsApp session data on a Render persistent disk or external storage.

The bot intentionally does not implement bulk spam, unsolicited mass messaging, credential theft, or automated abuse.
