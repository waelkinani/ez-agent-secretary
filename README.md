# EZ Agent Secretary

An open-source Secretary agent you can install on your own computer and, later, on Vercel. It helps a small business with inbox summaries, email drafts, review drafts, follow-up tasks, a simple calendar, and a daily briefing.

Made by [EZTeck](https://ezteck.com). Licensed under MIT.

This first version is built so a newcomer can run it locally, try the demo data, then add a free Gemini key and (optionally) Redis or Google accounts.

## What you get

- A phone-first app (installable as a PWA) with a Team map, a Secretary agent, Chat, Approvals, and CEO reports.
- Safe tools run on their own (Auto): summarize inbox, draft an email, draft a review reply, create a follow-up task, write a daily summary.
- Send, post, and calendar writes wait for your OK. They never run until you approve them in the app.
- Demo inbox, reviews, and calendar so the app works with zero connected accounts.
- English by default. You can add any language. Arabic includes a right-to-left layout and example translations.
- Storage in a local file by default, or Upstash Redis if you set those env vars.

## How it fits together

```
You (browser or phone)
        |
        v
EZ Agent Secretary (Next.js app)
        |
        +-- Secretary agent (Gemini 3.5 Flash-Lite, or demo replies if no key)
        |         |
        |         +-- Auto tools (summaries, drafts, tasks)
        |         +-- Needs OK tools (send, post, add calendar event)
        |
        +-- Demo inbox / calendar / reviews
        |     (optional later: Gmail, Google Calendar, reviews via OAuth)
        |
        +-- Storage: local .data/store.json  or  Upstash Redis
```

## Quick start

You need Node.js 22 or later.

```bash
npm run setup
npm install
npm run dev
```

Then open http://localhost:3000

The first run works in demo mode with no API key. To talk to a live Secretary, add a free Gemini key. Step-by-step guides:

- [Install on Windows or a Mac](docs/install.md)
- [Get a free Gemini key](docs/get-gemini-key.md)
- [Deploy on Vercel](docs/deploy-vercel.md)
- [Troubleshooting](docs/troubleshooting.md)

## Scripts

- `npm run setup` - checks your Node.js version and copies `.env.example` to `.env.local` if needed
- `npm run dev` - starts the local app
- `npm test` - runs the unit tests (tools, approval gating, language)
- `npm run build` - production build

## Your keys stay on your machine

Put keys only in `.env.local` or in your Vercel project settings. Do not paste them into a chat, an issue, or the source code.

## What this first version does not do yet

- Rooms (several agents discussing one topic) are listed as coming next.
- Live Gmail, Calendar, and review posting are prepared as interfaces and documented, but the first run uses demo data only.
- There is no public app store listing. You install from this folder (or a copy of the repo once it is published).
