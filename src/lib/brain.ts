import { createGoogle } from "@ai-sdk/google";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGateway, type LanguageModel } from "ai";
import type { AppSecrets, BrainChoice, BrainProviderId, BrainSettings } from "@/lib/types";

export const BRAIN_PROVIDERS: BrainProviderId[] = ["gemini", "claude", "chatgpt", "ollama", "gateway"];

export const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/v1";

/** Current model ids verified from AI SDK and provider docs (November 2026). */
export const BRAIN_MODELS: Record<Exclude<BrainProviderId, "ollama">, { id: string; label: string }[]> = {
  gemini: [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (default, free tier)" },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
    { id: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
    { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro (preview)" },
  ],
  claude: [
    { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (default)" },
    { id: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
    { id: "claude-opus-5-5", label: "Claude Opus 5.5" },
  ],
  chatgpt: [
    { id: "gpt-5-mini", label: "GPT-5 mini (default)" },
    { id: "gpt-5-nano", label: "GPT-5 nano" },
    { id: "gpt-5", label: "GPT-5" },
    { id: "gpt-5.4", label: "GPT-5.4" },
    { id: "gpt-6-astra", label: "GPT-6 Astra" },
    { id: "gpt-6-luna", label: "GPT-6 Luna" },
  ],
  gateway: [
    { id: "google/gemini-3.5-flash-lite", label: "Gateway: Gemini 3.5 Flash-Lite" },
    { id: "google/gemini-3.8-flash", label: "Gateway: Gemini 3.8 Flash" },
    { id: "anthropic/claude-sonnet-5.5", label: "Gateway: Claude Sonnet 5.5" },
    { id: "openai/gpt-5-mini", label: "Gateway: GPT-5 mini" },
    { id: "openai/gpt-6-astra", label: "Gateway: GPT-6 Astra" },
  ],
};

export const OLLAMA_SUGGESTIONS = ["llama3.2", "llama3.1", "qwen2.5", "mistral", "phi3"];

export const PROVIDER_LABELS: Record<BrainProviderId, string> = {
  gemini: "Gemini",
  claude: "Claude",
  chatgpt: "ChatGPT",
  ollama: "Local Ollama",
  gateway: "AI Gateway",
};

export function defaultBrainSettings(): BrainSettings {
  return {
    primary: { provider: "gemini", model: "gemini-3.5-flash-lite" },
    models: {
      gemini: "gemini-3.5-flash-lite",
      claude: "claude-sonnet-5-5",
      chatgpt: "gpt-5-mini",
      ollama: "llama3.2",
      gateway: "google/gemini-3.5-flash-lite",
    },
    fallback: ["gateway"],
    ollamaBaseUrl: DEFAULT_OLLAMA_BASE_URL,
    agentOverrides: {},
  };
}

export function normalizeBrainSettings(raw: unknown): BrainSettings {
  const base = defaultBrainSettings();
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<BrainSettings>;
  const primaryProvider = BRAIN_PROVIDERS.includes(s.primary?.provider as BrainProviderId)
    ? (s.primary!.provider as BrainProviderId)
    : base.primary.provider;
  const models = { ...base.models, ...(s.models || {}) };
  const primaryModel = (s.primary?.model || models[primaryProvider] || base.primary.model).trim();
  const fallback = Array.isArray(s.fallback)
    ? s.fallback.filter((id): id is BrainProviderId => BRAIN_PROVIDERS.includes(id) && id !== primaryProvider)
    : base.fallback.filter((id) => id !== primaryProvider);
  const overrides: Record<string, BrainChoice> = {};
  if (s.agentOverrides && typeof s.agentOverrides === "object") {
    for (const [agentId, choice] of Object.entries(s.agentOverrides)) {
      if (choice && BRAIN_PROVIDERS.includes(choice.provider) && choice.model?.trim()) {
        overrides[agentId] = { provider: choice.provider, model: choice.model.trim() };
      }
    }
  }
  return {
    primary: { provider: primaryProvider, model: primaryModel },
    models: {
      gemini: models.gemini || base.models.gemini,
      claude: models.claude || base.models.claude,
      chatgpt: models.chatgpt || base.models.chatgpt,
      ollama: models.ollama || base.models.ollama,
      gateway: models.gateway || base.models.gateway,
    },
    fallback,
    ollamaBaseUrl: (s.ollamaBaseUrl || base.ollamaBaseUrl).trim() || DEFAULT_OLLAMA_BASE_URL,
    agentOverrides: overrides,
  };
}

export type ResolvedBrainSecrets = {
  geminiKey?: string;
  anthropicKey?: string;
  openaiKey?: string;
  gatewayKey?: string;
};

export type BrainContext = {
  secrets: ResolvedBrainSecrets;
  ollamaBaseUrl: string;
};

export type BrainDeps = {
  createModel?: (choice: BrainChoice, ctx: BrainContext) => LanguageModel | Promise<LanguageModel>;
  probe?: (model: LanguageModel, choice: BrainChoice) => Promise<void>;
};

let deps: BrainDeps = {};

export function setBrainDeps(next: BrainDeps): void {
  deps = next;
}

export function resetBrainDeps(): void {
  deps = {};
}

export function isProviderReady(provider: BrainProviderId, secrets: ResolvedBrainSecrets, opts?: { ollamaEnabled?: boolean }): boolean {
  if (provider === "gemini") return Boolean(secrets.geminiKey);
  if (provider === "claude") return Boolean(secrets.anthropicKey);
  if (provider === "chatgpt") return Boolean(secrets.openaiKey);
  if (provider === "gateway") return Boolean(secrets.gatewayKey);
  return Boolean(opts?.ollamaEnabled);
}

export function brainOrder(settings: BrainSettings, agentId?: string): BrainChoice[] {
  const models = settings.models;
  const override = agentId ? settings.agentOverrides?.[agentId] : undefined;
  const list: BrainChoice[] = [];
  const seen = new Set<string>();
  const add = (choice: BrainChoice) => {
    const key = `${choice.provider}:${choice.model}`;
    if (seen.has(key) || seen.has(`p:${choice.provider}`) && choice.provider !== "gateway") {
      // Keep a single entry per provider (except we still key by provider).
    }
    if (seen.has(`p:${choice.provider}`)) return;
    if (!choice.model.trim()) return;
    seen.add(`p:${choice.provider}`);
    list.push({ provider: choice.provider, model: choice.model.trim() });
  };
  if (override) add(override);
  add(settings.primary);
  for (const provider of settings.fallback) {
    add({ provider, model: models[provider] });
  }
  return list;
}

export function createProviderModel(choice: BrainChoice, ctx: BrainContext): LanguageModel {
  if (choice.provider === "gemini") {
    if (!ctx.secrets.geminiKey) throw new Error("No Gemini API key is set.");
    return createGoogle({ apiKey: ctx.secrets.geminiKey })(choice.model);
  }
  if (choice.provider === "claude") {
    if (!ctx.secrets.anthropicKey) throw new Error("No Claude API key is set.");
    return createAnthropic({ apiKey: ctx.secrets.anthropicKey })(choice.model);
  }
  if (choice.provider === "chatgpt") {
    if (!ctx.secrets.openaiKey) throw new Error("No ChatGPT API key is set.");
    return createOpenAI({ apiKey: ctx.secrets.openaiKey })(choice.model);
  }
  if (choice.provider === "gateway") {
    if (!ctx.secrets.gatewayKey) throw new Error("No AI Gateway API key is set.");
    return createGateway({ apiKey: ctx.secrets.gatewayKey })(choice.model);
  }
  if (choice.provider === "ollama") {
    const baseURL = ctx.ollamaBaseUrl || DEFAULT_OLLAMA_BASE_URL;
    const ollama = createOpenAI({
      name: "ollama",
      baseURL,
      apiKey: "ollama",
    });
    // Ollama speaks the OpenAI Chat Completions API, not the Responses API.
    return ollama.chat(choice.model);
  }
  throw new Error("Unknown brain provider.");
}

export type ResolvedBrain = {
  model: LanguageModel;
  provider: BrainProviderId;
  modelId: string;
  usedFallback: boolean;
  tried: Array<{ provider: BrainProviderId; model: string; ok: boolean; error?: string }>;
};

export async function getModelWithFallback(opts: {
  settings: BrainSettings;
  secrets: ResolvedBrainSecrets;
  agentId?: string;
  probe?: BrainDeps["probe"];
}): Promise<ResolvedBrain> {
  const ctx: BrainContext = {
    secrets: opts.secrets,
    ollamaBaseUrl: opts.settings.ollamaBaseUrl || DEFAULT_OLLAMA_BASE_URL,
  };
  const order = brainOrder(opts.settings, opts.agentId);
  const tried: ResolvedBrain["tried"] = [];
  const factory = deps.createModel || createProviderModel;
  for (const choice of order) {
    const ollamaEnabled = choice.provider === "ollama";
    if (!isProviderReady(choice.provider, opts.secrets, { ollamaEnabled })) {
      tried.push({ provider: choice.provider, model: choice.model, ok: false, error: "Not configured" });
      continue;
    }
    try {
      const model = await factory(choice, ctx);
      const probe = opts.probe || deps.probe;
      if (probe) await probe(model, choice);
      const intended = order[0];
      const usedFallback = choice.provider !== intended.provider || choice.model !== intended.model;
      tried.push({ provider: choice.provider, model: choice.model, ok: true });
      return {
        model,
        provider: choice.provider,
        modelId: choice.model,
        usedFallback,
        tried,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      tried.push({ provider: choice.provider, model: choice.model, ok: false, error: message });
    }
  }
  const detail = tried.map((item) => `${PROVIDER_LABELS[item.provider]}: ${item.error || "ok"}`).join("; ");
  throw new Error(detail ? `No brain could be reached. ${detail}` : "No brain could be reached. Add a key in Settings > Keys, or run a local Ollama model.");
}

export function anyBrainReady(settings: BrainSettings, secrets: ResolvedBrainSecrets, agentId?: string): boolean {
  if (secrets.geminiKey || secrets.anthropicKey || secrets.openaiKey || secrets.gatewayKey) return true;
  return brainOrder(settings, agentId)[0]?.provider === "ollama";
}
