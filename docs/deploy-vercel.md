# Deploy on Vercel

This is written for a later step, after the project has a public git URL. Until then, the Deploy button below uses a placeholder and will not work.

## Environment variables to set in Vercel

Add these in the Vercel project settings (Settings, Environment Variables). Do not put them in source files.

- `GOOGLE_GENERATIVE_AI_API_KEY` (required for live replies)
- `OWNER_PASSCODE` (required on a public URL so only you can open the app)
- `OWNER_SESSION_SECRET` (recommended; any long random string)
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (recommended on Vercel, because a local file is not a good fit for serverless)
- `AI_GATEWAY_API_KEY` (optional fallback)

## One-click Deploy button (placeholder)

Replace `YOUR-ORG/ez-agent-secretary` with the real public repo URL once it exists and is approved for publishing.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR-ORG/ez-agent-secretary&env=GOOGLE_GENERATIVE_AI_API_KEY,OWNER_PASSCODE&envDescription=Gemini%20key%20for%20live%20replies%20and%20an%20owner%20passcode%20so%20the%20app%20is%20not%20open%20to%20the%20public&project-name=ez-agent-secretary&repository-name=ez-agent-secretary)

## Manual deploy

1. Push this project to a git host you control (only when you are ready for it to be public or private on that host).
2. Import the repo in Vercel: https://vercel.com/new
3. Set the environment variables listed above.
4. Deploy. The build command is `npm run build`. The output is a standard Next.js 16 app.
5. Open the URL, enter your owner passcode, and confirm the Team screen loads.
6. Send a test chat such as "Please summarize the inbox."

Hobby plan is enough for a first deploy. Redis should be a free Upstash database if you do not already have one.
