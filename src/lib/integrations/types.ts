import type { CalendarEvent, InboxItem, ReviewItem, SentMail } from "@/lib/types";

export type MailProvider = {
  id: "demo" | "gmail";
  label: string;
  listInbox(): Promise<InboxItem[]>;
  sendEmail(input: { to: string; subject: string; body: string }): Promise<SentMail>;
  createDraft?(input: { to: string; subject: string; body: string }): Promise<{ id: string; demo: boolean }>;
};

export type CalendarProvider = {
  id: "demo" | "google-calendar";
  label: string;
  listEvents(): Promise<CalendarEvent[]>;
  addEvent(input: { title: string; when: string; where?: string; notes?: string }): Promise<CalendarEvent>;
};

export type ReviewProvider = {
  id: "demo" | "google-reviews";
  label: string;
  listReviews(): Promise<ReviewItem[]>;
  postReply(input: { reviewId: string; body: string }): Promise<{ ok: boolean; demo: boolean }>;
};

export type DriveProvider = {
  id: "demo" | "google-drive";
  label: string;
  ensureAgentFolders(): Promise<{ allAgents?: string; secretary?: string }>;
};
