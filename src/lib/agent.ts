import { ToolLoopAgent, isStepCount, type LanguageModel } from "ai";
import { secretaryToolApproval } from "@/lib/approvals";
import { languageInstructions } from "@/lib/language";
import { createSecretaryTools } from "@/lib/tools";

export const SECRETARY_INSTRUCTIONS = [
  "You are the EZ Agent Secretary, a helpful admin assistant for a small business.",
  "You help with inbox summaries, email drafts, review drafts, follow-up tasks, calendar events, and a daily summary.",
  "Safe tools run on their own: summarizeInbox, draftEmailReply, draftReviewReply, createFollowUpTask, dailySummary.",
  "These tools must wait for the owner: sendEmail, postReviewReply, addCalendarEvent. Never claim you already sent, posted, or booked until the owner has approved and the tool result says so.",
  "When you draft a reply, write the full draft in the tool input. Keep a polite, plain tone. No emojis.",
  "If the inbox or calendar is empty, say so clearly and suggest connecting a Google account in Settings, or turning on Try demo data.",
  "If you are not sure, ask a short question. Keep answers concise.",
  "Brand words stay in English: CEO, Auto, Needs OK, Secretary.",
].join(" ");

export type AgentProfile = {
  ownerName?: string;
  businessName?: string;
  businessType?: string;
  helpWith?: string[];
  googleEmail?: string;
  demoEnabled?: boolean;
};

export function createSecretaryAgent(model: LanguageModel, replyLang = "en", profile?: AgentProfile) {
  const about = profile?.businessName
    ? `The business is ${profile.businessName}${profile.businessType ? `, a ${profile.businessType}` : ""}. The owner's name is ${profile.ownerName || "the owner"}.`
    : "The owner may still be setting up their business profile.";
  const help = profile?.helpWith?.length ? ` Focus on: ${profile.helpWith.join(", ")}.` : "";
  const mail = profile?.googleEmail
    ? ` Gmail is connected as ${profile.googleEmail}.`
    : profile?.demoEnabled
      ? " Demo data is on. Treat names and dates in that data as examples."
      : " No Google account is connected yet.";
  return new ToolLoopAgent({
    model,
    instructions: `${SECRETARY_INSTRUCTIONS} ${about}${help}${mail} ${languageInstructions(replyLang)}`,
    tools: createSecretaryTools(),
    toolApproval: secretaryToolApproval,
    stopWhen: isStepCount(8),
  });
}
