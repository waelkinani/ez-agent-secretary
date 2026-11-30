import { requireOwner } from "@/lib/auth";
import { loadStore, updateStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const store = await loadStore();
  return Response.json({ tasks: store.tasks });
}

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as { title?: string; sub?: string };
  const title = (body.title || "").trim();
  if (!title) return Response.json({ error: "Add a task title." }, { status: 400 });
  const store = await updateStore((s) => {
    s.tasks.unshift({
      id: `task-${Math.random().toString(36).slice(2, 9)}`,
      title,
      sub: (body.sub || "Added by you (example)").trim(),
      tag: "auto",
      lit: 0,
      kind: "follow-up",
      done: false,
      waiting: false,
      createdAt: new Date().toISOString(),
    });
  });
  return Response.json({ tasks: store.tasks });
}
