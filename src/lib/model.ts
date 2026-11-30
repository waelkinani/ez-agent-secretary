import type { LanguageModel } from "ai";
import { resolveBrainSecrets } from "@/lib/app-secrets";
import { anyBrainReady, DEFAULT_OLLAMA_BASE_URL, getModelWithFallback, normalizeBrainSettings, type ResolvedBrain } from "@/lib/brain";
import { loadStore } from "@/lib/storage";
import type { BrainProviderId } from "@/lib/types";

export const DEFAULT_MODEL_ID = "gemini-3.5-flash-lite";
export const GATEWAY_MODEL_ID = "google/gemini-3.5-flash-lite";

export type ModelSource = BrainProviderId | "google" | "none";

export function hasGeminiKeyEnv(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

export function hasGatewayKey(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim());
}

/** Sync check of env keys only. Prefer hasLiveModelAsync when the store may hold a key. */
export function hasLiveModel(): boolean {
  return Boolean(
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
      process.env.ANTHROPIC_API_KEY?.trim() ||
      process.env.OPENAI_API_KEY?.trim() ||
      process.env.AI_GATEWAY_API_KEY?.trim(),
  );
}

export async function loadBrainContext() {
  const store = await loadStore();
  const settings = normalizeBrainSettings(store.brain);
  const envOllama = process.env.OLLAMA_BASE_URL?.trim();
  if (envOllama && settings.ollamaBaseUrl === DEFAULT_OLLAMA_BASE_URL) {
    settings.ollamaBaseUrl = envOllama.endsWith("/v1") ? envOllama : envOllama.replace(/\/$/, "") + "/v1";
  }
  const envModel = process.env.OLLAMA_MODEL?.trim();
  if (envModel && settings.models.ollama === "llama3.2") {
    settings.models.ollama = envModel;
    if (settings.primary.provider === "ollama") settings.primary.model = envModel;
  }
  const secrets = await resolveBrainSecrets();
  return { settings, secrets };
}

export async function hasLiveModelAsync(agentId?: string): Promise<boolean> {
  const { settings, secrets } = await loadBrainContext();
  return anyBrainReady(settings, secrets, agentId);
}

export async function getLiveBrain(agentId = "secretary"): Promise<ResolvedBrain> {
  const { settings, secrets } = await loadBrainContext();
  return getModelWithFallback({ settings, secrets, agentId });
}

export async function getSecretaryModel(agentId = "secretary"): Promise<LanguageModel> {
  return (await getLiveBrain(agentId)).model;
}

export async function modelSourceAsync(): Promise<ModelSource> {
  const { settings, secrets } = await loadBrainContext();
  if (!anyBrainReady(settings, secrets)) return "none";
  if (settings.primary.provider === "gemini") return "google";
  return settings.primary.provider;
}

export function modelSource(): ModelSource {
  if (hasGeminiKeyEnv()) return "google";
  if (process.env.ANTHROPIC_API_KEY?.trim()) return "claude";
  if (process.env.OPENAI_API_KEY?.trim()) return "chatgpt";
  if (hasGatewayKey()) return "gateway";
  return "none";
}

export const hasGeminiKey = hasGeminiKeyEnv;

