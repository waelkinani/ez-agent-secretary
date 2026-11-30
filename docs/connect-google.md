# Connect a Google account (Gmail, Calendar, Drive)

This walk-through is for a first connection on your own computer or on a Vercel URL. You will create a free Google Cloud project, an OAuth client, and then paste the client ID and secret into the app. Do not put those values in a chat or in the source code.

```
You
  |
  v
Google Cloud project
  |
  +-- Enable Gmail, Calendar, and Drive APIs
  +-- OAuth consent screen (External, Testing, add yourself as a test user)
  +-- OAuth client (Web application)
  |      Redirect: http://localhost:3000/api/auth/google/callback
  |      and, if hosted: https://YOUR-PROJECT.vercel.app/api/auth/google/callback
  |
  v
Paste client ID and secret in Settings > Keys
  |
  v
Settings > Connections > Connect with Google
  |
  v
The Secretary can read your inbox and calendar.
Sending and new events still wait for your OK.
```

## 1. Create a Google Cloud project

1. Open https://console.cloud.google.com
2. Sign in with the Google account you want to use.
3. At the top, open the project picker, then click New Project.
4. Name it something like `EZ Agent Secretary` and create it.
5. Make sure that new project is selected in the picker.

## 2. Enable the APIs

1. Open the navigation menu, then APIs and services, then Library.
2. Search for and enable each of these:
   - Gmail API
   - Google Calendar API
   - Google Drive API

## 3. Configure the OAuth consent screen

1. Open APIs and services, then OAuth consent screen.
2. Choose External, then Create.
3. App name: `EZ Agent Secretary`.
4. User support email: your email.
5. Developer contact email: your email.
6. Save and continue through the scopes step. You do not have to add scopes by hand; the app will request them when you click Connect.
7. On Test users, click Add users and add the same Google account you will sign in with. In Testing mode, only test users can connect.
8. Save. Leave the status as Testing while you are trying the app. Publishing the app for all Google users is a later, optional Google review and is not needed for your own use.

The app requests these scopes:

- `gmail.readonly` - read your inbox
- `gmail.compose` - create drafts (and, after your OK in the app, send)
- `calendar.events` - read and create events (create waits for your OK)
- `drive.file` - only files and folders this app creates (an "All agents" folder and a Secretary folder)
- `openid`, `email`, and `profile` - so the app can show which account is connected

## 4. Create an OAuth client (Web application)

1. Open APIs and services, then Credentials.
2. Click Create credentials, then OAuth client ID.
3. Application type: Web application.
4. Name: `EZ Agent web`.
5. Under Authorized redirect URIs, add:
   - `http://localhost:3000/api/auth/google/callback` for a local run
   - `https://YOUR-PROJECT.vercel.app/api/auth/google/callback` for a hosted copy (use your real Vercel URL)
6. Click Create.
7. Copy the client ID and the client secret. Keep them private.

## 5. Paste the values into the app

The easiest path: open the running app, go to Settings, then Keys, and paste the client ID and secret. Click Save keys.

If you prefer a file on your computer, put them in `.env.local`:

```
GOOGLE_OAUTH_CLIENT_ID=your-client-id
GOOGLE_OAUTH_CLIENT_SECRET=your-client-secret
```

Leave `GOOGLE_OAUTH_REDIRECT_URI` empty unless you need to override it. The app uses the current site automatically (localhost or your Vercel URL).

Restart `npm run dev` only if you used the file instead of Settings.

## 6. Connect

1. Open Settings, then Connections.
2. Click Connect with Google.
3. Sign in as the test user you added and allow the requested access.
4. You should return to Connections and see your email, the scopes, and a Disconnect button.

If Google shows a redirect URI error, the URI in the OAuth client does not match the site you are using. Add the exact callback URL and try again.

## How it works with you

- Inbox summaries and email drafts can run on their own (Auto). Drafts can also be saved in Gmail as drafts.
- Sending an email is a Needs OK action. Nothing is sent until you approve it in the Approvals tab.
- Calendar events are listed automatically. Adding an event is a Needs OK action.
- The app creates two Drive folders: "EZ Agent - All agents" and "EZ Agent - Secretary". It can only see files it creates (`drive.file`).
- Tokens are stored on the server, encrypted with `ENCRYPTION_KEY`. They are never sent to the browser.

## Disconnect

In Settings > Connections, click Disconnect. The app forgets the stored tokens. Your Google account stays as it is.
