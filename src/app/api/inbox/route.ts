import { requireOwner } from "@/lib/auth";
import { oauthConfigured } from "@/lib/app-secrets";
import { hasEncryptionKey } from "@/lib/crypto-secrets";
import { googleConnectionPublic } from "@/lib/google-oauth";
import { getCalendarProvider, getMailProvider } from "@/lib/integrations";
import { loadStore, publicStore, updateStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const store = await loadStore();
  let inbox = store.inbox;
  let calendar = store.calendar;
  try {
    inbox = await (await getMailProvider()).listInbox();
  } catch (err) {
    console.warn("Inbox provider failed; using stored inbox.", err);
  }
  try {
    calendar = await (await getCalendarProvider()).listEvents();
  } catch (err) {
    console.warn("Calendar provider failed; using stored calendar.", err);
  }
  return Response.json({
    ...publicStore(store),
    inbox,
    calendar,
    google: await googleConnectionPublic(),
    oauthConfigured: await oauthConfigured(),
    hasEncryptionKey: hasEncryptionKey(),
  });
}

export async function PATCH(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as { lang?: string; customLangs?: unknown };
  const store = await updateStore((s) => {
    if (typeof body.lang === "string" && body.lang.trim()) s.lang = body.lang.trim();
    if (Array.isArray(body.customLangs)) {
      s.customLangs = body.customLangs as typeof s.customLangs;
    }
  });
  return Response.json({ lang: store.lang, customLangs: store.customLangs });
}
