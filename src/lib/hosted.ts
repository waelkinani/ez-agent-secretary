import { hasRedis } from "@/lib/storage";
import { hasEncryptionKey } from "@/lib/crypto-secrets";

export type SetupIssue = "owner-passcode" | "redis" | "encryption-key";

export function isHosted(): boolean {
  return Boolean(process.env.VERCEL);
}

export function hostedSetupIssues(): SetupIssue[] {
  if (!isHosted()) return [];
  const issues: SetupIssue[] = [];
  if (!process.env.OWNER_PASSCODE?.trim()) issues.push("owner-passcode");
  if (!hasRedis()) issues.push("redis");
  if (!hasEncryptionKey()) issues.push("encryption-key");
  return issues;
}

export function setupIssueLabel(issue: SetupIssue): { title: string; body: string } {
  if (issue === "owner-passcode") {
    return {
      title: "Owner passcode",
      body: "Set OWNER_PASSCODE in your Vercel project settings so only you can open this copy.",
    };
  }
  if (issue === "redis") {
    return {
      title: "Redis",
      body: "Add the Upstash for Redis integration (free tier is enough) so your data can be saved between visits.",
    };
  }
  return {
    title: "Encryption key",
    body: "Set ENCRYPTION_KEY to a long random value (64 hex characters is ideal). It protects stored account tokens and keys.",
  };
}
