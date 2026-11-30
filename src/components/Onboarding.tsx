import { useState } from "react";
import { allLangs, t } from "@/lib/i18n";
import type { CustomLang, HelpTopic } from "@/lib/types";

const HELP: { id: HelpTopic; title: string; hint: string }[] = [
  { id: "email", title: "Email", hint: "Summarize the inbox and draft replies" },
  { id: "calendar", title: "Calendar", hint: "Read events and add new ones after your OK" },
  { id: "follow-ups", title: "Follow-ups", hint: "Track tasks that still need a reply or a call" },
  { id: "reviews", title: "Reviews", hint: "Draft review replies (posting comes later)" },
  { id: "summaries", title: "Summaries", hint: "Write a daily briefing" },
];

export function Onboarding({
  lang,
  customLangs,
  onDone,
}: {
  lang: string;
  customLangs: CustomLang[];
  onDone: (next: "connections" | "team") => void;
}) {
  const [step, setStep] = useState(0);
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [helpWith, setHelpWith] = useState<HelpTopic[]>(["email", "calendar", "summaries"]);
  const [pickedLang, setPickedLang] = useState(lang || "en");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleHelp(id: HelpTopic) {
    setHelpWith((current) => (current.includes(id) ? current.filter((item) => item !== id) : current.concat(id)));
  }

  async function finish(go: "connections" | "team") {
    if (!ownerName.trim() || !businessName.trim()) {
      setError("Please add your name and your business name.");
      setStep(ownerName.trim() ? 1 : 0);
      return;
    }
    setSaving(true);
    setError("");
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ownerName,
        businessName,
        businessType,
        helpWith,
        lang: pickedLang,
        completed: true,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Could not save your setup. Try again.");
      return;
    }
    onDone(go);
  }

  const titles = ["Your name", "Your business", "How can the Secretary help?", "Language", "Connect your accounts"];

  return (
    <div className="view notabs">
      <div className="steps" aria-hidden="true">
        {titles.map((_, i) => (
          <b key={i} className={i <= step ? "on" : ""} />
        ))}
      </div>
      <p className="step-kicker">Step {step + 1} of 5</p>
      <h1>{titles[step]}</h1>

      {step === 0 && (
        <>
          <p className="lead">This stays on your copy of the app. It helps the Secretary address you correctly.</p>
          <div className="fields">
            <label>
              Your name
              <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} autoComplete="name" />
            </label>
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <p className="lead">Tell the Secretary what to call your business.</p>
          <div className="fields">
            <label>
              Business name
              <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Northside Studio" />
            </label>
            <label>
              Type of business
              <input value={businessType} onChange={(e) => setBusinessType(e.target.value)} placeholder="Portrait studio, clinic, shop..." />
            </label>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <p className="lead">Pick any that apply. You can change this later.</p>
          <div className="check-list">
            {HELP.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`check-row ${helpWith.includes(item.id) ? "on" : ""}`}
                onClick={() => toggleHelp(item.id)}
              >
                <i aria-hidden="true"></i>
                <span>
                  <strong>{item.title}</strong>
                  <em>{item.hint}</em>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <p className="lead">English is the default. Arabic includes a right-to-left layout.</p>
          <div className="lang-list">
            {allLangs(customLangs).slice(0, 8).map((item) => (
              <button
                key={item.code}
                type="button"
                className={`lang-row ${pickedLang === item.code ? "on" : ""}`}
                onClick={() => setPickedLang(item.code)}
              >
                <div className="meta">
                  <h3>{item.native || item.name}</h3>
                  <p>
                    {item.name}
                    {item.rtl ? ", RTL" : ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <p className="lead">
            Connect Gmail, Calendar, and Drive so the Secretary can work with your real accounts. Sending and new calendar events still wait for your OK.
          </p>
          <article className="settings-card">
            <h3>Google</h3>
            <p>Gmail (read and drafts), Calendar, and Drive folders for this agent.</p>
          </article>
          <article className="settings-card soon">
            <h3>Outlook, Slack, and reviews</h3>
            <p>Coming soon. You can keep going without them.</p>
          </article>
        </>
      )}

      {error ? <p className="lead">{error}</p> : null}

      {step < 4 ? (
        <div className="onboard-actions">
          {step > 0 ? (
            <button className="btn ghost" type="button" onClick={() => setStep(step - 1)}>
              {t(pickedLang, "back")}
            </button>
          ) : (
            <span />
          )}
          <button className="btn primary" type="button" onClick={() => setStep(step + 1)}>
            Continue
          </button>
        </div>
      ) : (
        <div className="end-actions">
          <button className="btn primary full" type="button" disabled={saving} onClick={() => finish("connections")}>
            Connect your accounts
          </button>
          <button className="btn ghost full" type="button" disabled={saving} onClick={() => finish("team")}>
            Skip for now
          </button>
          <button className="btn ghost full" type="button" disabled={saving} onClick={() => setStep(3)}>
            {t(pickedLang, "back")}
          </button>
        </div>
      )}
    </div>
  );
}
