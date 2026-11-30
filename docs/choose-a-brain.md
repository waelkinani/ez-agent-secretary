# Choose a brain

The Secretary needs a thinking engine, called a brain in the app. Open **Settings > Connections > Brain** to pick one and to set a fallback if that provider fails.

Gemini is the default. You can also use Claude, ChatGPT, a model running on your computer with Ollama, or Vercel AI Gateway.

## Providers

- **Gemini** (default): `gemini-3.5-flash-lite`. Good for everyday work and has a free tier. Other current options include `gemini-3.8-flash`, `gemini-3.5-flash`, and `gemini-3.1-pro-preview`.
- **Claude**: uses `@ai-sdk/anthropic`. The default Claude model is `claude-sonnet-5-5`. You can also pick `claude-haiku-5-5` or `claude-opus-5-5`.
- **ChatGPT**: uses `@ai-sdk/openai`. The default ChatGPT model is `gpt-5-mini`. Other current options include `gpt-5-nano`, `gpt-5`, `gpt-5.4`, `gpt-6-astra`, and `gpt-6-luna`.
- **Local Ollama**: talks to Ollama through its OpenAI-compatible API. The default base URL is `http://localhost:11434/v1`. You also set a model name, such as `llama3.2`.
- **AI Gateway** (optional): one Vercel key that can route to several providers. Useful as a fallback. Example model ids: `google/gemini-3.5-flash-lite`, `anthropic/claude-sonnet-5.5`, `openai/gpt-5-mini`.

Each provider has a model picker. You can also enter a custom model id.

## Keys

Keys can live in `.env.local` or be pasted in **Settings > Keys**. The app stores pasted keys encrypted with `ENCRYPTION_KEY` and only shows them masked (for example, "Saved, ends in 1a2b"). They are never sent back in full to the browser.

Environment variable names:

- Gemini: `GOOGLE_GENERATIVE_AI_API_KEY`
- Claude: `ANTHROPIC_API_KEY`
- ChatGPT: `OPENAI_API_KEY`
- AI Gateway: `AI_GATEWAY_API_KEY`
- Optional Ollama: `OLLAMA_BASE_URL` and `OLLAMA_MODEL`

A key saved in the app is used before the same key in the environment file.

## Costs

- **Gemini**: the default Flash-Lite model is built for a free Google AI Studio tier. Higher Gemini models may use paid quota. Check Google's current pricing before you switch.
- **Claude** and **ChatGPT**: these are paid APIs. Sonnet and GPT-5 (or GPT-6) cost more than Haiku, mini, or nano. Start with the cheaper default if you are trying the app.
- **AI Gateway**: billed through Vercel according to the model you route to. Keep it as a fallback if you already use Vercel.
- **Ollama**: the software is free. You pay with your own computer time and memory, not a per-token API bill.

The app never places a paid API call until you add that provider's key (or choose Ollama) and talk to the Secretary or press Test connection.

## Fallback and overrides

In Brain, check the providers you want to try if the default brain fails, and use Up and Down to set the order. If every live provider fails, chat falls back to demo replies.

You can also set an optional brain for one agent (Secretary or CEO). Leave it on Default brain to use the main choice.

Use **Test connection** after you save a key or change the model. The app sends a short probe and reports which provider answered.

## Run Ollama on your computer

Ollama runs the model on your machine, so no cloud key is required. It only works on the computer where Ollama is installed. A hosted copy of this app on Vercel cannot reach `localhost` on your laptop.

### Install

1. Open [https://ollama.com/download](https://ollama.com/download) and install the app for Windows or a Mac.
2. On a Mac you can also install with Homebrew: `brew install ollama`.
3. Start Ollama. The default API is `http://localhost:11434`. This app uses the OpenAI-compatible path: `http://localhost:11434/v1`.

### Pull a model

In a terminal, pull a model once:

```bash
ollama pull llama3.2
```

Then choose Local Ollama in Settings > Connections > Brain, keep the default base URL, and set the model field to the same name (`llama3.2`, or another model you pulled).

### Memory and tools

Plan on about **16 GB of RAM** for a comfortable local setup. Smaller machines can run tiny models, but they will be slower and may swap heavily.

Small local models can chat, but they are weaker at tools. Drafts, approvals, and structured work are more reliable with Gemini, Claude, or ChatGPT. If a local model struggles with tools, keep Ollama as a fallback or switch the Secretary back to Gemini.

## If something fails

- "No key yet" means that provider is not configured. Paste a key in Settings > Keys, or add it to `.env.local` and restart.
- Ollama connection errors usually mean Ollama is not running, the base URL is wrong, or the model has not been pulled.
- See [troubleshooting.md](troubleshooting.md) for general install help.
