export type TaskTag = "auto" | "ok";

export type Task = {
  id: string;
  title: string;
  sub: string;
  tag: TaskTag;
  lit: number;
  kind: "admin" | "email" | "review" | "calendar" | "follow-up";
  done: boolean;
  waiting: boolean;
  draft?: string;
  createdAt: string;
};

export type ApprovalStatus = "pending" | "approved" | "denied";

export type Approval = {
  id: string;
  toolName: string;
  title: string;
  summary: string;
  draft?: string;
  input: Record<string, unknown>;
  status: ApprovalStatus;
  createdAt: string;
  resolvedAt?: string;
  /** AI SDK approval id, when this came from a live tool call. */
  approvalId?: string;
  toolCallId?: string;
};

export type InboxItem = {
  id: string;
  from: string;
  subject: string;
  body: string;
  at: string;
  unread: boolean;
};

export type ReviewItem = {
  id: string;
  author: string;
  rating: number;
  text: string;
  at: string;
  replied: boolean;
};

export type CalendarEvent = {
  id: string;
  title: string;
  when: string;
  where?: string;
  notes?: string;
  source: "demo" | "approved-tool";
};

export type SentMail = {
  id: string;
  to: string;
  subject: string;
  body: string;
  at: string;
  demo: boolean;
};

export type CustomLang = {
  code: string;
  name: string;
  native: string;
  rtl: boolean;
};

export type AppStore = {
  tasks: Task[];
  approvals: Approval[];
  inbox: InboxItem[];
  reviews: ReviewItem[];
  calendar: CalendarEvent[];
  sentMail: SentMail[];
  lang: string;
  customLangs: CustomLang[];
  businessName: string;
  businessHours: string;
};

export type ChatRequestBody = {
  messages: unknown[];
  lang?: string;
};
