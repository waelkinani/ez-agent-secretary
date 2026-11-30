import { requireOwner } from "@/lib/auth";
import { isNeedsOkTool } from "@/lib/approvals";
import { createSecretaryTools } from "@/lib/tools";
import { loadStore, updateStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await context.params;
  const body = (await req.json()) as { approved?: boolean };
  const approved = Boolean(body.approved);
  const current = await loadStore();
  const item = current.approvals.find((a) => a.id === id);
  if (!item) return Response.json({ error: "That approval was not found." }, { status: 404 });
  if (item.status !== "pending") {
    return Response.json({ error: "That item was already decided." }, { status: 409 });
  }

  let toolResult: unknown = null;
  if (approved && isNeedsOkTool(item.toolName)) {
    const tools = createSecretaryTools();
    const fn = tools[item.toolName];
    const input = item.input as never;
    toolResult = await fn.execute(input, {
      toolCallId: item.toolCallId || item.id,
      messages: [],
      abortSignal: new AbortController().signal,
    } as never);
  }

  const store = await updateStore((s) => {
    const next = s.approvals.find((a) => a.id === id);
    if (!next) return;
    next.status = approved ? "approved" : "denied";
    next.resolvedAt = new Date().toISOString();
  });

  return Response.json({
    ok: true,
    approval: store.approvals.find((a) => a.id === id),
    toolResult,
  });
}
