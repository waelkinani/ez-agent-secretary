import { requireOwner } from "@/lib/auth";
import { oauthConfigured } from "@/lib/app-secrets";
import { hasEncryptionKey } from "@/lib/crypto-secrets";
import { googleConnectionPublic } from "@/lib/google-oauth";
import { loadStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const store = await loadStore();
  const google = await googleConnectionPublic();
  return Response.json({
    google,
    oauthConfigured: await oauthConfigured(),
    hasEncryptionKey: hasEncryptionKey(),
    driveFolders: store.driveFolders || {},
  });
}
