type Issue = "owner-passcode" | "redis" | "encryption-key";

const COPY: Record<Issue, { title: string; body: string }> = {
  "owner-passcode": {
    title: "Owner passcode",
    body: "Set OWNER_PASSCODE in your Vercel project settings so only you can open this copy.",
  },
  redis: {
    title: "Redis",
    body: "Add the Upstash for Redis integration (free tier is enough) so your data can be saved between visits.",
  },
  "encryption-key": {
    title: "Encryption key",
    body: "Set ENCRYPTION_KEY to a long random value (64 hex characters is ideal). It protects stored account tokens and keys.",
  },
};

export function SetupNeeded({ issues }: { issues: Issue[] }) {
  return (
    <div id="shell">
      <div id="app">
        <header className="top">
          <div className="brand">
            <img src="/img/logo.png" alt="EZTeck" />
            <div className="word">
              EZ <em>AGENT</em>
            </div>
          </div>
        </header>
        <div className="view notabs">
          <h1>This hosted copy is not ready yet</h1>
          <p className="lead">
            The person who deployed this app needs to finish a short setup in Vercel. The Hobby plan and a free Upstash Redis database are enough.
          </p>
          {issues.map((issue) => (
            <article className="settings-card" key={issue}>
              <h3>{COPY[issue].title}</h3>
              <p>{COPY[issue].body}</p>
            </article>
          ))}
          <p className="lead">
            See the step-by-step guide: docs/deploy-vercel.md in the GitHub repo. After you save the settings, redeploy or refresh this page.
          </p>
        </div>
      </div>
    </div>
  );
}
