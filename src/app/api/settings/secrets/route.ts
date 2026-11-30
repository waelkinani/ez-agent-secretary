import { requireOwner } from "@/lib/auth";
import { oauthConfigured, readAppSecrets, secretStatus, writeAppSecrets } from "@/lib/app-secrets";
import { hasEncryptionKey } from "@/lib/crypto-secrets";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const stored = await readAppSecrets();
  const envGemini = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const envClient = process.env.GOOGLE_OAUTH_CLIENT_ID?.trim();
  return Response.json({
    hasEncryptionKey: hasEncryptionKey(),
    oauthConfigured: await oauthConfigured(),
    gemini: secretStatus(stored.geminiKey || envGemini),
    oauthClientId: secretStatus(stored.oauthClientId || envClient),
    oauthClientSecret: secretStatus(stored.oauthClientSecret || process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim()),
    source: {
      gemini: stored.geminiKey ? "app" : envGemini ? "env" : "none",
      oauth: stored.oauthClientId || stored.oauthClientSecret ? "app" : envClient ? "env" : "none",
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
  const body = (await req.json()) as { geminiKey?: string; oauthClientId?: string; oauthClientSecret?: string };
  await writeAppSecrets({
    geminiKey: body.geminiKey,
    oauthClientId: body.oauthClientId,
    oauthClientSecret: body.oauthClientSecret,
  });
  return GET();
}
