import { requireOwner } from "@/lib/auth";
import { clearGoogleTokens } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export async function POST() {
  const denied = await requireOwner();
  if (denied) return denied;
  await clearGoogleTokens();
  return Response.json({ ok: true, connected: false });
}
