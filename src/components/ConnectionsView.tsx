import { useEffect, useState } from "react";

type Connections = {
  google: { connected: boolean; email?: string; scopes?: string[]; connectedAt?: string };
  oauthConfigured: boolean;
  hasEncryptionKey: boolean;
  driveFolders?: { allAgents?: string; secretary?: string };
};

const SCOPE_LABELS: Record<string, string> = {
  "https://www.googleapis.com/auth/gmail.readonly": "Gmail (read)",
  "https://www.googleapis.com/auth/gmail.compose": "Gmail drafts (send waits for your OK)",
  "https://www.googleapis.com/auth/calendar.events": "Calendar events",
  "https://www.googleapis.com/auth/drive.file": "Drive files created by this app",
  openid: "Sign-in",
  email: "Email address",
  profile: "Profile",
};

export function ConnectionsView({
  banner,
  onKeys,
  onBrain,
}: {
  banner?: string;
  onKeys: () => void;
  onBrain: () => void;
}) {
  const [data, setData] = useState<Connections | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/connections");
    if (!res.ok) {
      setError("Could not load connections.");
      return;
    }
    setData((await res.json()) as Connections);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function disconnect() {
    if (!window.confirm("Disconnect Google from this app? The Secretary will stop reading your inbox and calendar until you connect again.")) {
      return;
    }
    setBusy(true);
    await fetch("/api/auth/google/disconnect", { method: "POST" });
    setBusy(false);
    await load();
  }

  if (!data) {
    return (
      <div className="view">
        <p className="lead">Loading...</p>
      </div>
    );
  }

  const google = data.google;

  return (
    <div className="view">
      {banner ? <p className="banner">{banner}</p> : null}
      <p className="lead">
        Connect an account so the Secretary can work with your real inbox and calendar. Sending email and adding events always wait for your OK. Choose the thinking engine under Brain.
      </p>

      <button className="settings-card" type="button" onClick={onBrain} style={{ textAlign: "start", width: "100%" }}>
        <div className="conn-head">
          <h3>Brain</h3>
          <span className="status-pill ok">Gemini default</span>
        </div>
        <p>Connect a different engine: Gemini, Claude, ChatGPT, local Ollama, or AI Gateway.</p>
      </button>

      <article className="settings-card">
        <div className="conn-head">
          <h3>Google</h3>
          <span className={`status-pill ${google.connected ? "ok" : ""}`}>{google.connected ? "Connected" : "Not connected"}</span>
        </div>
        {google.connected ? (
          <>
            <p>Signed in as {google.email || "your Google account"}.</p>
            {google.scopes?.length ? (
              <ul className="scope-list">
                {google.scopes.map((scope) => (
                  <li key={scope}>{SCOPE_LABELS[scope] || scope}</li>
                ))}
              </ul>
            ) : null}
            {data.driveFolders?.allAgents ? (
              <p>Drive folders are ready: All agents, and Secretary.</p>
            ) : null}
            <div className="row-actions">
              <button className="btn ghost" type="button" disabled={busy} onClick={disconnect}>
                Disconnect
              </button>
            </div>
          </>
        ) : (
          <>
            <p>Gmail (read and drafts), Calendar, and Drive. You approve this once in Google.</p>
            {!data.hasEncryptionKey ? (
              <p>Add ENCRYPTION_KEY first (run npm run setup, or set it in Vercel).</p>
            ) : null}
            {!data.oauthConfigured ? (
              <>
                <p>Add your Google client ID and secret before you connect. You can paste them in Settings, Keys, without editing a file.</p>
                <div className="row-actions">
                  <button className="btn primary" type="button" onClick={onKeys}>
                    Open Keys
                  </button>
                </div>
              </>
            ) : (
              <div className="row-actions">
                <a className="btn primary" href="/api/auth/google/start">
                  Connect with Google
                </a>
              </div>
            )}
          </>
        )}
      </article>

      <article className="settings-card soon">
        <div className="conn-head">
          <h3>Outlook</h3>
          <span className="status-pill">Coming soon</span>
        </div>
        <p>Mail and calendar from a Microsoft account will be added here.</p>
      </article>

      <article className="settings-card soon">
        <div className="conn-head">
          <h3>Slack</h3>
          <span className="status-pill">Coming soon</span>
        </div>
        <p>Workspace messages will be added here.</p>
      </article>

      <article className="settings-card soon">
        <div className="conn-head">
          <h3>Google Business Profile reviews</h3>
          <span className="status-pill">Coming soon</span>
        </div>
        <p>Public review replies will land here. Drafts already work; posting will still wait for your OK.</p>
      </article>

      {error ? <p className="lead">{error}</p> : null}
    </div>
  );
}
