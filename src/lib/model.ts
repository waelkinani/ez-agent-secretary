import { createGoogle } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

export const DEFAULT_MODEL_ID = "gemini-3.5-flash-lite";
export const GATEWAY_MODEL_ID = "google/gemini-3.5-flash-lite";

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

export function hasGatewayKey(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim());
}

export function hasLiveModel(): boolean {
  return hasGeminiKey() || hasGatewayKey();
}

/**
 * Prefer a direct Google Gemini key (free-tier friendly).
 * If only an AI Gateway key is present, use the Gateway model string.
 */
export function getSecretaryModel(): LanguageModel {
  if (hasGeminiKey()) {
    const google = createGoogle({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    return google(DEFAULT_MODEL_ID);
  }
  if (hasGatewayKey()) {
    // AI SDK 7 routes plain "provider/model" strings through the AI Gateway.
    return GATEWAY_MODEL_ID;
  }
  throw new Error(
    "No model key is set. Add GOOGLE_GENERATIVE_AI_API_KEY (free Gemini key) or AI_GATEWAY_API_KEY to .env.local. See docs/get-gemini-key.md.",
  );
}

export function modelSource(): "google" | "gateway" | "none" {
  if (hasGeminiKey()) return "google";
  if (hasGatewayKey()) return "gateway";
  return "none";
}
