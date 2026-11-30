import { defaultBrainSettings, normalizeBrainSettings } from "@/lib/brain";
import type { AppStore, HelpTopic } from "@/lib/types";

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const HELP_TOPICS: HelpTopic[] = ["email", "calendar", "follow-ups", "reviews", "summaries"];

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
    businessName: "",
    businessHours: "",
    ownerName: "",
    businessType: "",
    helpWith: [],
    onboardingCompleted: false,
    demoEnabled: false,
    brain: defaultBrainSettings(),
  };
}

/** Sample business data, only applied when the owner turns on "Try demo data". */
export function seedStore(): AppStore {
  const store = emptyStore();
  store.demoEnabled = true;
  store.businessName = "Northside Studio (example)";
  store.businessHours = "Tuesday to Saturday, 10 to 6 (example)";
  store.inbox = [
    {
      id: "mail-1",
      from: "Alex Rivera (example)",
      subject: "Saturday morning portrait?",
      body: "Hi, is Saturday morning still open for a portrait session? I can do 10:30. (example)",
      at: isoHoursAgo(3),
      unread: true,
      demo: true,
    },
    {
      id: "mail-2",
      from: "Sam Ortiz (example)",
      subject: "Thank you for the family session",
      body: "We loved the previews. When will the full gallery be ready? (example)",
      at: isoHoursAgo(20),
      unread: true,
      demo: true,
    },
    {
      id: "mail-3",
      from: "Jordan Blake (example)",
      subject: "Invoice question",
      body: "Can you resend the invoice for last Tuesday's headshots? (example)",
      at: isoHoursAgo(30),
      unread: false,
      demo: true,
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
      demo: true,
    },
    {
      id: "rev-2",
      author: "Chris M. (example)",
      rating: 4,
      text: "Great portraits. Parking was a little tight. (example)",
      at: isoHoursAgo(96),
      replied: false,
      demo: true,
    },
  ];
  store.calendar = [
    {
      id: "cal-1",
      title: "Portrait session, Alex Rivera (example)",
      when: "Saturday 10:30 (example)",
      where: "Northside Studio",
      source: "demo",
      demo: true,
    },
    {
      id: "cal-2",
      title: "Studio closed, equipment check (example)",
      when: "Monday morning (example)",
      source: "demo",
      demo: true,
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
      demo: true,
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
      demo: true,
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
      demo: true,
    },
  ];
  return store;
}

export function applyDemoData(store: AppStore): void {
  const seeded = seedStore();
  store.inbox = store.inbox.filter((item) => !item.demo).concat(seeded.inbox);
  store.reviews = store.reviews.filter((item) => !item.demo).concat(seeded.reviews);
  store.calendar = store.calendar.filter((item) => !item.demo).concat(seeded.calendar);
  store.tasks = store.tasks.filter((item) => !item.demo).concat(seeded.tasks);
  store.approvals = store.approvals.filter((item) => !item.demo).concat(seeded.approvals);
  if (!store.businessName) store.businessName = seeded.businessName;
  if (!store.businessHours) store.businessHours = seeded.businessHours;
  store.demoEnabled = true;
}

export function clearDemoData(store: AppStore): void {
  store.inbox = store.inbox.filter((item) => !item.demo);
  store.reviews = store.reviews.filter((item) => !item.demo);
  store.calendar = store.calendar.filter((item) => !item.demo);
  store.tasks = store.tasks.filter((item) => !item.demo);
  store.approvals = store.approvals.filter((item) => !item.demo);
  store.sentMail = store.sentMail.filter((item) => !item.demo);
  if (store.businessName === "Northside Studio (example)") store.businessName = "";
  if (store.businessHours === "Tuesday to Saturday, 10 to 6 (example)") store.businessHours = "";
  store.demoEnabled = false;
}

/** Upgrade older stores, and reset the previous auto-seeded example data. */
export function normalizeStore(raw: unknown): AppStore {
  const base = emptyStore();
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<AppStore> & { onboardingCompleted?: boolean };
  if (s.onboardingCompleted === undefined && s.businessName === "Northside Studio (example)") {
    const keptLang = typeof s.lang === "string" && s.lang.trim() ? s.lang.trim() : "en";
    const keptCustom = Array.isArray(s.customLangs) ? s.customLangs : [];
    const next = emptyStore();
    next.lang = keptLang;
    next.customLangs = keptCustom;
    return next;
  }
  return {
    ...base,
    ...s,
    tasks: Array.isArray(s.tasks) ? s.tasks : [],
    approvals: Array.isArray(s.approvals) ? s.approvals : [],
    inbox: Array.isArray(s.inbox) ? s.inbox : [],
    reviews: Array.isArray(s.reviews) ? s.reviews : [],
    calendar: Array.isArray(s.calendar) ? s.calendar : [],
    sentMail: Array.isArray(s.sentMail) ? s.sentMail : [],
    customLangs: Array.isArray(s.customLangs) ? s.customLangs : [],
    helpWith: Array.isArray(s.helpWith) ? s.helpWith : [],
    lang: typeof s.lang === "string" && s.lang.trim() ? s.lang.trim() : "en",
    businessName: s.businessName || "",
    businessHours: s.businessHours || "",
    ownerName: s.ownerName || "",
    businessType: s.businessType || "",
    onboardingCompleted: Boolean(s.onboardingCompleted),
    demoEnabled: Boolean(s.demoEnabled),
    brain: normalizeBrainSettings(s.brain),
  };
}
