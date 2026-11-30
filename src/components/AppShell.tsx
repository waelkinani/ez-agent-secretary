"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BrainView } from "@/components/BrainView";
import { ConnectionsView } from "@/components/ConnectionsView";
import { KeysView } from "@/components/KeysView";
import { Onboarding } from "@/components/Onboarding";
import { SetupNeeded } from "@/components/SetupNeeded";
import { allLangs, dirFor, langInfo, t } from "@/lib/i18n";
import type { Approval, CustomLang, InboxItem, ReviewItem, Task, CalendarEvent, HelpTopic } from "@/lib/types";

// Re-export wrappers so this client file does not import server-only modules.
function L(lang: string, key: string) {
  return t(lang, key);
}

type Session = {
  authorized: boolean;
  passcodeRequired: boolean;
  hasLiveModel: boolean;
  modelSource: string;
  storage: "redis" | "file" | "memory";
  hosted?: boolean;
  setupIssues?: Array<"owner-passcode" | "redis" | "encryption-key">;
  setupNeeded?: boolean;
  hasEncryptionKey?: boolean;
};

type Screen = "team" | "agent" | "chat" | "approvals" | "settings" | "language" | "ceo" | "rooms" | "connections" | "keys" | "brain";
type AgentPane = "now" | "ok" | "done" | "chat";

type Data = {
  businessName: string;
  businessHours: string;
  ownerName: string;
  businessType: string;
  helpWith: HelpTopic[];
  onboardingCompleted: boolean;
  demoEnabled: boolean;
  inbox: InboxItem[];
  reviews: ReviewItem[];
  calendar: CalendarEvent[];
  tasks: Task[];
  approvals: Approval[];
  lang: string;
  customLangs: CustomLang[];
  oauthConfigured?: boolean;
  google?: { connected: boolean; email?: string };
};

const emptyData: Data = {
  businessName: "",
  businessHours: "",
  ownerName: "",
  businessType: "",
  helpWith: [],
  onboardingCompleted: false,
  demoEnabled: false,
  inbox: [],
  reviews: [],
  calendar: [],
  tasks: [],
  approvals: [],
  lang: "en",
  customLangs: [],
};

export function AppShell() {
  const [session, setSession] = useState<Session | null>(null);
  const [data, setData] = useState<Data>(emptyData);
  const [screen, setScreen] = useState<Screen>("team");
  const [agentPane, setAgentPane] = useState<AgentPane>("now");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [input, setInput] = useState("");
  const [langQuery, setLangQuery] = useState("");
  const [newLang, setNewLang] = useState({ name: "", rtl: false });
  const [googleBanner, setGoogleBanner] = useState("");

  const lang = data.lang || "en";
  const rtl = dirFor(lang) === "rtl";

  const refresh = useCallback(async () => {
    const [sess, inbox, tasks, approvals] = await Promise.all([
      fetch("/api/session").then((r) => r.json()) as Promise<Session>,
      fetch("/api/inbox").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/tasks").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/approvals").then((r) => (r.ok ? r.json() : null)),
    ]);
    setSession(sess);
    if (inbox && tasks && approvals) {
      setData({
        businessName: inbox.businessName || "",
        businessHours: inbox.businessHours || "",
        ownerName: inbox.ownerName || "",
        businessType: inbox.businessType || "",
        helpWith: inbox.helpWith || [],
        onboardingCompleted: Boolean(inbox.onboardingCompleted),
        demoEnabled: Boolean(inbox.demoEnabled),
        inbox: inbox.inbox || [],
        reviews: inbox.reviews || [],
        calendar: inbox.calendar || [],
        tasks: tasks.tasks,
        approvals: approvals.approvals,
        lang: inbox.lang,
        customLangs: inbox.customLangs || [],
        oauthConfigured: inbox.oauthConfigured,
        google: inbox.google,
      });
    }
    return sess;
  }, []);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const google = params.get("google");
    if (!google) return;
    if (google === "connected") {
      setGoogleBanner("Google is connected. The Secretary can now read your inbox and calendar.");
      setScreen("connections");
    } else if (google === "denied") {
      setGoogleBanner("Google sign-in was cancelled. You can try again when you are ready.");
      setScreen("connections");
    } else if (google === "error") {
      setGoogleBanner("Google sign-in did not finish. Check the client ID, secret, and redirect URI, then try again.");
      setScreen("connections");
    }
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { lang },
      }),
    [lang],
  );

  const { messages, sendMessage, status } = useChat({
    transport,
    onFinish: () => {
      refresh().catch(() => {});
    },
  });

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    if (!res.ok) {
      setLoginError("That passcode is not correct.");
      return;
    }
    setPasscode("");
    await refresh();
  }

  async function setLang(code: string, customLangs?: CustomLang[]) {
    await fetch("/api/inbox", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: code, customLangs }),
    });
    await refresh();
    setScreen("settings");
  }

  async function decide(id: string, approved: boolean) {
    await fetch(`/api/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    });
    await refresh();
  }

  async function addTask() {
    const title = window.prompt(L(lang, "addTask"));
    if (!title) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    await refresh();
  }

  async function setDemo(enabled: boolean) {
    await fetch("/api/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enabled ? { enabled: true } : { clear: true }),
    });
    await refresh();
  }

  if (!session) {
    return (
      <div id="shell">
        <div id="app">
          <header className="top">
            <div className="brand">
              <img src="/img/logo.png" alt="EZTeck" />
              <div className="word">
                EZ <em>AGENT</em>
              </div>
            </div>
          </header>
          <div className="view">
            <p className="lead">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (session.passcodeRequired && !session.authorized) {
    return (
      <div id="shell">
        <div id="app">
          <header className="top">
            <div className="brand">
              <img src="/img/logo.png" alt="EZTeck" />
              <div className="word">
                EZ <em>AGENT</em>
              </div>
            </div>
            <div className="right">{L(lang, "example")}</div>
          </header>
          <div className="view notabs">
            <h1>{L(lang, "passcodeTitle")}</h1>
            <p className="lead">{L(lang, "passcodeLead")}</p>
            <form className="fields" onSubmit={login}>
              <label>
                Passcode
                <input
                  type="password"
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                />
              </label>
              {loginError ? <p className="lead">{loginError}</p> : null}
              <button className="btn primary full" type="submit">
                {L(lang, "unlock")}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }


  const setupIssues = session.setupIssues || [];
  const showSetup = Boolean(session.setupNeeded && setupIssues.length);
  if (showSetup && (!session.passcodeRequired || session.authorized)) {
    return <SetupNeeded issues={setupIssues} />;
  }

  if (session.authorized && !data.onboardingCompleted && session) {
    return (
      <div id="shell">
        <div id="app" className={rtl ? "rtl" : ""} dir={rtl ? "rtl" : "ltr"} lang={lang}>
          <header className="top">
            <div className="brand">
              <img src="/img/logo.png" alt="EZTeck" />
            </div>
            <div className="title">Welcome</div>
          </header>
          <Onboarding
            lang={lang}
            customLangs={data.customLangs}
            onDone={async (next) => {
              await refresh();
              setScreen(next);
            }}
          />
        </div>
      </div>
    );
  }

  const pending = data.approvals.filter((a) => a.status === "pending");
  const open = data.tasks.filter((task) => !task.done);
  const waiting = open.filter((task) => task.waiting);
  const working = open.filter((task) => !task.waiting);
  const done = data.tasks.filter((task) => task.done);
  const titleMap: Record<Screen, string> = {
    team: L(lang, "team"),
    agent: "Secretary",
    chat: L(lang, "chat"),
    approvals: L(lang, "approvals"),
    settings: L(lang, "settings"),
    language: L(lang, "language"),
    ceo: "CEO",
    rooms: L(lang, "rooms"),
    connections: L(lang, "connections"),
    keys: L(lang, "keys"),
    brain: L(lang, "brain"),
  };
  const showBack = ["agent", "settings", "language", "ceo", "rooms", "connections", "keys", "brain"].includes(screen);

  return (
    <div id="shell">
      <div id="app" className={rtl ? "rtl" : ""} dir={rtl ? "rtl" : "ltr"} lang={lang}>
        <header className="top">
          {showBack ? (
            <button className="back" aria-label={L(lang, "back")} onClick={() => setScreen(screen === "brain" ? "connections" : screen === "language" || screen === "connections" || screen === "keys" ? "settings" : "team")}>
              <svg viewBox="0 0 24 24"><path d="M15 5 L8 12 L15 19" /></svg>
            </button>
          ) : (
            <div className="brand">
              <img src="/img/logo.png" alt="EZTeck" />
            </div>
          )}
          <div className="title">{titleMap[screen]}</div>
          <div className="right">
            {data.demoEnabled ? <span>{L(lang, "demoBadge")}</span> : null}
            <button className={`gear ${screen === "settings" || screen === "connections" || screen === "keys" || screen === "brain" ? "on" : ""}`} aria-label={L(lang, "settings")} onClick={() => setScreen("settings")}>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4" /></svg>
            </button>
          </div>
        </header>

        {screen === "team" && (
          <TeamView data={data} lang={lang} onCeo={() => setScreen("ceo")} onAgent={() => setScreen("agent")} onRooms={() => setScreen("rooms")} onAdd={addTask} onConnect={() => setScreen("connections")} onDemo={() => setDemo(true)} />
        )}
        {screen === "agent" && (
          <AgentView
            lang={lang}
            pane={agentPane}
            setPane={setAgentPane}
            working={working}
            waiting={waiting}
            done={done}
            messages={messages}
            onChat={() => setScreen("chat")}
            onAdd={addTask}
          />
        )}
        {screen === "chat" && (
          <ChatView lang={lang} messages={messages} status={status} hasLiveModel={session.hasLiveModel} />
        )}
        {screen === "approvals" && (
          <ApprovalsView lang={lang} items={pending} all={data.approvals} onDecide={decide} />
        )}
        {screen === "ceo" && <CeoView lang={lang} data={data} />}
        {screen === "rooms" && (
          <div className="view">
            <p className="banner">{L(lang, "roomsSoon")}</p>
          </div>
        )}
        {screen === "settings" && (
          <SettingsView
            session={session}
            data={data}
            lang={lang}
            onLanguage={() => setScreen("language")}
            onConnections={() => setScreen("connections")}
            onKeys={() => setScreen("keys")}
            onDemo={setDemo}
          />
        )}
        {screen === "connections" && (
          <ConnectionsView banner={googleBanner} onKeys={() => setScreen("keys")} onBrain={() => setScreen("brain")} />
        )}
        {screen === "brain" && <BrainView onKeys={() => setScreen("keys")} />}
        {screen === "keys" && <KeysView />}
        {screen === "language" && (
          <LanguageView
            lang={lang}
            customLangs={data.customLangs}
            query={langQuery}
            setQuery={setLangQuery}
            newLang={newLang}
            setNewLang={setNewLang}
            onPick={(code) => setLang(code)}
            onAdd={async () => {
              if (!newLang.name.trim()) return;
              const code = `c-${Date.now().toString(36)}`;
              const next = data.customLangs.concat({
                code,
                name: newLang.name.trim(),
                native: newLang.name.trim(),
                rtl: newLang.rtl,
              });
              setNewLang({ name: "", rtl: false });
              await setLang(code, next);
            }}
          />
        )}

        {screen !== "language" && (
          <nav className="tabs" aria-label="Main">
            <button className={screen === "team" ? "on" : ""} onClick={() => setScreen("team")}>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="2.2" /><circle cx="6" cy="16" r="2.2" /><circle cx="18" cy="16" r="2.2" /><path d="M12 8.5 L6 14 M12 8.5 L18 14" /></svg>
              {L(lang, "team")}
            </button>
            <button className={screen === "agent" ? "on" : ""} onClick={() => setScreen("agent")}>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="4" /><path d="M6 19c1.5-3 9.5-3 12 0" /></svg>
              {L(lang, "agents")}
            </button>
            <button className={screen === "chat" || (screen === "agent" && agentPane === "chat") ? "on" : ""} onClick={() => { setAgentPane("chat"); setScreen("chat"); }}>
              <svg viewBox="0 0 24 24"><path d="M5 6h14v10H8l-3 3z" /></svg>
              {L(lang, "chat")}
            </button>
            <button className={screen === "approvals" ? "on" : ""} onClick={() => setScreen("approvals")}>
              <svg viewBox="0 0 24 24"><path d="M7 4h10v16H7z" /><path d="M9 9h6M9 13h6" /></svg>
              {L(lang, "approvals")}
              {pending.length ? <span className="dot">{pending.length}</span> : null}
            </button>
          </nav>
        )}

        {(screen === "chat" || (screen === "agent" && agentPane === "chat")) && (
          <div className="composer-dock">
            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                const text = input.trim();
                if (!text || status === "streaming" || status === "submitted") return;
                sendMessage({ text });
                setInput("");
                setScreen("chat");
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={L(lang, "typeIn")}
                aria-label={L(lang, "typeIn")}
              />
              <button type="submit">{L(lang, "send")}</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function TeamView({
  data,
  lang,
  onCeo,
  onAgent,
  onRooms,
  onAdd,
  onConnect,
  onDemo,
}: {
  data: Data;
  lang: string;
  onCeo: () => void;
  onAgent: () => void;
  onRooms: () => void;
  onAdd: () => void;
  onConnect: () => void;
  onDemo: () => void;
}) {
  const current = data.tasks.find((task) => !task.done && !task.waiting) || data.tasks.find((task) => !task.done);
  const next = data.tasks.find((task) => !task.done && task !== current);
  const empty = !current && !next;
  return (
    <div className={`view tight${empty ? "" : " has-fab"}`}>
      <div className="map">
        <button className="ceo-node" onClick={onCeo} aria-label="Open CEO">
          <img src="/img/bot-ceo.png" alt="CEO" />
          <div className="name">CEO</div>
          <div className="pill-link">
            <s></s> 1 {L(lang, "linked")}
          </div>
        </button>
        <div className="agents-row">
          <button className="agent-node" onClick={onAgent}>
            <img src="/img/bot-secretary-work.png" alt="" />
            <div className="name">Secretary</div>
            <div className="linked">
              <s></s> {L(lang, "linked")}
            </div>
          </button>
        </div>
        <button className="room-card" onClick={onRooms}>
          <h3>{L(lang, "rooms")}</h3>
          <p>{L(lang, "roomsSoon")}</p>
        </button>
        {empty ? (
          <div className="empty-card">
            <h3>{L(lang, "emptyTitle")}</h3>
            <p>{L(lang, "emptyBody")}</p>
            <div className="row-actions">
              <button className="btn primary" type="button" onClick={onConnect}>
                {L(lang, "connections")}
              </button>
              <button className="btn ghost" type="button" onClick={onDemo}>
                {L(lang, "tryDemo")}
              </button>
            </div>
          </div>
        ) : (
          <>
            {current ? <TaskCard task={current} /> : null}
            {next ? <TaskCard task={next} muted /> : null}
          </>
        )}
        <p className="caption">
          {L(lang, "captionNow")}
          <b>{L(lang, "captionOk")}</b>
        </p>
      </div>
      {empty ? null : (
        <button className="fab" onClick={onAdd}>
          + {L(lang, "addTask")}
        </button>
      )}
    </div>
  );
}

function TaskCard({ task, muted }: { task: Task; muted?: boolean }) {
  const lit = Math.max(0, Math.min(4, task.lit));
  return (
    <article className={`task ${task.tag === "ok" ? "ok" : ""}`} style={{ opacity: muted ? 0.75 : 1 }}>
      <div className="lab">{task.tag === "ok" ? "Needs OK" : "Auto"}</div>
      <h3>{task.title}</h3>
      <p>{task.sub}</p>
      <div className="bars" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={i < lit ? "on" : ""} />
        ))}
      </div>
      <div className="prog">Progress {lit} of 4, {lit * 25}%</div>
    </article>
  );
}

function AgentView({
  lang,
  pane,
  setPane,
  working,
  waiting,
  done,
  messages,
  onChat,
  onAdd,
}: {
  lang: string;
  pane: AgentPane;
  setPane: (p: AgentPane) => void;
  working: Task[];
  waiting: Task[];
  done: Task[];
  messages: UIMessage[];
  onChat: () => void;
  onAdd: () => void;
}) {
  return (
    <div className={`view detail ${pane === "chat" ? "docked" : ""}`} style={{ ["--accent" as string]: "#44E0F4" }}>
      <div className="compact">
        <img src="/img/bot-secretary-work.png" alt="" />
        <div>
          <div className="who">Secretary</div>
          <div className="status">Working, linked to CEO</div>
        </div>
      </div>
      <div className="pane-tabs" role="tablist">
        <button className={pane === "now" ? "on" : ""} onClick={() => setPane("now")}>{L(lang, "workingNow")}</button>
        <button className={pane === "ok" ? "on" : ""} onClick={() => setPane("ok")}>{L(lang, "needsOK")}{waiting.length ? ` ${waiting.length}` : ""}</button>
        <button className={pane === "done" ? "on" : ""} onClick={() => setPane("done")}>{L(lang, "done")}{done.length ? ` ${done.length}` : ""}</button>
        <button className={pane === "chat" ? "on" : ""} onClick={() => { setPane("chat"); onChat(); }}>{L(lang, "chat")}</button>
      </div>
      <button className="btn-add" onClick={onAdd}>+ {L(lang, "addTask")}</button>
      {pane === "now" && (working.length ? working.map((task) => <TaskCard key={task.id} task={task} />) : <p className="empty">No work in progress. (example)</p>)}
      {pane === "ok" && (waiting.length ? waiting.map((task) => <TaskCard key={task.id} task={task} />) : <p className="empty">{L(lang, "allClear")}</p>)}
      {pane === "done" && (done.length ? done.map((task) => <TaskCard key={task.id} task={task} />) : <p className="empty">{L(lang, "allClear")}</p>)}
      {pane === "chat" && <MessageList messages={messages} />}
    </div>
  );
}

function ChatView({
  lang,
  messages,
  status,
  hasLiveModel,
}: {
  lang: string;
  messages: UIMessage[];
  status: string;
  hasLiveModel: boolean;
}) {
  return (
    <div className="view docked">
      <div className="compact">
        <img src="/img/bot-secretary.png" alt="" />
        <div>
          <div className="who">Secretary</div>
          <div className="status">{status === "streaming" ? "Thinking, linked to CEO" : "Ready, linked to CEO"}</div>
        </div>
      </div>
      <p className="banner">{hasLiveModel ? L(lang, "demoMode") : `${L(lang, "demoMode")} ${L(lang, "noKey")}`}</p>
      <div className="thread" id="chat-log">
        <MessageList messages={messages} />
      </div>
    </div>
  );
}

function MessageList({ messages }: { messages: UIMessage[] }) {
  if (!messages.length) {
    return (
      <div className="bubble">
        Ask me anything, add a task, or ask for a daily summary. Replies in demo mode are scripted until you add a Gemini key. (example)
      </div>
    );
  }
  return (
    <>
      {messages.map((message) => (
        <div key={message.id} className={`bubble ${message.role === "user" ? "me" : ""}`}>
          {message.role !== "user" ? (
            <div className="who-line">
              <img src="/img/bot-secretary.png" alt="" />
              Secretary
            </div>
          ) : null}
          {(message.parts || []).map((part, i) => {
            if (part.type === "text") return <span key={i}>{part.text}</span>;
            return null;
          })}
        </div>
      ))}
    </>
  );
}

function ApprovalsView({
  lang,
  items,
  all,
  onDecide,
}: {
  lang: string;
  items: Approval[];
  all: Approval[];
  onDecide: (id: string, approved: boolean) => void;
}) {
  if (!items.length) {
    return (
      <div className="view">
        <div className="empty">
          <h2 className="page-title" style={{ fontSize: 22 }}>{L(lang, "allClear")}</h2>
          <p>{L(lang, "allClearBody")}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="view">
      {items.map((item) => (
        <article className="ok-card" key={item.id}>
          <div className="lab">{L(lang, "needsYourOK")}</div>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          {item.draft ? <div className="draft">{item.draft}</div> : null}
          <p className="rule">{L(lang, "okRule")}</p>
          <div className="row">
            <button className="btn primary" onClick={() => onDecide(item.id, true)}>{L(lang, "approve")}</button>
            <button className="btn ghost" onClick={() => onDecide(item.id, false)}>{L(lang, "deny")}</button>
          </div>
        </article>
      ))}
      {all.some((a) => a.status !== "pending") ? (
        <p className="caption">{all.filter((a) => a.status !== "pending").length} already decided. (example)</p>
      ) : null}
    </div>
  );
}

function CeoView({ lang, data }: { lang: string; data: Data }) {
  const pending = data.approvals.filter((a) => a.status === "pending").length;
  const open = data.tasks.filter((task) => !task.done && !task.waiting).length;
  const done = data.tasks.filter((task) => task.done).length;
  return (
    <div className="view">
      <div className="compact">
        <img src="/img/bot-ceo.png" alt="" />
        <div>
          <div className="who">CEO</div>
          <div className="status">{L(lang, "reportsFor")}</div>
        </div>
      </div>
      <article className="report">
        <h3>{L(lang, "dailyReport")}</h3>
        <div className="stat-row">
          <div className="stat"><b>{done}</b><s>{L(lang, "done")}</s></div>
          <div className="stat"><b>{pending}</b><s>{L(lang, "pendingOK")}</s></div>
          <div className="stat"><b>{open}</b><s>{L(lang, "inProgress")}</s></div>
        </div>
        <p>
          {data.inbox.filter((m) => m.unread).length} unread messages. {data.calendar.length} upcoming calendar items.
        </p>
      </article>
      <article className="report">
        <h3>{L(lang, "inbox")}</h3>
        {data.inbox.slice(0, 3).map((mail) => (
          <div className="mail-card" key={mail.id} style={{ margin: "8px 0 0" }}>
            <h3>{mail.subject}</h3>
            <p>{mail.from}</p>
          </div>
        ))}
      </article>
    </div>
  );
}

function SettingsView({
  session,
  data,
  lang,
  onLanguage,
  onConnections,
  onKeys,
  onDemo,
}: {
  session: Session;
  data: Data;
  lang: string;
  onLanguage: () => void;
  onConnections: () => void;
  onKeys: () => void;
  onDemo: (enabled: boolean) => void;
}) {
  const cur = langInfo(lang, data.customLangs);
  return (
    <div className="view">
      <button className="settings-card" onClick={onLanguage} style={{ textAlign: "start" }}>
        <h3>{L(lang, "language")}</h3>
        <p>
          {cur.native || cur.name}
          {cur.rtl ? ", RTL" : ""}
        </p>
      </button>
      <button className="settings-card" onClick={onConnections} style={{ textAlign: "start" }}>
        <h3>{L(lang, "connections")}</h3>
        <p>
          {data.google?.connected
            ? `Google connected as ${data.google.email || "your account"}.`
            : L(lang, "connectionsHint")}
        </p>
      </button>
      <button className="settings-card" onClick={onKeys} style={{ textAlign: "start" }}>
        <h3>{L(lang, "keys")}</h3>
        <p>{L(lang, "keysHint")}</p>
      </button>
      <div className="settings-card">
        <h3>{L(lang, "business")}</h3>
        <p>{data.ownerName || L(lang, "signedIn")}</p>
        <p>{data.businessName || "No business name yet"}</p>
        {data.businessType ? <p>{data.businessType}</p> : null}
      </div>
      <div className="settings-card">
        <h3>{L(lang, "demoData")}</h3>
        <p>{data.demoEnabled ? L(lang, "demoOn") : L(lang, "demoOff")}</p>
        <div className="row-actions">
          {data.demoEnabled ? (
            <button className="btn ghost" type="button" onClick={() => onDemo(false)}>
              {L(lang, "clearDemo")}
            </button>
          ) : (
            <button className="btn primary" type="button" onClick={() => onDemo(true)}>
              {L(lang, "tryDemo")}
            </button>
          )}
        </div>
      </div>
      <div className="settings-card">
        <h3>{L(lang, "prototype")}</h3>
        <p>{L(lang, "protoBody")}</p>
        <p style={{ marginTop: 8 }}>
          Storage: {session.storage}. Model: {session.modelSource === "none" ? "demo replies (no key)" : session.modelSource}.
        </p>
      </div>
      <p className="caption">Made by EZTeck. MIT license.</p>
    </div>
  );
}

function LanguageView({
  lang,
  customLangs,
  query,
  setQuery,
  newLang,
  setNewLang,
  onPick,
  onAdd,
}: {
  lang: string;
  customLangs: CustomLang[];
  query: string;
  setQuery: (q: string) => void;
  newLang: { name: string; rtl: boolean };
  setNewLang: (v: { name: string; rtl: boolean }) => void;
  onPick: (code: string) => void;
  onAdd: () => void;
}) {
  const q = query.trim().toLowerCase();
  const list = allLangs(customLangs).filter(
    (item) => !q || `${item.name} ${item.native} ${item.code}`.toLowerCase().includes(q),
  );
  return (
    <div className="view notabs">
      <p className="step-sub">Pick a language for the app. Arabic includes an example translation of the main screens.</p>
      <div className="fields">
        <label>
          {L(lang, "searchLanguages")}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Arabic, Spanish, French..." />
        </label>
      </div>
      <div className="lang-list">
        {list.map((item) => (
          <button key={item.code} className={`lang-row ${lang === item.code ? "on" : ""}`} onClick={() => onPick(item.code)}>
            <div className="meta">
              <h3>{item.native || item.name}</h3>
              <p>
                {item.name}
                {item.rtl ? ", RTL" : ""}
              </p>
            </div>
          </button>
        ))}
      </div>
      <div className="settings-card" style={{ marginTop: 16 }}>
        <h3>{L(lang, "addLanguage")}</h3>
        <div className="fields" style={{ marginTop: 8 }}>
          <label>
            Name
            <input value={newLang.name} onChange={(e) => setNewLang({ ...newLang, name: e.target.value })} placeholder="Kurdish" />
          </label>
        </div>
        <button className="btn ghost" type="button" onClick={() => setNewLang({ ...newLang, rtl: !newLang.rtl })} style={{ margin: "8px 0" }}>
          {L(lang, "rtlLabel")}: {newLang.rtl ? "On" : "Off"}
        </button>
        <button className="btn primary full" type="button" onClick={onAdd}>{L(lang, "add")}</button>
      </div>
    </div>
  );
}
