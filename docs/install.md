# Install EZ Agent Secretary (Windows and Mac)

You can run the app on your own computer with no terminal skills. You do not need a Google account, Redis, or a paid plan for the first run. If you would rather use it online, see [deploy-vercel.md](deploy-vercel.md).

## The easy path (double-click)

1. Download the zip from https://github.com/waelkinani/ez-agent-secretary (Code, then Download ZIP) and unzip it, or use a git clone if you already have git.
2. Open the `ez-agent-secretary` folder.
3. Windows: double-click `Install EZ Agent.cmd`. If Windows asks about Node.js or a firewall, approve it.
4. A Mac: double-click `Install EZ Agent.command`. If macOS says the file was downloaded from the internet, open System Settings and allow it, then run it again. Approve Node.js if the installer asks to add it (Homebrew, or the official package page).
5. Your browser should open http://localhost:3000. Keep the installer window open while you use the app.
6. Finish the short setup in the app. The first run starts empty. You can connect Google later, or tap Try demo data.

Next time, double-click `Start EZ Agent.cmd` (Windows) or `Start EZ Agent.command` (Mac).

The installer checks for Node.js 22 or later, runs setup, creates `.env.local` with an `ENCRYPTION_KEY`, installs packages, starts the app, and opens the browser.

## Manual path (terminal)

### 1. Install Node.js 22 or later

- Open the official Node.js site: https://nodejs.org
- Download the LTS build that is version 22 or newer.
- Run the installer. On a Mac, a package manager such as Homebrew also works: `brew install node`.

Check it in a terminal (Command Prompt, PowerShell, or Terminal):

```bash
node -v
```

You should see a version that starts with `v22` or higher. The setup script will stop if the version is too old.

### 2. Open the project folder

```bash
cd ez-agent-secretary
```

### 3. Run setup and install packages

```bash
npm run setup
npm install
```

`npm run setup` checks Node.js, copies `.env.example` to `.env.local` if that file is not there yet, and generates `ENCRYPTION_KEY` if it is missing. It will not overwrite an existing key.

### 4. Start the app

```bash
npm run dev
```

Open http://localhost:3000 in your browser. On a phone on the same Wi-Fi, you can use your computer's local IP and port 3000. In Chrome or Safari you can install it as an app from the browser menu (Add to Home Screen or Install).

## Optional: keys and Google

You can start with no key and no Google account. The first run is empty until you finish setup. Use Try demo data if you want example messages.

For live Secretary replies, paste a free Gemini key in Settings > Keys (or in `.env.local`). See [get-gemini-key.md](get-gemini-key.md).

To connect Gmail, Calendar, and Drive, see [connect-google.md](connect-google.md). Paste the client ID and secret in Settings > Keys, then open Settings > Connections and click Connect with Google.

If you later put this app on a public URL, set `OWNER_PASSCODE` so only you can open it.

## Optional: Upstash Redis

Local runs store data in `.data/store.json`. To use Redis instead, create a free Upstash Redis database and add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to `.env.local`. Restart the dev server after you save the file. Redis is required on Vercel.

## Windows notes

- The installer uses Command Prompt. You do not need PowerShell for the usual path.
- If `npm` is not found after a Node.js install, close and reopen the installer window.
- If a firewall prompt appears for Node.js, allow it for a local server on port 3000.
- Line endings in `.env.local` should be plain text. Notepad is fine.

## Mac notes

- If macOS blocks the `.command` file, open System Settings and allow it, or right-click and choose Open.
- If macOS blocks the Node installer, allow it, or use Homebrew.
- Safari can add the running app to the Dock from the File or Share menu once it is open.
