import { requireOwner } from "@/lib/auth";
import { HELP_TOPICS } from "@/lib/demo-data";
import { publicStore, updateStore } from "@/lib/storage";
import type { HelpTopic } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as {
    ownerName?: string;
    businessName?: string;
    businessType?: string;
    helpWith?: string[];
    lang?: string;
    completed?: boolean;
  };
  const store = await updateStore((s) => {
    if (typeof body.ownerName === "string") s.ownerName = body.ownerName.trim();
    if (typeof body.businessName === "string") s.businessName = body.businessName.trim();
    if (typeof body.businessType === "string") s.businessType = body.businessType.trim();
    if (Array.isArray(body.helpWith)) {
      s.helpWith = body.helpWith.filter((item): item is HelpTopic => HELP_TOPICS.includes(item as HelpTopic));
    }
    if (typeof body.lang === "string" && body.lang.trim()) s.lang = body.lang.trim();
    if (body.completed) s.onboardingCompleted = true;
  });
  return Response.json({ ok: true, ...publicStore(store) });
}
