import { isNeedsOkTool } from "@/lib/approvals";
import { updateStore } from "@/lib/storage";
import type { Approval } from "@/lib/types";

type LoosePart = {
  type?: string;
  approvalId?: string;
  toolCallId?: string;
  toolName?: string;
  input?: unknown;
  state?: string;
  isAutomatic?: boolean;
  reason?: string;
  approval?: { id?: string };
};

function titleFor(toolName: string): string {
  if (toolName === "sendEmail") return "Send an email";
  if (toolName === "postReviewReply") return "Post a review reply";
  if (toolName === "addCalendarEvent") return "Add a calendar event";
  return toolName;
}

function summaryFor(toolName: string, input: Record<string, unknown>): string {
  if (toolName === "sendEmail") {
    return `To: ${input.to ?? ""}. Subject: ${input.subject ?? ""}`;
  }
  if (toolName === "postReviewReply") {
    return `Review ${input.reviewId ?? ""}`;
  }
  if (toolName === "addCalendarEvent") {
    return `${input.title ?? ""} at ${input.when ?? ""}`;
  }
  return JSON.stringify(input);
}

export async function persistApprovalRequests(messages: Array<{ parts?: LoosePart[] }>): Promise<number> {
  const found: Approval[] = [];
  for (const message of messages) {
    for (const part of message.parts || []) {
      const type = part.type || "";
      const toolName = part.toolName || (type.startsWith("tool-") ? type.slice(5) : "");
      const isRequest =
        type === "tool-approval-request" ||
        part.state === "approval-requested" ||
        part.state === "needs-approval";
      if (!isRequest) continue;
      if (part.isAutomatic) continue;
      if (toolName && !isNeedsOkTool(toolName) && type !== "tool-approval-request") continue;
      const input = (part.input && typeof part.input === "object" ? part.input : {}) as Record<string, unknown>;
      const name = isNeedsOkTool(toolName) ? toolName : toolName || "sendEmail";
      if (!isNeedsOkTool(name)) continue;
      found.push({
        id: part.approvalId || part.approval?.id || part.toolCallId || `appr-${Date.now()}`,
        toolName: name,
        title: titleFor(name),
        summary: summaryFor(name, input),
        draft: typeof input.body === "string" ? input.body : undefined,
        input,
        status: "pending",
        createdAt: new Date().toISOString(),
        approvalId: part.approvalId || part.approval?.id,
        toolCallId: part.toolCallId,
      });
    }
  }
  if (!found.length) return 0;
  await updateStore((store) => {
    for (const item of found) {
      const exists = store.approvals.some(
        (a) =>
          a.status === "pending" &&
          ((item.approvalId && a.approvalId === item.approvalId) || a.id === item.id),
      );
      if (!exists) store.approvals.unshift(item);
    }
  });
  return found.length;
}
