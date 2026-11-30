import { ToolLoopAgent } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it } from "vitest";
import { secretaryToolApproval } from "@/lib/approvals";
import { isNeedsOkTool, isAutoTool } from "@/lib/approvals";
import { resetMemoryStore } from "@/lib/storage";
import { createSecretaryTools } from "@/lib/tools";
import { seedStore } from "@/lib/demo-data";
import { textResult, toolCallResult } from "./helpers";

describe("approval gating", () => {
  beforeEach(() => {
    resetMemoryStore(seedStore());
  });

  it("marks send, post, and calendar tools as Needs OK, and drafts as Auto", () => {
    expect(isNeedsOkTool("sendEmail")).toBe(true);
    expect(isNeedsOkTool("postReviewReply")).toBe(true);
    expect(isNeedsOkTool("addCalendarEvent")).toBe(true);
    expect(isNeedsOkTool("summarizeInbox")).toBe(false);
    expect(isAutoTool("draftEmailReply")).toBe(true);
    expect(isAutoTool("dailySummary")).toBe(true);
  });

  it("does not execute sendEmail until the owner approves", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallResult("sendEmail", {
          to: "Alex Rivera (example)",
          subject: "Re: Saturday morning portrait?",
          body: "Hi Alex, Saturday is open. (example)",
        }),
        textResult("The send is waiting for your OK."),
      ],
    });

    const tools = createSecretaryTools();
    const before = await (await import("@/lib/storage")).loadStore();
    const sentBefore = before.sentMail.length;

    const agent = new ToolLoopAgent({
      model,
      instructions: "You are a secretary test double.",
      tools,
      toolApproval: secretaryToolApproval,
    });

    const result = await agent.generate({
      prompt: "Send the Saturday reply to Alex Rivera now.",
    });

    expect((await (await import("@/lib/storage")).loadStore()).sentMail.length).toBe(sentBefore);
    const requests = result.content.filter((part) => part.type === "tool-approval-request");
    expect(requests.length).toBeGreaterThan(0);
    const request = requests[0];
    if (request.type !== "tool-approval-request") throw new Error("expected approval request");
    expect(request.isAutomatic).not.toBe(true);

    const approvals = [
      {
        type: "tool-approval-response" as const,
        approvalId: request.approvalId,
        approved: true,
      },
    ];

    const approved = await agent.generate({
      messages: [
        { role: "user", content: "Send the Saturday reply to Alex Rivera now." },
        ...result.responseMessages,
        { role: "tool", content: approvals },
      ],
    });

    expect((await (await import("@/lib/storage")).loadStore()).sentMail.length).toBe(sentBefore + 1);
    expect(approved.text).toMatch(/OK|sent|demo/i);
  });
});
