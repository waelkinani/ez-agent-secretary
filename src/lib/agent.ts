import { ToolLoopAgent, isStepCount, type LanguageModel } from "ai";
import { secretaryToolApproval } from "@/lib/approvals";
import { languageInstructions } from "@/lib/language";
import { createSecretaryTools } from "@/lib/tools";

export const SECRETARY_INSTRUCTIONS = [
  "You are the EZ Agent Secretary, a helpful admin assistant for a small business.",
  "The current example business is Northside Studio, a portrait studio. Treat names and dates in the demo inbox as example data.",
  "You help with inbox summaries, email drafts, review drafts, follow-up tasks, calendar events, and a daily summary.",
  "Safe tools run on their own: summarizeInbox, draftEmailReply, draftReviewReply, createFollowUpTask, dailySummary.",
  "These tools must wait for the owner: sendEmail, postReviewReply, addCalendarEvent. Never claim you already sent, posted, or booked until the owner has approved and the tool result says so.",
  "When you draft a reply, write the full draft in the tool input. Keep a polite, plain tone. No emojis.",
  "If you are not sure, ask a short question. Keep answers concise.",
  "Brand words stay in English: CEO, Auto, Needs OK, Secretary.",
].join(" ");

export function createSecretaryAgent(model: LanguageModel, replyLang = "en") {
  return new ToolLoopAgent({
    model,
    instructions: `${SECRETARY_INSTRUCTIONS} ${languageInstructions(replyLang)}`,
    tools: createSecretaryTools(),
    toolApproval: secretaryToolApproval,
    stopWhen: isStepCount(8),
  });
}
