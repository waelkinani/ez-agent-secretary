import { detectReplyLanguage, hasArabic } from "@/lib/language";
import { createSecretaryTools } from "@/lib/tools";
import { updateStore } from "@/lib/storage";
import type { Approval } from "@/lib/types";

type DemoResult = {
  text: string;
  toolName?: string;
  output?: unknown;
};

function lastUserText(messages: Array<{ role?: string; parts?: Array<{ type?: string; text?: string }>; content?: string }>): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    if (typeof m.content === "string" && m.content.trim()) return m.content;
    const text = (m.parts || [])
      .filter((p) => p.type === "text" && p.text)
      .map((p) => p.text)
      .join("\n");
    if (text.trim()) return text;
  }
  return "";
}


async function asResult<T>(value: T | AsyncIterable<T> | PromiseLike<T | AsyncIterable<T>>): Promise<T> {
  const resolved = await value;
  if (resolved && typeof resolved === "object" && Symbol.asyncIterator in (resolved as object)) {
    throw new Error("Tool returned a stream; expected a single result.");
  }
  return resolved as T;
}

async function queueSendApproval(input: { to: string; subject: string; body: string }): Promise<void> {
  const approval: Approval = {
    id: `appr-${Math.random().toString(36).slice(2, 9)}`,
    toolName: "sendEmail",
    title: "Send an email",
    summary: `To: ${input.to}. Subject: ${input.subject}`,
    draft: input.body,
    input,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await updateStore((s) => {
    s.approvals.unshift(approval);
  });
}

/**
 * Keyword demo assistant used when no Gemini or Gateway key is set.
 * Safe tools still run. Send/post/calendar writes become Needs OK items
 * and do not execute.
 */
export async function demoSecretaryReply(
  messages: Array<{ role?: string; parts?: Array<{ type?: string; text?: string }>; content?: string }>,
  appLang = "en",
): Promise<DemoResult> {
  const text = lastUserText(messages);
  const lang = detectReplyLanguage(text, appLang);
  const ar = lang === "ar" || hasArabic(text);
  const tools = createSecretaryTools();
  const lower = text.toLowerCase();

  if (/inbox|mail|بريد|صندوق|ملخص اليوم|daily summary|today/i.test(lower) && /summar|ملخص|brief|today|اليوم|inbox|بريد/i.test(lower)) {
    if (/daily|today|اليوم|ملخص اليوم/i.test(lower)) {
      const output = await asResult(tools.dailySummary.execute({ note: text }, { toolCallId: "demo-daily", messages: [], abortSignal: new AbortController().signal } as never));
      const en = `Here is today's briefing (example, demo mode). Unread mail: ${output.unreadMail}. Open tasks: ${output.openTasks}. Waiting for your OK: ${output.pendingApprovals}.`;
      const arabic = `هذا ملخص اليوم (مثال، وضع التجربة). بريد غير مقروء: ${output.unreadMail}. مهام مفتوحة: ${output.openTasks}. بانتظار موافقتك: ${output.pendingApprovals}.`;
      return { text: ar ? arabic : en, toolName: "dailySummary", output };
    }
    const output = await asResult(tools.summarizeInbox.execute({ limit: 5 }, { toolCallId: "demo-inbox", messages: [], abortSignal: new AbortController().signal } as never));
    const en = `I read the demo inbox. ${output.unread} unread of ${output.total} messages. The newest is from ${output.messages[0]?.from ?? "no one"}: ${output.messages[0]?.subject ?? ""}.`;
    const arabic = `قرأت صندوق البريد التجريبي. ${output.unread} غير مقروء من أصل ${output.total}. أحدث رسالة من ${output.messages[0]?.from ?? ""}: ${output.messages[0]?.subject ?? ""}.`;
    return { text: ar ? arabic : en, toolName: "summarizeInbox", output };
  }

  if (/send|أرسل|ارسال|إرسال/.test(lower) && /alex|ريفيرا|rivera|email|بريد|رسالة/i.test(lower)) {
    const draft =
      "Hi Alex, Saturday morning is open from 10 to 12. I can hold 10:30 if that works for you. (example)";
    await queueSendApproval({
      to: "Alex Rivera (example)",
      subject: "Re: Saturday morning portrait?",
      body: draft,
    });
    const en =
      "I prepared a send to Alex Rivera (example). It is waiting in Approvals. I will not send it until you tap Approve.";
    const arabic =
      "جهزت رسالة لإرسالها إلى Alex Rivera (مثال). هي بانتظار موافقتك في الموافقات. لن أرسلها حتى تضغط موافقة.";
    return { text: ar ? arabic : en, toolName: "sendEmail" };
  }

  if (/draft|رد|اكتب|reply/i.test(lower)) {
    const output = await asResult(tools.draftEmailReply.execute(
      {
        to: "Alex Rivera (example)",
        subject: "Re: Saturday morning portrait?",
        body: "Hi Alex, Saturday morning is open from 10 to 12. I can hold 10:30 if that works for you. (example)",
      },
      { toolCallId: "demo-draft", messages: [], abortSignal: new AbortController().signal } as never,
    ));
    const en = `I drafted a reply to ${output.to}. It is a draft only. Sending still needs your OK.`;
    const arabic = `كتبت مسودة رد إلى ${output.to}. هذه مسودة فقط. الإرسال ما زال يحتاج موافقتك.`;
    return { text: ar ? arabic : en, toolName: "draftEmailReply", output };
  }

  if (/follow|task|مهمة|متابعة|تذكير/i.test(lower)) {
    const title = text.replace(/^please\s+/i, "").slice(0, 80) || "Follow up (example)";
    const output = await asResult(tools.createFollowUpTask.execute(
      { title: title.slice(0, 80), sub: "Added from chat (example)" },
      { toolCallId: "demo-task", messages: [], abortSignal: new AbortController().signal } as never,
    ));
    const en = `I added a follow-up task: "${output.title}". It is tagged Auto.`;
    const arabic = `أضفت مهمة متابعة: "${output.title}". علامتها Auto.`;
    return { text: ar ? arabic : en, toolName: "createFollowUpTask", output };
  }

  if (ar) {
    return {
      text: "أنا السكرتير في وضع التجربة. يمكنني تلخيص البريد، وكتابة مسودة، وإضافة مهمة. الإرسال ينتظر موافقتك. أضف مفتاح Gemini في ملف .env.local للردود الحقيقية.",
    };
  }
  return {
    text: "I am the Secretary in demo mode. I can summarize the inbox, draft a reply, or add a follow-up task. Sending waits for your OK. Add a Gemini key in .env.local for live replies.",
  };
}

/** Turn a demo reply into a UI message stream body the useChat hook can read. */
export function demoUiStream(text: string): Response {
  const chunks = [
    `data: ${JSON.stringify({ type: "start", messageId: "demo-msg" })}\n\n`,
    `data: ${JSON.stringify({ type: "text-start", id: "text-1" })}\n\n`,
    `data: ${JSON.stringify({ type: "text-delta", id: "text-1", delta: text })}\n\n`,
    `data: ${JSON.stringify({ type: "text-end", id: "text-1" })}\n\n`,
    `data: ${JSON.stringify({ type: "finish" })}\n\n`,
    `data: [DONE]\n\n`,
  ];
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "x-vercel-ai-ui-message-stream": "v1",
    },
  });
}
