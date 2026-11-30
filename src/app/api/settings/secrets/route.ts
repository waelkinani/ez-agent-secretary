import { requireOwner } from "@/lib/auth";
import { oauthConfigured, readAppSecrets, resolveBrainSecrets, secretStatus, writeAppSecrets } from "@/lib/app-secrets";
import { hasEncryptionKey } from "@/lib/crypto-secrets";

export const dynamic = "force-dynamic";

function sourceOf(stored?: string, env?: string): "app" | "env" | "none" {
  if (stored?.trim()) return "app";
  if (env?.trim()) return "env";
  return "none";
}

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const stored = await readAppSecrets();
  const resolved = await resolveBrainSecrets();
  return Response.json({
    hasEncryptionKey: hasEncryptionKey(),
    oauthConfigured: await oauthConfigured(),
    gemini: secretStatus(resolved.geminiKey),
    anthropic: secretStatus(resolved.anthropicKey),
    openai: secretStatus(resolved.openaiKey),
    gateway: secretStatus(resolved.gatewayKey),
    oauthClientId: secretStatus(stored.oauthClientId || process.env.GOOGLE_OAUTH_CLIENT_ID?.trim()),
    oauthClientSecret: secretStatus(stored.oauthClientSecret || process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim()),
    source: {
      gemini: sourceOf(stored.geminiKey, process.env.GOOGLE_GENERATIVE_AI_API_KEY),
      anthropic: sourceOf(stored.anthropicKey, process.env.ANTHROPIC_API_KEY),
      openai: sourceOf(stored.openaiKey, process.env.OPENAI_API_KEY),
      gateway: sourceOf(stored.gatewayKey, process.env.AI_GATEWAY_API_KEY),
      oauth: stored.oauthClientId || stored.oauthClientSecret ? "app" : process.env.GOOGLE_OAUTH_CLIENT_ID?.trim() ? "env" : "none",
    },
  });
}

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  if (!hasEncryptionKey()) {
    return Response.json(
      { error: "ENCRYPTION_KEY is not set. Run npm run setup locally, or add it in Vercel project settings." },
      { status: 400 },
    );
  }
  const body = (await req.json()) as {
    geminiKey?: string;
    anthropicKey?: string;
    openaiKey?: string;
    gatewayKey?: string;
    oauthClientId?: string;
    oauthClientSecret?: string;
  };
  await writeAppSecrets({
    geminiKey: body.geminiKey,
    anthropicKey: body.anthropicKey,
    openaiKey: body.openaiKey,
    gatewayKey: body.gatewayKey,
    oauthClientId: body.oauthClientId,
    oauthClientSecret: body.oauthClientSecret,
  });
  return GET();
}
