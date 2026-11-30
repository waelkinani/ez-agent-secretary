import { requireOwner } from "@/lib/auth";
import { applyDemoData, clearDemoData } from "@/lib/demo-data";
import { publicStore, updateStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as { enabled?: boolean; clear?: boolean };
  const store = await updateStore((s) => {
    if (body.clear || body.enabled === false) {
      clearDemoData(s);
      return;
    }
    if (body.enabled) applyDemoData(s);
  });
  return Response.json({ ok: true, ...publicStore(store) });
}
