import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/** True when ENCRYPTION_KEY is set in the environment (not from the store). */
export function hasEncryptionKey(): boolean {
  return Boolean(process.env.ENCRYPTION_KEY && process.env.ENCRYPTION_KEY.trim());
}

/**
 * Accept a 64-character hex string, a 32-byte base64 string, or any other
 * passphrase (hashed to 32 bytes with SHA-256).
 */
export function encryptionKeyBuffer(): Buffer {
  const raw = (process.env.ENCRYPTION_KEY || "").trim();
  if (!raw) {
    throw new Error("ENCRYPTION_KEY is not set. Run npm run setup, or add it in your host env vars.");
  }
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  const asB64 = Buffer.from(raw, "base64");
  if (asB64.length === 32) return asB64;
  return createHash("sha256").update(raw).digest();
}

export function encryptString(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKeyBuffer(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1.${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}

export function decryptString(payload: string): string {
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted payload.");
  }
  const [, ivb, tagb, data] = parts;
  const decipher = createDecipheriv("aes-256-gcm", encryptionKeyBuffer(), Buffer.from(ivb, "base64url"));
  decipher.setAuthTag(Buffer.from(tagb, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

export function generateEncryptionKeyHex(): string {
  return randomBytes(32).toString("hex");
}
