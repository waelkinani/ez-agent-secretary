# EZ Agent Secretary

An open-source Secretary agent you can use in the browser or install on your own computer. It helps a small business with inbox summaries, email drafts, review drafts, follow-up tasks, a calendar, and a daily briefing.

Made by [EZTeck](https://ezteck.com). Licensed under MIT.

## Choose how you want to use it

### 1. Use it online (recommended if you do not want to use a terminal)

This runs on the free Vercel Hobby plan. You will create a free Vercel account and a free Upstash Redis database during the click-through.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary&project-name=ez-agent-secretary&repository-name=ez-agent-secretary&env=OWNER_PASSCODE%2CENCRYPTION_KEY%2CGOOGLE_GENERATIVE_AI_API_KEY&envDescription=OWNER_PASSCODE%20keeps%20your%20copy%20private.%20ENCRYPTION_KEY%20%2864%20hex%20characters%29%20protects%20stored%20tokens%20and%20keys.%20GOOGLE_GENERATIVE_AI_API_KEY%20is%20a%20free%20Gemini%20key%20for%20live%20replies.%20Redis%20is%20added%20by%20the%20Upstash%20for%20Redis%20integration.&envLink=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%2C%22protocol%22%3A%22storage%22%7D%5D)

Then follow the click-by-click guide: [docs/deploy-vercel.md](docs/deploy-vercel.md). After it is live, open your URL, enter your passcode, finish the short setup, and connect Google in Settings.

### 2. Run on my computer

1. Download the project zip from [the GitHub repo](https://github.com/waelkinani/ez-agent-secretary) (Code, then Download ZIP) and unzip it.
2. Windows: double-click `Install EZ Agent.cmd`. A Mac: double-click `Install EZ Agent.command`. Approve Node.js if the installer asks to add it.
3. Your browser should open http://localhost:3000. Next time, use `Start EZ Agent.cmd` or `Start EZ Agent.command`.

Step-by-step help, including a manual path if you prefer the terminal: [docs/install.md](docs/install.md).

## What you get

- A phone-first app (installable as a PWA) with a Team map, a Secretary agent, Chat, Approvals, and CEO reports.
- A first run that starts empty. You can turn on "Try demo data" in Settings if you want example messages.
- Safe tools run on their own (Auto): summarize inbox, draft an email, draft a review reply, create a follow-up task, write a daily summary.
- Send, post, and calendar writes wait for your OK. They never run until you approve them in the app.
- Settings > Connections to link Gmail, Calendar, and Drive, and Settings > Connections > Brain to choose the thinking engine (Gemini by default, or Claude, ChatGPT, local Ollama, or AI Gateway). Outlook, Slack, and Google Business Profile reviews are listed as coming soon.
- Settings > Keys so you can paste provider keys and Google client details without editing a file. Saved keys are stored encrypted and only shown masked.
- English by default. You can add any language. Arabic includes a right-to-left layout.
- Storage in a local file by default, or Upstash Redis (required on Vercel).

## How it fits together

```
You (browser or phone)
        |
        v
EZ Agent Secretary (Next.js app, local or on Vercel)
        |
        +-- Secretary agent (your chosen brain, Gemini 3.5 Flash-Lite by default, or demo replies if no key)
        |         |
        |         +-- Auto tools (summaries, drafts, tasks)
        |         +-- Needs OK tools (send, post, add calendar event)
        |
        +-- Your Google account (optional): Gmail, Calendar, Drive
        |     or empty start / optional demo data
        |
        +-- Storage: local .data/store.json  or  Upstash Redis
```

## Other guides

- [Install on Windows or a Mac](docs/install.md)
- [Choose a brain (Gemini, Claude, ChatGPT, Ollama, AI Gateway)](docs/choose-a-brain.md)
- [Get a free Gemini key](docs/get-gemini-key.md)
- [Connect a Google account](docs/connect-google.md)
- [Deploy on Vercel](docs/deploy-vercel.md)
- [Troubleshooting](docs/troubleshooting.md)

## Scripts

- `npm run setup` - checks your Node.js version, copies `.env.example` to `.env.local` if needed, and generates `ENCRYPTION_KEY`
- `npm run dev` - starts the local app
- `npm test` - runs the unit tests (tools, approval gating, language, empty start, OAuth, brain selection and fallback)
- `npm run build` - production build

## Your keys stay on your machine

Put keys in Settings > Keys, in `.env.local`, or in your Vercel project settings. Do not paste them into a chat, an issue, or the source code.

## What this version does not do yet

- Rooms (several agents discussing one topic) are listed as coming next.
- Outlook, Slack, and Google Business Profile review posting are listed as coming soon.
- There is no public app store listing. You use it online or install from this folder (or a zip of the repo).
