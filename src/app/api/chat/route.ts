import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { createSecretaryAgent } from "@/lib/agent";
import { requireOwner } from "@/lib/auth";
import { demoSecretaryReply, demoUiStream } from "@/lib/demo-chat";
import { detectReplyLanguage } from "@/lib/language";
import { getSecretaryModel, hasLiveModel } from "@/lib/model";
import { persistApprovalRequests } from "@/lib/persist-approvals";

export const dynamic = "force-dynamic";

function lastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    const text = (m.parts || [])
      .map((p) => (p.type === "text" ? p.text : ""))
      .join("\n");
    if (text.trim()) return text;
  }
  return "";
}

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;

  const body = (await req.json()) as { messages?: UIMessage[]; lang?: string };
  const messages = body.messages ?? [];
  const replyLang = detectReplyLanguage(lastUserText(messages), body.lang || "en");

  if (!hasLiveModel()) {
    const demo = await demoSecretaryReply(messages, body.lang || "en");
    return demoUiStream(demo.text);
  }

  const agent = createSecretaryAgent(getSecretaryModel(), replyLang);
  const result = await agent.stream({
    messages: await convertToModelMessages(messages),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      onEnd: async ({ messages: next }) => {
        await persistApprovalRequests(next);
      },
    }),
  });
}
