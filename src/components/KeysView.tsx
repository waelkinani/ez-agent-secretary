import { useEffect, useState } from "react";

type SecretsInfo = {
  hasEncryptionKey: boolean;
  oauthConfigured: boolean;
  gemini: { set: boolean; hint?: string };
  oauthClientId: { set: boolean; hint?: string };
  oauthClientSecret: { set: boolean; hint?: string };
  source: { gemini: string; oauth: string };
};

export function KeysView() {
  const [info, setInfo] = useState<SecretsInfo | null>(null);
  const [geminiKey, setGeminiKey] = useState("");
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
        Paste keys here so you do not have to edit a file. They are stored encrypted on the server and are never sent back to the browser.
      </p>
      {!info.hasEncryptionKey ? (
        <p className="banner">
          ENCRYPTION_KEY is missing. Run the installer or npm run setup on your computer, or add the key in Vercel project settings, then refresh.
        </p>
      ) : null}
      <form className="fields" onSubmit={save}>
        <label>
          Gemini API key {info.gemini.set ? `(${info.gemini.hint})` : "(not set)"}
          <input
            type="password"
            autoComplete="off"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="Paste a new key to replace the saved one"
          />
        </label>
        <label>
          Google OAuth client ID {info.oauthClientId.set ? `(${info.oauthClientId.hint})` : "(not set)"}
          <input
            autoComplete="off"
            value={oauthClientId}
            onChange={(e) => setOauthClientId(e.target.value)}
            placeholder="xxxx.apps.googleusercontent.com"
          />
        </label>
        <label>
          Google OAuth client secret {info.oauthClientSecret.set ? `(${info.oauthClientSecret.hint})` : "(not set)"}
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
        How to get a Gemini key: docs/get-gemini-key.md. How to create the Google client: docs/connect-google.md.
      </p>
    </div>
  );
}
