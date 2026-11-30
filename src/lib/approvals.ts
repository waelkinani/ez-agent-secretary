/** Tools that may run on their own (safe reads, drafts, and internal tasks). */
export const AUTO_TOOLS = [
  "summarizeInbox",
  "draftEmailReply",
  "draftReviewReply",
  "createFollowUpTask",
  "dailySummary",
] as const;

/** Tools that send, post, or write to a calendar. They never run without an OK. */
export const NEEDS_OK_TOOLS = [
  "sendEmail",
  "postReviewReply",
  "addCalendarEvent",
] as const;

export type AutoTool = (typeof AUTO_TOOLS)[number];
export type NeedsOkTool = (typeof NEEDS_OK_TOOLS)[number];
export type SecretaryTool = AutoTool | NeedsOkTool;

export function isNeedsOkTool(name: string): name is NeedsOkTool {
  return (NEEDS_OK_TOOLS as readonly string[]).includes(name);
}

export function isAutoTool(name: string): name is AutoTool {
  return (AUTO_TOOLS as readonly string[]).includes(name);
}

/** AI SDK 7 toolApproval map. Needs OK tools pause until the owner approves. */
export const secretaryToolApproval = {
  sendEmail: "user-approval" as const,
  postReviewReply: "user-approval" as const,
  addCalendarEvent: "user-approval" as const,
};
