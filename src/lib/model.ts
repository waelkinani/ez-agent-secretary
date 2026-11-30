import { createGoogle } from "@ai-sdk/google";
import type { LanguageModel } from "ai";
import { resolveGeminiKey } from "@/lib/app-secrets";

export const DEFAULT_MODEL_ID = "gemini-3.5-flash-lite";
export const GATEWAY_MODEL_ID = "google/gemini-3.5-flash-lite";

export function hasGeminiKeyEnv(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

export function hasGatewayKey(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim());
}

/** Sync check of env keys only. Prefer hasLiveModelAsync when the store may hold a key. */
export function hasLiveModel(): boolean {
  return hasGeminiKeyEnv() || hasGatewayKey();
}

export async function hasLiveModelAsync(): Promise<boolean> {
  if (await resolveGeminiKey()) return true;
  return hasGatewayKey();
}

export async function getSecretaryModel(): Promise<LanguageModel> {
  const gemini = await resolveGeminiKey();
  if (gemini) {
    const google = createGoogle({ apiKey: gemini });
    return google(DEFAULT_MODEL_ID);
  }
  if (hasGatewayKey()) {
    return GATEWAY_MODEL_ID;
  }
  throw new Error(
    "No model key is set. Add a Gemini key in Settings, or set GOOGLE_GENERATIVE_AI_API_KEY in .env.local. See docs/get-gemini-key.md.",
  );
}

export async function modelSourceAsync(): Promise<"google" | "gateway" | "none"> {
  if (await resolveGeminiKey()) return "google";
  if (hasGatewayKey()) return "gateway";
  return "none";
}

export function modelSource(): "google" | "gateway" | "none" {
  if (hasGeminiKeyEnv()) return "google";
  if (hasGatewayKey()) return "gateway";
  return "none";
}

export const hasGeminiKey = hasGeminiKeyEnv;
