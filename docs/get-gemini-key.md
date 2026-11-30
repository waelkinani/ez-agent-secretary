# Get a free Gemini API key

The live Secretary uses Google's `gemini-3.5-flash-lite` model through the official AI SDK Google provider. A free-tier key is enough for trying the app. You do not need a paid Google Cloud account for this first run.

1. Open Google AI Studio: https://aistudio.google.com/apikey
2. Sign in with a Google account.
3. Create an API key. Copy it once and store it in a password manager or a local notes file that is not shared.
4. The easiest path: open the running app, go to Settings, then Keys, paste the key, and click Save keys. You do not need to edit a file.
5. If you prefer a file, open `.env.local` (create it with `npm run setup` if it is missing) and set:

```
GOOGLE_GENERATIVE_AI_API_KEY=your-key-here
```

Then save the file and restart `npm run dev` if it is already running.

Never paste the key into a chat, an email, a GitHub issue, or the source code.

## Optional fallback: Vercel AI Gateway

If you already have a Vercel AI Gateway key, you can leave the Gemini key empty and set `AI_GATEWAY_API_KEY` instead. The app will call `google/gemini-3.5-flash-lite` through the Gateway. A direct Gemini key is the default path for a free local install.

## If something goes wrong

- "No model key is set" in chat: the env file is missing, the variable name is misspelled, or you did not restart the dev server.
- A 401 or "API key not valid" message: the key was copied with an extra space or is for a different product. Create a new key in AI Studio and try again.
- Rate limit errors: wait a minute and retry. The lite model is the one this app is built for. Do not switch to a paid-only model unless you choose that yourself.
