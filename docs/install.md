# Install EZ Agent Secretary (Windows and Mac)

This guide is for a first run on your own computer. You do not need a Google account, Redis, or a paid plan.

## 1. Install Node.js 22 or later

The app needs Node.js 22 or later.

- Open the official Node.js site: https://nodejs.org
- Download the LTS build that is version 22 or newer.
- Run the installer. On a Mac, a package manager such as Homebrew also works: `brew install node`.

Check it in a terminal (Command Prompt, PowerShell, or Terminal):

```bash
node -v
```

You should see a version that starts with `v22` or higher. The setup script will stop if the version is too old.

## 2. Get the project folder

If you were given a zip, unzip it and open that folder in the terminal. If you later clone a published git repo, `cd` into `ez-agent-secretary`.

```bash
cd ez-agent-secretary
```

## 3. Run setup and install packages

```bash
npm run setup
npm install
```

`npm run setup` checks Node.js and copies `.env.example` to `.env.local` if that file is not there yet. It will not overwrite an existing `.env.local`.

## 4. (Optional) Add a Gemini key

You can start the app now and use the demo inbox, tasks, and approvals with no key.

For live Secretary replies, open `.env.local` in a text editor and set `GOOGLE_GENERATIVE_AI_API_KEY`. See [get-gemini-key.md](get-gemini-key.md). Leave the other values empty for a local first run.

If you later put this app on a public URL, also set `OWNER_PASSCODE` so only you can open it.

## 5. Start the app

```bash
npm run dev
```

Open http://localhost:3000 in your browser. On a phone on the same Wi-Fi, you can use your computer's local IP and port 3000. In Chrome or Safari you can install it as an app from the browser menu (Add to Home Screen or Install).

## Optional: Upstash Redis

Local runs store data in `.data/store.json`. To use Redis instead, create a free Upstash Redis database and add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to `.env.local`. Restart the dev server after you save the file.

## Optional: Google mail, calendar, and reviews

The first run uses demo data. Connecting a real Google account is not required. The interfaces live in `src/lib/integrations/`. When you are ready:

1. Create a Google Cloud project and an OAuth client (web application).
2. Enable Gmail, Google Calendar, and (if you need them) the relevant Business Profile APIs.
3. Put the client id and secret in `.env.local` (`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`). Do not commit those values.
4. Implement the sign-in route and swap the demo providers in `src/lib/integrations/index.ts` for the Google providers.
5. Sending, posting, or adding a calendar event must still go through the Approvals screen. The tools are already marked Needs OK.

## Windows notes

- Use PowerShell or Command Prompt. If `npm` is not found after install, close and reopen the terminal.
- If a firewall prompt appears for Node.js, allow it for a local server on port 3000.
- Line endings in `.env.local` should be plain text. Notepad is fine.

## Mac notes

- If macOS blocks the Node installer, open System Settings and allow it, or use Homebrew.
- Safari can add the running app to the Dock from the File or Share menu once it is open.
