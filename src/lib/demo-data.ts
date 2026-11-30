import type { AppStore } from "@/lib/types";

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export function emptyStore(): AppStore {
  return {
    tasks: [],
    approvals: [],
    inbox: [],
    reviews: [],
    calendar: [],
    sentMail: [],
    lang: "en",
    customLangs: [],
    businessName: "Northside Studio (example)",
    businessHours: "Tuesday to Saturday, 10 to 6 (example)",
  };
}

/** Sample business data so the app works with zero connected accounts. */
export function seedStore(): AppStore {
  const store = emptyStore();
  store.inbox = [
    {
      id: "mail-1",
      from: "Alex Rivera (example)",
      subject: "Saturday morning portrait?",
      body: "Hi, is Saturday morning still open for a portrait session? I can do 10:30. (example)",
      at: isoHoursAgo(3),
      unread: true,
    },
    {
      id: "mail-2",
      from: "Sam Ortiz (example)",
      subject: "Thank you for the family session",
      body: "We loved the previews. When will the full gallery be ready? (example)",
      at: isoHoursAgo(20),
      unread: true,
    },
    {
      id: "mail-3",
      from: "Jordan Blake (example)",
      subject: "Invoice question",
      body: "Can you resend the invoice for last Tuesday's headshots? (example)",
      at: isoHoursAgo(30),
      unread: false,
    },
  ];
  store.reviews = [
    {
      id: "rev-1",
      author: "Priya N. (example)",
      rating: 5,
      text: "Calm studio and beautiful family photos. We will book again. (example)",
      at: isoHoursAgo(48),
      replied: false,
    },
    {
      id: "rev-2",
      author: "Chris M. (example)",
      rating: 4,
      text: "Great portraits. Parking was a little tight. (example)",
      at: isoHoursAgo(96),
      replied: false,
    },
  ];
  store.calendar = [
    {
      id: "cal-1",
      title: "Portrait session, Alex Rivera (example)",
      when: "Saturday 10:30 (example)",
      where: "Northside Studio",
      source: "demo",
    },
    {
      id: "cal-2",
      title: "Studio closed, equipment check (example)",
      when: "Monday morning (example)",
      source: "demo",
    },
  ];
  store.tasks = [
    {
      id: "task-1",
      title: "Write today's daily summary",
      sub: "Example, daily briefing",
      tag: "auto",
      lit: 1,
      kind: "admin",
      done: false,
      waiting: false,
      createdAt: isoHoursAgo(1),
    },
    {
      id: "task-2",
      title: "Draft a reply to Alex Rivera",
      sub: "Example email, will wait for your OK before sending",
      tag: "ok",
      lit: 2,
      kind: "email",
      done: false,
      waiting: true,
      draft:
        "Hi Alex, Saturday morning is open from 10 to 12. I can hold 10:30 if that works for you. (example)",
      createdAt: isoHoursAgo(2),
    },
  ];
  store.approvals = [
    {
      id: "appr-1",
      toolName: "sendEmail",
      title: "Send a reply to Alex Rivera",
      summary: "To: Alex Rivera (example). Subject: Saturday morning portrait?",
      draft:
        "Hi Alex, Saturday morning is open from 10 to 12. I can hold 10:30 if that works for you. (example)",
      input: {
        to: "Alex Rivera (example)",
        subject: "Re: Saturday morning portrait?",
        body: "Hi Alex, Saturday morning is open from 10 to 12. I can hold 10:30 if that works for you. (example)",
      },
      status: "pending",
      createdAt: isoHoursAgo(1),
    },
  ];
  return store;
}
