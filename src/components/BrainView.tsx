"use client";

import { useEffect, useState } from "react";
import type { BrainChoice, BrainProviderId, BrainSettings } from "@/lib/types";

type Catalog = Record<Exclude<BrainProviderId, "ollama">, { id: string; label: string }[]>;

type BrainPayload = {
  settings: BrainSettings;
  catalog: Catalog;
  ollamaSuggestions: string[];
  labels: Record<BrainProviderId, string>;
  keys: Record<"gemini" | "claude" | "chatgpt" | "gateway", { set: boolean; hint?: string }>;
};

const PROVIDERS: BrainProviderId[] = ["gemini", "claude", "chatgpt", "ollama", "gateway"];

const AGENT_OPTIONS = [
  { id: "secretary", label: "Secretary" },
  { id: "ceo", label: "CEO" },
];

function keyHint(keys: BrainPayload["keys"], provider: BrainProviderId): string {
  if (provider === "ollama") return "Runs on this computer. No cloud key.";
  const status = keys[provider];
  if (!status) return "Not set";
  return status.set ? status.hint || "Saved" : "No key yet. Paste one in Settings > Keys.";
}

export function BrainView({ onKeys }: { onKeys: () => void }) {
  const [data, setData] = useState<BrainPayload | null>(null);
  const [settings, setSettings] = useState<BrainSettings | null>(null);
  const [customModels, setCustomModels] = useState<Partial<Record<BrainProviderId, string>>>({});
  const [message, setMessage] = useState("");
  const [testResult, setTestResult] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  async function load() {
    const res = await fetch("/api/brain");
    if (!res.ok) {
      setMessage("Could not load brain settings.");
      return;
    }
    const body = (await res.json()) as BrainPayload;
    setData(body);
    setSettings(body.settings);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  function update(patch: Partial<BrainSettings>) {
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
    setMessage("");
  }

  function setPrimary(provider: BrainProviderId) {
    if (!settings) return;
    const model = settings.models[provider];
    update({
      primary: { provider, model },
      fallback: settings.fallback.filter((id) => id !== provider),
    });
  }

  function setModel(provider: BrainProviderId, model: string) {
    if (!settings) return;
    const models = { ...settings.models, [provider]: model };
    const primary = settings.primary.provider === provider ? { provider, model } : settings.primary;
    update({ models, primary });
  }

  function toggleFallback(provider: BrainProviderId) {
    if (!settings) return;
    if (settings.primary.provider === provider) return;
    const exists = settings.fallback.includes(provider);
    update({
      fallback: exists ? settings.fallback.filter((id) => id !== provider) : [...settings.fallback, provider],
    });
  }

  function moveFallback(provider: BrainProviderId, dir: -1 | 1) {
    if (!settings) return;
    const list = [...settings.fallback];
    const index = list.indexOf(provider);
    const next = index + dir;
    if (index < 0 || next < 0 || next >= list.length) return;
    [list[index], list[next]] = [list[next], list[index]];
    update({ fallback: list });
  }

  function setOverride(agentId: string, value: string) {
    if (!settings) return;
    const agentOverrides = { ...settings.agentOverrides };
    if (!value || value === "default") {
      delete agentOverrides[agentId];
    } else {
      const provider = value as BrainProviderId;
      agentOverrides[agentId] = { provider, model: settings.models[provider] };
    }
    update({ agentOverrides });
  }

  function modelSelectValue(provider: BrainProviderId): string {
    if (!settings || !data) return "";
    const current = settings.models[provider];
    if (provider === "ollama") {
      return data.ollamaSuggestions.includes(current) ? current : "__custom__";
    }
    const known = (data.catalog[provider] || []).some((item) => item.id === current);
    return known ? current : "__custom__";
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/brain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    setSaving(false);
    if (!res.ok) {
      setMessage("Could not save brain settings.");
      return;
    }
    const body = (await res.json()) as BrainPayload;
    setData(body);
    setSettings(body.settings);
    setMessage("Saved.");
  }

  async function testConnection() {
    if (!settings) return;
    setTesting(true);
    setTestResult("");
    const res = await fetch("/api/brain/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    const body = (await res.json()) as {
      ok?: boolean;
      label?: string;
      model?: string;
      usedFallback?: boolean;
      error?: string;
    };
    setTesting(false);
    if (!res.ok || !body.ok) {
      setTestResult(body.error || "The connection test failed.");
      return;
    }
    const fallback = body.usedFallback ? " (used a fallback provider)" : "";
    setTestResult(`Connected to ${body.label} with ${body.model}${fallback}.`);
  }

  if (!data || !settings) {
    return (
      <div className="view">
        <p className="lead">Loading...</p>
      </div>
    );
  }

  return (
    <div className="view">
      <p className="lead">
        Choose the engine the Secretary thinks with. Gemini is the default. You can switch to Claude, ChatGPT, a local Ollama model, or Vercel AI Gateway.
      </p>

      {PROVIDERS.map((provider) => {
        const selected = settings.primary.provider === provider;
        const selectValue = modelSelectValue(provider);
        return (
          <article key={provider} className={`settings-card brain-card ${selected ? "selected" : ""}`}>
            <div className="conn-head">
              <label className="brain-primary">
                <input type="radio" name="brain-primary" checked={selected} onChange={() => setPrimary(provider)} />
                <h3>{data.labels[provider]}</h3>
              </label>
              {selected ? <span className="status-pill ok">Default</span> : null}
            </div>
            <p>{keyHint(data.keys, provider)}</p>

            {provider === "ollama" ? (
              <div className="fields">
                <label>
                  Ollama base URL
                  <input
                    value={settings.ollamaBaseUrl}
                    onChange={(e) => update({ ollamaBaseUrl: e.target.value })}
                    placeholder="http://localhost:11434/v1"
                  />
                </label>
              </div>
            ) : null}

            <div className="fields">
              <label>
                Model
                <select
                  value={selectValue}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "__custom__") {
                      setCustomModels((prev) => ({ ...prev, [provider]: settings.models[provider] }));
                      return;
                    }
                    setModel(provider, value);
                  }}
                >
                  {provider === "ollama"
                    ? data.ollamaSuggestions.map((id) => (
                        <option key={id} value={id}>
                          {id}
                        </option>
                      ))
                    : (data.catalog[provider] || []).map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                  <option value="__custom__">Custom model id</option>
                </select>
              </label>
              {selectValue === "__custom__" ? (
                <label>
                  Custom model id
                  <input
                    value={customModels[provider] ?? settings.models[provider]}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCustomModels((prev) => ({ ...prev, [provider]: value }));
                      setModel(provider, value);
                    }}
                    placeholder="Enter a model id"
                  />
                </label>
              ) : null}
            </div>
          </article>
        );
      })}

      <article className="settings-card">
        <h3>Fallback order</h3>
        <p>If the default brain fails, the app tries the next checked provider, in this order.</p>
        <ul className="fallback-list">
          {PROVIDERS.filter((id) => id !== settings.primary.provider).map((provider) => {
            const checked = settings.fallback.includes(provider);
            const index = settings.fallback.indexOf(provider);
            return (
              <li key={provider}>
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggleFallback(provider)} />
                  {data.labels[provider]}
                </label>
                {checked ? (
                  <span className="fallback-move">
                    <button type="button" className="btn ghost sm" onClick={() => moveFallback(provider, -1)} disabled={index <= 0}>
                      Up
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => moveFallback(provider, 1)}
                      disabled={index < 0 || index === settings.fallback.length - 1}
                    >
                      Down
                    </button>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </article>

      <article className="settings-card">
        <h3>Per-agent override</h3>
        <p>Leave these on Default to use the brain above. Set one if a single agent should use a different engine.</p>
        <div className="fields">
          {AGENT_OPTIONS.map((agent) => {
            const current: BrainChoice | undefined = settings.agentOverrides[agent.id];
            return (
              <label key={agent.id}>
                {agent.label}
                <select value={current?.provider || "default"} onChange={(e) => setOverride(agent.id, e.target.value)}>
                  <option value="default">Default brain</option>
                  {PROVIDERS.map((provider) => (
                    <option key={provider} value={provider}>
                      {data.labels[provider]} ({settings.models[provider]})
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      </article>

      <div className="row-actions">
        <button className="btn primary" type="button" disabled={saving} onClick={save}>
          {saving ? "Saving..." : "Save brain"}
        </button>
        <button className="btn ghost" type="button" disabled={testing} onClick={testConnection}>
          {testing ? "Testing..." : "Test connection"}
        </button>
        <button className="btn ghost" type="button" onClick={onKeys}>
          Open Keys
        </button>
      </div>
      {message ? <p className="lead">{message}</p> : null}
      {testResult ? <p className="lead">{testResult}</p> : null}
      <p className="caption">Guide: docs/choose-a-brain.md. Keys are stored encrypted and only shown masked.</p>
    </div>
  );
}
