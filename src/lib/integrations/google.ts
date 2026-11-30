/**
 * Live Google connectors. Tokens stay encrypted in the server store.
 * Sending mail and creating calendar events still go through Needs OK tools.
 */

import { googleJson } from "@/lib/google-http";
import { getValidAccessToken, isGoogleConnected } from "@/lib/google-oauth";
import { loadStore, updateStore } from "@/lib/storage";
import type { CalendarProvider, DriveProvider, MailProvider, ReviewProvider } from "@/lib/integrations/types";
import type { CalendarEvent, InboxItem, SentMail } from "@/lib/types";

function id(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

async function bearer(): Promise<string> {
  const tokens = await getValidAccessToken();
  if (!tokens) throw new Error("Google is not connected.");
  return tokens.accessToken;
}

function rfc2822({ to, subject, body }: { to: string; subject: string; body: string }): string {
  return [`To: ${to}`, `Subject: ${subject}`, "Content-Type: text/plain; charset=utf-8", "", body].join("\r\n");
}

function toBase64Url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function headerValue(headers: Array<{ name: string; value: string }> | undefined, name: string): string {
  const found = (headers || []).find((h) => h.name.toLowerCase() === name.toLowerCase());
  return found?.value || "";
}

export const googleMail: MailProvider = {
  id: "gmail",
  label: "Gmail",
  async listInbox() {
    const access = await bearer();
    const list = await googleJson<{ messages?: Array<{ id: string }> }>(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=" +
        encodeURIComponent("in:inbox newer_than:21d"),
      { headers: { Authorization: `Bearer ${access}` } },
    );
    const messages: InboxItem[] = [];
    for (const item of list.messages || []) {
      const full = await googleJson<{
        id: string;
        snippet?: string;
        internalDate?: string;
        labelIds?: string[];
        payload?: { headers?: Array<{ name: string; value: string }> };
      }>(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`, {
        headers: { Authorization: `Bearer ${access}` },
      });
      messages.push({
        id: full.id,
        from: headerValue(full.payload?.headers, "From") || "Unknown sender",
        subject: headerValue(full.payload?.headers, "Subject") || "(no subject)",
        body: full.snippet || "",
        at: full.internalDate ? new Date(Number(full.internalDate)).toISOString() : new Date().toISOString(),
        unread: (full.labelIds || []).includes("UNREAD"),
        demo: false,
      });
    }
    return messages;
  },
  async createDraft(input) {
    const access = await bearer();
    const created = await googleJson<{ id?: string }>("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
      method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { raw: toBase64Url(rfc2822(input)) } }),
    });
    return { id: created.id || id("draft"), demo: false };
  },
  async sendEmail(input) {
    const access = await bearer();
    const sent = await googleJson<{ id?: string }>("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw: toBase64Url(rfc2822(input)) }),
    });
    const mail: SentMail = {
      id: sent.id || id("sent"),
      to: input.to,
      subject: input.subject,
      body: input.body,
      at: new Date().toISOString(),
      demo: false,
    };
    await updateStore((s) => {
      s.sentMail.unshift(mail);
    });
    return mail;
  },
};

function parseWhen(when: string): { start: Record<string, string>; end: Record<string, string> } {
  const parsed = Date.parse(when);
  if (!Number.isNaN(parsed)) {
    const start = new Date(parsed);
    const end = new Date(parsed + 60 * 60 * 1000);
    return { start: { dateTime: start.toISOString() }, end: { dateTime: end.toISOString() } };
  }
  const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const day = start.toISOString().slice(0, 10);
  return { start: { date: day }, end: { date: day } };
}

export const googleCalendar: CalendarProvider = {
  id: "google-calendar",
  label: "Google Calendar",
  async listEvents() {
    const access = await bearer();
    const now = new Date().toISOString();
    const url =
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=15&singleEvents=true&orderBy=startTime&timeMin=" +
      encodeURIComponent(now);
    const data = await googleJson<{
      items?: Array<{ id: string; summary?: string; start?: { dateTime?: string; date?: string }; location?: string; description?: string }>;
    }>(url, { headers: { Authorization: `Bearer ${access}` } });
    return (data.items || []).map((item) => ({
      id: item.id,
      title: item.summary || "(no title)",
      when: item.start?.dateTime || item.start?.date || "",
      where: item.location,
      notes: item.description,
      source: "google" as const,
      demo: false,
    }));
  },
  async addEvent(input) {
    const access = await bearer();
    const when = parseWhen(input.when);
    const notes = [input.notes, Number.isNaN(Date.parse(input.when)) ? `Original time: ${input.when}` : ""]
      .filter(Boolean)
      .join("\n");
    const created = await googleJson<{ id?: string }>("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
      method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: input.title,
        location: input.where,
        description: notes || undefined,
        start: when.start,
        end: when.end,
      }),
    });
    const event: CalendarEvent = {
      id: created.id || id("cal"),
      title: input.title,
      when: input.when,
      where: input.where,
      notes: input.notes,
      source: "google",
      demo: false,
    };
    await updateStore((s) => {
      s.calendar.unshift(event);
    });
    return event;
  },
};

async function findOrCreateFolder(access: string, name: string): Promise<string> {
  const query = encodeURIComponent(`mimeType='application/vnd.google-apps.folder' and name='${name.replace(/'/g, "\\'")}' and trashed=false`);
  const found = await googleJson<{ files?: Array<{ id: string }> }>(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&pageSize=1`,
    { headers: { Authorization: `Bearer ${access}` } },
  );
  if (found.files && found.files[0]?.id) return found.files[0].id;
  const created = await googleJson<{ id: string }>("https://www.googleapis.com/drive/v3/files", {
    method: "POST",
    headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder" }),
  });
  return created.id;
}

export const googleDrive: DriveProvider = {
  id: "google-drive",
  label: "Google Drive",
  async ensureAgentFolders() {
    const access = await bearer();
    const allAgents = await findOrCreateFolder(access, "EZ Agent - All agents");
    const secretary = await findOrCreateFolder(access, "EZ Agent - Secretary");
    await updateStore((s) => {
      s.driveFolders = { allAgents, secretary };
    });
    return { allAgents, secretary };
  },
};

export const googleReviewsStub: ReviewProvider = {
  id: "google-reviews",
  label: "Google Business Profile (coming soon)",
  async listReviews() {
    const store = await loadStore();
    return store.reviews;
  },
  async postReply() {
    throw new Error("Google Business Profile reviews are not connected yet. Posting still requires your OK when it is available.");
  },
};

export { isGoogleConnected };

export function googleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET);
}

