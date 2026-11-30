import { tool } from "ai";
import { z } from "zod";
import { getCalendarProvider, getMailProvider, getReviewProvider } from "@/lib/integrations";
import { loadStore, updateStore } from "@/lib/storage";
import type { Task } from "@/lib/types";

function id(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createSecretaryTools() {
  return {
    summarizeInbox: tool({
      description:
        "Read the current inbox (demo or connected mail) and return a short summary of unread and recent messages. Safe. Auto.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(20).optional(),
      }),
      execute: async ({ limit }) => {
        const items = await (await getMailProvider()).listInbox();
        const slice = items.slice(0, limit ?? 10);
        const unread = slice.filter((m) => m.unread);
        return {
          total: items.length,
          unread: unread.length,
          messages: slice.map((m) => ({
            id: m.id,
            from: m.from,
            subject: m.subject,
            preview: m.body.slice(0, 200),
            unread: m.unread,
          })),
        };
      },
    }),

    draftEmailReply: tool({
      description:
        "Draft a reply to an inbox message. This only writes a draft. It does not send. Safe. Auto.",
      inputSchema: z.object({
        messageId: z.string().optional().describe("Inbox item id, if known"),
        to: z.string(),
        subject: z.string(),
        body: z.string(),
      }),
      execute: async ({ messageId, to, subject, body }) => {
        const task: Task = {
          id: id("task"),
          title: `Draft a reply to ${to}`,
          sub: "Draft only. Sending waits for your OK.",
          tag: "ok",
          lit: 2,
          kind: "email",
          done: false,
          waiting: true,
          draft: body,
          createdAt: new Date().toISOString(),
        };
        await updateStore((s) => {
          s.tasks.unshift(task);
        });
        let gmailDraftId: string | null = null;
        const mail = await getMailProvider();
        if (mail.createDraft) {
          try {
            const draft = await mail.createDraft({ to, subject, body });
            gmailDraftId = draft.id;
          } catch (err) {
            // Keep the local draft even if Gmail draft creation fails.
            console.warn("Could not create a Gmail draft.", err);
          }
        }
        return { ok: true, taskId: task.id, messageId: messageId ?? null, to, subject, draft: body, gmailDraftId };
      },
    }),

    draftReviewReply: tool({
      description:
        "Draft a reply to a customer review. This only writes a draft. It does not post. Safe. Auto.",
      inputSchema: z.object({
        reviewId: z.string().optional(),
        author: z.string(),
        body: z.string(),
      }),
      execute: async ({ reviewId, author, body }) => {
        const task: Task = {
          id: id("task"),
          title: `Draft a review reply to ${author}`,
          sub: "Draft only. Posting waits for your OK.",
          tag: "ok",
          lit: 2,
          kind: "review",
          done: false,
          waiting: true,
          draft: body,
          createdAt: new Date().toISOString(),
        };
        await updateStore((s) => {
          s.tasks.unshift(task);
        });
        return { ok: true, taskId: task.id, reviewId: reviewId ?? null, author, draft: body };
      },
    }),

    createFollowUpTask: tool({
      description: "Create a follow-up task on the Secretary list. Safe. Auto.",
      inputSchema: z.object({
        title: z.string(),
        sub: z.string().optional(),
        due: z.string().optional(),
      }),
      execute: async ({ title, sub, due }) => {
        const task: Task = {
          id: id("task"),
          title,
          sub: sub || (due ? `Follow up, ${due}` : "Follow-up task"),
          tag: "auto",
          lit: 0,
          kind: "follow-up",
          done: false,
          waiting: false,
          createdAt: new Date().toISOString(),
        };
        await updateStore((s) => {
          s.tasks.unshift(task);
        });
        return { ok: true, taskId: task.id, title: task.title };
      },
    }),

    dailySummary: tool({
      description:
        "Write a daily briefing from the inbox, open tasks, pending approvals, and upcoming calendar items. Safe. Auto.",
      inputSchema: z.object({
        note: z.string().optional(),
      }),
      execute: async () => {
        const store = await loadStore();
        const inbox = await (await getMailProvider()).listInbox();
        const upcoming = await (await getCalendarProvider()).listEvents();
        const unread = inbox.filter((m) => m.unread);
        const open = store.tasks.filter((t) => !t.done);
        const pending = store.approvals.filter((a) => a.status === "pending");
        return {
          business: store.businessName || "Your business",
          hours: store.businessHours,
          owner: store.ownerName,
          unreadMail: unread.length,
          openTasks: open.length,
          pendingApprovals: pending.length,
          upcoming: upcoming.slice(0, 3),
          highlights: unread.slice(0, 3).map((m) => `${m.from}: ${m.subject}`),
        };
      },
    }),

    sendEmail: tool({
      description:
        "Send an email. This is a send action. It must wait for the owner's OK and must not run on its own.",
      inputSchema: z.object({
        to: z.string(),
        subject: z.string(),
        body: z.string(),
      }),
      execute: async ({ to, subject, body }) => {
        const sent = await (await getMailProvider()).sendEmail({ to, subject, body });
        await updateStore((s) => {
          const task = s.tasks.find((t) => t.waiting && t.kind === "email" && t.draft === body);
          if (task) {
            task.waiting = false;
            task.done = true;
            task.lit = 4;
          }
        });
        return {
          ok: true,
          id: sent.id,
          demo: sent.demo,
          message: sent.demo
            ? "Recorded as sent in demo mode. No real email was delivered."
            : "Email sent.",
        };
      },
    }),

    postReviewReply: tool({
      description:
        "Post a reply to a public review. This is a post action. It must wait for the owner's OK and must not run on its own.",
      inputSchema: z.object({
        reviewId: z.string(),
        body: z.string(),
      }),
      execute: async ({ reviewId, body }) => {
        const result = await (await getReviewProvider()).postReply({ reviewId, body });
        return {
          ok: result.ok,
          demo: result.demo,
          message: result.demo
            ? "Recorded as posted in demo mode. No public review was changed."
            : "Review reply posted.",
        };
      },
    }),

    addCalendarEvent: tool({
      description:
        "Add an event to the calendar. This writes to the calendar, so it must wait for the owner's OK.",
      inputSchema: z.object({
        title: z.string(),
        when: z.string(),
        where: z.string().optional(),
        notes: z.string().optional(),
      }),
      execute: async (input) => {
        const event = await (await getCalendarProvider()).addEvent(input);
        const live = event.source === "google";
        return {
          ok: true,
          id: event.id,
          demo: !live,
          message: live
            ? "Event added to your Google Calendar."
            : "Event added to the local calendar. Nothing was written to a live Google Calendar.",
        };
      },
    }),
  };
}

export type SecretaryTools = ReturnType<typeof createSecretaryTools>;
