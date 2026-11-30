import { requireOwner } from "@/lib/auth";
import { loadStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const store = await loadStore();
  return Response.json({
    businessName: store.businessName,
    businessHours: store.businessHours,
    inbox: store.inbox,
    reviews: store.reviews,
    calendar: store.calendar,
    sentMail: store.sentMail,
    lang: store.lang,
    customLangs: store.customLangs,
  });
}

export async function PATCH(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as { lang?: string; customLangs?: unknown };
  const { updateStore } = await import("@/lib/storage");
  const store = await updateStore((s) => {
    if (typeof body.lang === "string" && body.lang.trim()) s.lang = body.lang.trim();
    if (Array.isArray(body.customLangs)) {
      s.customLangs = body.customLangs as typeof s.customLangs;
    }
  });
  return Response.json({ lang: store.lang, customLangs: store.customLangs });
}
