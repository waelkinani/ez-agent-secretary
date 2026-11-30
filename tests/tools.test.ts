import { ToolLoopAgent } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it } from "vitest";
import { createSecretaryAgent } from "@/lib/agent";
import { loadStore, resetMemoryStore } from "@/lib/storage";
import { seedStore } from "@/lib/demo-data";
import { demoSecretaryReply } from "@/lib/demo-chat";
import { textResult, toolCallResult } from "./helpers";

describe("secretary tools", () => {
  beforeEach(() => {
    resetMemoryStore(seedStore());
  });

  it("runs summarizeInbox automatically through ToolLoopAgent", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallResult("summarizeInbox", { limit: 5 }),
        textResult("The inbox has unread example messages."),
      ],
    });
    const agent = createSecretaryAgent(model, "en");
    const result = await agent.generate({ prompt: "Please summarize the inbox." });
    expect(result.text).toMatch(/inbox/i);
    const store = await loadStore();
    expect(store.inbox.length).toBeGreaterThan(0);
  });

  it("creates a follow-up task with the Auto tool", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallResult("createFollowUpTask", {
          title: "Call Sam Ortiz about the gallery",
          sub: "Follow up (example)",
        }),
        textResult("I added the follow-up task."),
      ],
    });
    const agent = createSecretaryAgent(model, "en");
    const result = await agent.generate({ prompt: "Add a follow-up to call Sam Ortiz." });
    expect(result.text).toMatch(/follow-up/i);
    const store = await loadStore();
    expect(store.tasks.some((task) => /Sam Ortiz/.test(task.title))).toBe(true);
  });
});

describe("demo chat without a model key", () => {
  beforeEach(() => {
    resetMemoryStore(seedStore());
  });

  it("replies in Arabic and can summarize", async () => {
    const arabic = await demoSecretaryReply(
      [{ role: "user", content: "ممكن ملخص اليوم؟" }],
      "en",
    );
    expect(arabic.text).toMatch(/ملخص|بريد/);
    expect(arabic.toolName).toBe("dailySummary");

    const inbox = await demoSecretaryReply(
      [{ role: "user", content: "Please summarize the inbox." }],
      "en",
    );
    expect(inbox.toolName).toBe("summarizeInbox");
    expect(inbox.text).toMatch(/inbox|unread/i);
  });

  it("queues a send as Needs OK and does not send it", async () => {
    const before = await loadStore();
    const sentBefore = before.sentMail.length;
    const reply = await demoSecretaryReply(
      [{ role: "user", content: "Please send the Saturday email to Alex Rivera now." }],
      "en",
    );
    expect(reply.toolName).toBe("sendEmail");
    expect(reply.text).toMatch(/Approvals|will not send/i);
    const after = await loadStore();
    expect(after.sentMail.length).toBe(sentBefore);
    expect(after.approvals.some((a) => a.status === "pending" && a.toolName === "sendEmail")).toBe(true);
  });
});
