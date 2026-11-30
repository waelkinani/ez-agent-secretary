import { useEffect, useState } from "react";

type SecretHint = { set: boolean; hint?: string };

type SecretsInfo = {
  hasEncryptionKey: boolean;
  oauthConfigured: boolean;
  gemini: SecretHint;
  anthropic: SecretHint;
  openai: SecretHint;
  gateway: SecretHint;
  oauthClientId: SecretHint;
  oauthClientSecret: SecretHint;
  source: { gemini: string; anthropic: string; openai: string; gateway: string; oauth: string };
};

function hint(info: SecretHint | undefined): string {
  if (!info?.set) return "(not set)";
  return `(${info.hint})`;
}

export function KeysView() {
  const [info, setInfo] = useState<SecretsInfo | null>(null);
  const [geminiKey, setGeminiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [gatewayKey, setGatewayKey] = useState("");
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/settings/secrets");
    if (res.ok) setInfo((await res.json()) as SecretsInfo);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/settings/secrets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        geminiKey: geminiKey.trim() || undefined,
        anthropicKey: anthropicKey.trim() || undefined,
        openaiKey: openaiKey.trim() || undefined,
        gatewayKey: gatewayKey.trim() || undefined,
        oauthClientId: oauthClientId.trim() || undefined,
        oauthClientSecret: oauthClientSecret.trim() || undefined,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setMessage(body.error || "Could not save keys.");
      return;
    }
    setInfo((await res.json()) as SecretsInfo);
    setGeminiKey("");
    setAnthropicKey("");
    setOpenaiKey("");
    setGatewayKey("");
    setOauthClientId("");
    setOauthClientSecret("");
    setMessage("Saved. Keys are stored encrypted on the server and are not shown again.");
  }

  if (!info) {
    return (
      <div className="view">
        <p className="lead">Loading...</p>
      </div>
    );
  }

  return (
    <div className="view">
      <p className="lead">
        Paste keys here so you do not have to edit a file. They are stored encrypted on the server and are never sent back to the browser. Saved keys are only shown masked.
      </p>
      {!info.hasEncryptionKey ? (
        <p className="banner">
          ENCRYPTION_KEY is missing. Run the installer or npm run setup on your computer, or add the key in Vercel project settings, then refresh.
        </p>
      ) : null}
      <form className="fields" onSubmit={save}>
        <label>
          Gemini API key {hint(info.gemini)}
          <input
            type="password"
            autoComplete="off"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="Paste a new key to replace the saved one"
          />
        </label>
        <label>
          Claude API key (Anthropic) {hint(info.anthropic)}
          <input
            type="password"
            autoComplete="off"
            value={anthropicKey}
            onChange={(e) => setAnthropicKey(e.target.value)}
            placeholder="Paste a new key to replace the saved one"
          />
        </label>
        <label>
          ChatGPT API key (OpenAI) {hint(info.openai)}
          <input
            type="password"
            autoComplete="off"
            value={openaiKey}
            onChange={(e) => setOpenaiKey(e.target.value)}
            placeholder="Paste a new key to replace the saved one"
          />
        </label>
        <label>
          AI Gateway API key {hint(info.gateway)}
          <input
            type="password"
            autoComplete="off"
            value={gatewayKey}
            onChange={(e) => setGatewayKey(e.target.value)}
            placeholder="Paste a new key to replace the saved one"
          />
        </label>
        <label>
          Google OAuth client ID {hint(info.oauthClientId)}
          <input
            autoComplete="off"
            value={oauthClientId}
            onChange={(e) => setOauthClientId(e.target.value)}
            placeholder="xxxx.apps.googleusercontent.com"
          />
        </label>
        <label>
          Google OAuth client secret {hint(info.oauthClientSecret)}
          <input
            type="password"
            autoComplete="off"
            value={oauthClientSecret}
            onChange={(e) => setOauthClientSecret(e.target.value)}
            placeholder="Paste a new secret to replace the saved one"
          />
        </label>
        <button className="btn primary full" type="submit" disabled={saving || !info.hasEncryptionKey}>
          Save keys
        </button>
      </form>
      {message ? <p className="lead">{message}</p> : null}
      <p className="caption">
        How to choose a brain and get keys: docs/choose-a-brain.md. Gemini: docs/get-gemini-key.md. Google client: docs/connect-google.md.
      </p>
    </div>
  );
}
