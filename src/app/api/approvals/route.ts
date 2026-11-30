import { requireOwner } from "@/lib/auth";
import { loadStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const store = await loadStore();
  return Response.json({ approvals: store.approvals });
}
