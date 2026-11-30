# Troubleshooting

## The app will not start

- Run `node -v`. You need version 22 or later.
- Run `npm install` in the project folder, then `npm run dev`.
- If port 3000 is already in use, Next.js will try the next port and print it in the terminal.

## Chat says there is no model key

- Confirm `.env.local` exists in the project root (not only `.env.example`).
- Confirm the line is exactly `GOOGLE_GENERATIVE_AI_API_KEY=` followed by your key, with no quotes required.
- Stop the dev server and start it again so it can read the new file.

## I approved a send, but no email arrived

If you have not connected Google, the send is only recorded in the app. Connect Gmail in Settings > Connections, then approve a send again. See [connect-google.md](connect-google.md).

## Approvals never appear

- The first run starts empty, so the Approvals tab is empty until the Secretary wants to send, post, or add a calendar event, or until you turn on Try demo data.
- If you asked the live model to send or to add a calendar event, wait for the reply to finish, then refresh the Approvals tab.
- Safe tools (summaries and drafts) do not create an approval, on purpose.

## The layout looks cut off on a phone

Use the browser in portrait, or install the PWA from the browser menu. The app is built for a phone-width column (up to 480px) and a dark background.

## Arabic or another RTL language looks left to right

Open Settings, then Language, and pick Arabic (or another RTL language). The main chrome should flip. Agent replies follow the language you type; if you type in Arabic, demo replies (and live replies, once a key is set) should come back in Arabic.

## Data disappeared after a refresh on Vercel

A Vercel deploy without Redis cannot keep a local file between requests. Add the two Upstash Redis env vars and redeploy.

## `npm test` or `npm run build` fails

- Run `npm install` again.
- Read the first error in the terminal. Type errors usually name the file and line.
- Tests do not need a Gemini key. They use the AI SDK mock model.

## I see a passcode screen I did not expect

`OWNER_PASSCODE` is set in the environment. Enter that passcode, or remove the variable from `.env.local` for a private local run (do not leave a public deploy unlocked).

## Google sign-in failed or shows a redirect error

- Confirm the Authorized redirect URI in Google Cloud matches the site you are using, exactly: `http://localhost:3000/api/auth/google/callback` locally, or `https://YOUR-PROJECT.vercel.app/api/auth/google/callback` on Vercel.
- In Testing mode, add your Google account as a test user on the OAuth consent screen.
- Confirm the client ID and secret in Settings > Keys (or `.env.local`).
- Confirm `ENCRYPTION_KEY` is set. The installer and `npm run setup` create it locally.

## The hosted app says it is not ready yet

On Vercel, the app needs `OWNER_PASSCODE`, `ENCRYPTION_KEY`, and Upstash Redis. Add any missing item in the Vercel project settings (or the Upstash integration), then redeploy or refresh. See [deploy-vercel.md](deploy-vercel.md).

## I still see the old example tasks after updating

The app now starts empty. After you pull a new version, restart it. Older auto-seeded example data is cleared once. You can turn example data back on with Try demo data in Settings.
