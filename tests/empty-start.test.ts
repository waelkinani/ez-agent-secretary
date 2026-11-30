import { beforeEach, describe, expect, it } from "vitest";
import { emptyStore, normalizeStore } from "@/lib/demo-data";
import { loadStore, resetMemoryStore } from "@/lib/storage";

describe("empty first run", () => {
  beforeEach(() => {
    resetMemoryStore();
  });

  it("starts with no tasks, inbox, or approvals", async () => {
    const store = await loadStore();
    expect(store.tasks).toEqual([]);
    expect(store.inbox).toEqual([]);
    expect(store.approvals).toEqual([]);
    expect(store.reviews).toEqual([]);
    expect(store.calendar).toEqual([]);
    expect(store.demoEnabled).toBe(false);
    expect(store.onboardingCompleted).toBe(false);
    expect(store.businessName).toBe("");
  });

  it("clears the old auto-seeded example store", () => {
    const next = normalizeStore({
      businessName: "Northside Studio (example)",
      tasks: [{ id: "task-1", title: "Write today's daily summary" }],
      inbox: [{ id: "mail-1" }],
      approvals: [{ id: "appr-1" }],
      lang: "ar",
    });
    expect(next.tasks).toEqual([]);
    expect(next.inbox).toEqual([]);
    expect(next.approvals).toEqual([]);
    expect(next.onboardingCompleted).toBe(false);
    expect(next.lang).toBe("ar");
  });

  it("does not wipe a store that already finished onboarding", () => {
    const base = emptyStore();
    base.onboardingCompleted = true;
    base.businessName = "Northside Studio (example)";
    base.tasks = [{ id: "task-keep", title: "Keep me", sub: "", tag: "auto", lit: 0, kind: "follow-up", done: false, waiting: false, createdAt: new Date().toISOString() }];
    const next = normalizeStore(base);
    expect(next.tasks).toHaveLength(1);
    expect(next.onboardingCompleted).toBe(true);
  });
});
