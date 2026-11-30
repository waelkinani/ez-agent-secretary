/**
 * Optional Google connectors.
 *
 * This MVP ships with demo inbox, calendar, and review data so the Secretary
 * works with zero accounts. To connect a real Google account later, implement
 * these interfaces with OAuth (see docs/install.md) and swap them in
 * src/lib/integrations/index.ts. Do not put client secrets in source files.
 */

import type { CalendarProvider, MailProvider, ReviewProvider } from "@/lib/integrations/types";

export const googleMailStub: MailProvider = {
  id: "gmail",
  label: "Gmail (not connected)",
  async listInbox() {
    throw new Error("Gmail is not connected. Use demo mode or finish the OAuth steps in docs/install.md.");
  },
  async sendEmail() {
    throw new Error("Gmail is not connected. A send still requires your OK after you connect.");
  },
};

export const googleCalendarStub: CalendarProvider = {
  id: "google-calendar",
  label: "Google Calendar (not connected)",
  async listEvents() {
    throw new Error("Google Calendar is not connected. Use demo mode or finish the OAuth steps in docs/install.md.");
  },
  async addEvent() {
    throw new Error("Google Calendar is not connected. Adding an event still requires your OK after you connect.");
  },
};

export const googleReviewsStub: ReviewProvider = {
  id: "google-reviews",
  label: "Google reviews (not connected)",
  async listReviews() {
    throw new Error("Google reviews are not connected. Use demo mode or finish the OAuth steps in docs/install.md.");
  },
  async postReply() {
    throw new Error("Google reviews are not connected. Posting a reply still requires your OK after you connect.");
  },
};

export function googleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET);
}
