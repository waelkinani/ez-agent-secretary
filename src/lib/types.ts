export type TaskTag = "auto" | "ok";

export type HelpTopic = "email" | "calendar" | "follow-ups" | "reviews" | "summaries";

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
  demo?: boolean;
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
  demo?: boolean;
};

export type InboxItem = {
  id: string;
  from: string;
  subject: string;
  body: string;
  at: string;
  unread: boolean;
  demo?: boolean;
};

export type ReviewItem = {
  id: string;
  author: string;
  rating: number;
  text: string;
  at: string;
  replied: boolean;
  demo?: boolean;
};

export type CalendarEvent = {
  id: string;
  title: string;
  when: string;
  where?: string;
  notes?: string;
  source: "demo" | "approved-tool" | "google";
  demo?: boolean;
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

export type DriveFolders = {
  allAgents?: string;
  secretary?: string;
};

export type GoogleTokenSet = {
  accessToken: string;
  refreshToken: string;
  expiry: number;
  scopes: string[];
  email: string;
  tokenType?: string;
};

export type AppSecrets = {
  geminiKey?: string;
  oauthClientId?: string;
  oauthClientSecret?: string;
  anthropicKey?: string;
  openaiKey?: string;
  gatewayKey?: string;
};

export type BrainProviderId = "gemini" | "claude" | "chatgpt" | "ollama" | "gateway";

export type BrainChoice = {
  provider: BrainProviderId;
  model: string;
};

export type BrainSettings = {
  primary: BrainChoice;
  models: Record<BrainProviderId, string>;
  /** Providers to try, in order, if the primary brain fails. */
  fallback: BrainProviderId[];
  ollamaBaseUrl: string;
  /** Optional brain override per agent id (secretary, ceo). */
  agentOverrides: Record<string, BrainChoice>;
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
  ownerName: string;
  businessType: string;
  helpWith: HelpTopic[];
  onboardingCompleted: boolean;
  demoEnabled: boolean;
  /** Encrypted Google OAuth tokens. Never send this field to the browser. */
  googleTokensEnc?: string;
  googleEmail?: string;
  googleScopes?: string[];
  googleConnectedAt?: string;
  driveFolders?: DriveFolders;
  /** Encrypted API keys entered in Settings. Never send this field to the browser. */
  appSecretsEnc?: string;
  brain?: BrainSettings;
};

export type ChatRequestBody = {
  messages: unknown[];
  lang?: string;
};

export type GoogleConnectionPublic = {
  connected: boolean;
  email?: string;
  scopes?: string[];
  connectedAt?: string;
};
