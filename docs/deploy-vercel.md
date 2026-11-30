# Deploy EZ Agent Secretary on Vercel

This is the click-by-click path to a hosted copy you can open from any phone or computer. The Vercel Hobby plan and a free Upstash Redis database are enough. This guide does not deploy anything until you click the button and sign in to your own Vercel account.

```
You click Deploy
        |
        v
Vercel copies this GitHub repo into your account
        |
        +-- You set OWNER_PASSCODE, ENCRYPTION_KEY, and a Gemini key
        +-- Vercel offers Upstash for Redis (accept the free tier)
        |
        v
Your URL goes live
        |
        v
You open it, enter your passcode, finish setup, connect Google
```

## 1. Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary&project-name=ez-agent-secretary&repository-name=ez-agent-secretary&env=OWNER_PASSCODE%2CENCRYPTION_KEY%2CGOOGLE_GENERATIVE_AI_API_KEY&envDescription=OWNER_PASSCODE%20keeps%20your%20copy%20private.%20ENCRYPTION_KEY%20%2864%20hex%20characters%29%20protects%20stored%20tokens%20and%20keys.%20GOOGLE_GENERATIVE_AI_API_KEY%20is%20a%20free%20Gemini%20key%20for%20live%20replies.%20Redis%20is%20added%20by%20the%20Upstash%20for%20Redis%20integration.&envLink=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%2C%22protocol%22%3A%22storage%22%7D%5D)

If the button does not work, open this URL:

https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary&project-name=ez-agent-secretary&repository-name=ez-agent-secretary&env=OWNER_PASSCODE%2CENCRYPTION_KEY%2CGOOGLE_GENERATIVE_AI_API_KEY&envDescription=OWNER_PASSCODE%20keeps%20your%20copy%20private.%20ENCRYPTION_KEY%20%2864%20hex%20characters%29%20protects%20stored%20tokens%20and%20keys.%20GOOGLE_GENERATIVE_AI_API_KEY%20is%20a%20free%20Gemini%20key%20for%20live%20replies.%20Redis%20is%20added%20by%20the%20Upstash%20for%20Redis%20integration.&envLink=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fez-agent-secretary%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%2C%22protocol%22%3A%22storage%22%7D%5D

## 2. Sign in to Vercel

Use GitHub to sign in (or create a free Vercel account). Allow Vercel to create a copy of the repo under your GitHub account when it asks.

## 3. Fill in the environment variables

Vercel will ask for these values. Type them yourself. Do not put them in a chat or in a source file.

- `OWNER_PASSCODE` - a private passcode you will enter to open the app. Required on a public URL.
- `ENCRYPTION_KEY` - a long random secret used to protect stored tokens and keys. A 64-character hex string is ideal. You can make one on your computer with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `GOOGLE_GENERATIVE_AI_API_KEY` - a free Gemini key for live Secretary replies. See [get-gemini-key.md](get-gemini-key.md). You can also paste this later in Settings > Keys.

## 4. Add Redis (required on Vercel)

The Deploy button includes the Upstash for Redis Marketplace integration. When Vercel asks you to add a store:

1. Choose Upstash for Redis.
2. Sign in or create a free Upstash account.
3. Create a new database (or connect an existing one) on the free tier.
4. Finish the link so `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are added for you.

A hosted copy cannot keep a local file between visits, so Redis is required here.

## 5. Deploy and open your URL

Click Deploy and wait until Vercel says it is ready. Open the URL it gives you.

- If you see a screen that says the hosted copy is not ready yet, one of the required items is still missing. Add it in Vercel (Project, Settings, Environment Variables, or the Upstash integration), then redeploy or refresh.
- Enter the owner passcode you chose.
- Finish the short first-run setup (your name, business, what to help with, language).
- Open Settings > Connections to connect Google.

## 6. Google sign-in on your live URL

The app uses your live URL automatically as the OAuth redirect, for example `https://YOUR-PROJECT.vercel.app/api/auth/google/callback`.

Add that exact URI in your Google Cloud OAuth client, next to the local one (`http://localhost:3000/api/auth/google/callback`). See [connect-google.md](connect-google.md). You can paste the Google client ID and secret in Settings > Keys.

## Manual deploy (optional)

If you would rather import the repo yourself:

1. Open https://vercel.com/new and import `waelkinani/ez-agent-secretary` (or your fork).
2. Add the environment variables listed above.
3. Add the Upstash for Redis integration.
4. Deploy. The build command is `npm run build`.

Hobby plan is enough for a first deploy.
