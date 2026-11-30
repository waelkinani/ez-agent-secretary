import type { CalendarProvider, MailProvider, ReviewProvider } from "@/lib/integrations/types";
import { loadStore, updateStore } from "@/lib/storage";
import type { CalendarEvent, SentMail } from "@/lib/types";

function id(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const demoMail: MailProvider = {
  id: "demo",
  label: "Demo inbox (example data)",
  async listInbox() {
    const store = await loadStore();
    return store.inbox;
  },
  async sendEmail(input) {
    const mail: SentMail = {
      id: id("sent"),
      to: input.to,
      subject: input.subject,
      body: input.body,
      at: new Date().toISOString(),
      demo: true,
    };
    await updateStore((s) => {
      s.sentMail.unshift(mail);
    });
    return mail;
  },
};

export const demoCalendar: CalendarProvider = {
  id: "demo",
  label: "Demo calendar (example data)",
  async listEvents() {
    const store = await loadStore();
    return store.calendar;
  },
  async addEvent(input) {
    const event: CalendarEvent = {
      id: id("cal"),
      title: input.title,
      when: input.when,
      where: input.where,
      notes: input.notes,
      source: "approved-tool",
    };
    await updateStore((s) => {
      s.calendar.unshift(event);
    });
    return event;
  },
};

export const demoReviews: ReviewProvider = {
  id: "demo",
  label: "Demo reviews (example data)",
  async listReviews() {
    const store = await loadStore();
    return store.reviews;
  },
  async postReply(input) {
    await updateStore((s) => {
      const review = s.reviews.find((r) => r.id === input.reviewId);
      if (review) review.replied = true;
    });
    return { ok: true, demo: true };
  },
};
