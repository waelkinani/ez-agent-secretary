import { decryptString, encryptString, hasEncryptionKey } from "@/lib/crypto-secrets";
import { loadStore, updateStore } from "@/lib/storage";
import type { AppSecrets } from "@/lib/types";

export async function readAppSecrets(): Promise<AppSecrets> {
  if (!hasEncryptionKey()) return {};
  const store = await loadStore();
  if (!store.appSecretsEnc) return {};
  try {
    const parsed = JSON.parse(decryptString(store.appSecretsEnc)) as AppSecrets;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function writeAppSecrets(patch: AppSecrets): Promise<AppSecrets> {
  if (!hasEncryptionKey()) {
    throw new Error("ENCRYPTION_KEY is not set, so keys cannot be saved in the app yet.");
  }
  let next: AppSecrets = {};
  await updateStore((store) => {
    const current = store.appSecretsEnc ? (JSON.parse(decryptString(store.appSecretsEnc)) as AppSecrets) : {};
    next = { ...current };
    if (typeof patch.geminiKey === "string") {
      const value = patch.geminiKey.trim();
      if (value) next.geminiKey = value;
    }
    if (typeof patch.oauthClientId === "string") {
      const value = patch.oauthClientId.trim();
      if (value) next.oauthClientId = value;
    }
    if (typeof patch.oauthClientSecret === "string") {
      const value = patch.oauthClientSecret.trim();
      if (value) next.oauthClientSecret = value;
    }
    store.appSecretsEnc = encryptString(JSON.stringify(next));
  });
  return next;
}

export async function resolveGeminiKey(): Promise<string | undefined> {
  const stored = (await readAppSecrets()).geminiKey?.trim();
  if (stored) return stored;
  const fromEnv = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  return fromEnv || undefined;
}

export async function resolveOAuthClient(): Promise<{ clientId?: string; clientSecret?: string }> {
  const stored = await readAppSecrets();
  return {
    clientId: stored.oauthClientId?.trim() || process.env.GOOGLE_OAUTH_CLIENT_ID?.trim() || undefined,
    clientSecret: stored.oauthClientSecret?.trim() || process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim() || undefined,
  };
}

export async function oauthConfigured(): Promise<boolean> {
  const { clientId, clientSecret } = await resolveOAuthClient();
  return Boolean(clientId && clientSecret);
}

export function secretStatus(value: string | undefined): { set: boolean; hint?: string } {
  if (!value) return { set: false };
  const trimmed = value.trim();
  if (trimmed.length <= 4) return { set: true, hint: "Saved" };
  return { set: true, hint: `Saved, ends in ${trimmed.slice(-4)}` };
}
