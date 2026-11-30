import { beforeEach, describe, expect, it } from "vitest";
import { applyDemoData, clearDemoData, emptyStore } from "@/lib/demo-data";
import { loadStore, resetMemoryStore, updateStore } from "@/lib/storage";

describe("demo data toggle", () => {
  beforeEach(() => {
    resetMemoryStore(emptyStore());
  });

  it("loads example data only after it is turned on", async () => {
    let store = await loadStore();
    expect(store.tasks).toHaveLength(0);
    store = await updateStore((s) => applyDemoData(s));
    expect(store.demoEnabled).toBe(true);
    expect(store.tasks.length).toBeGreaterThan(0);
    expect(store.inbox.length).toBeGreaterThan(0);
    expect(store.approvals.some((item) => item.demo && item.status === "pending")).toBe(true);
    expect(store.tasks.every((item) => item.demo)).toBe(true);
  });

  it("clears demo data and keeps owner tasks", async () => {
    await updateStore((s) => {
      s.ownerName = "Alex";
      s.businessName = "My Shop";
      s.onboardingCompleted = true;
      s.tasks.push({
        id: "mine",
        title: "Call the lab",
        sub: "Owner task",
        tag: "auto",
        lit: 0,
        kind: "follow-up",
        done: false,
        waiting: false,
        createdAt: new Date().toISOString(),
      });
      applyDemoData(s);
    });
    const cleared = await updateStore((s) => clearDemoData(s));
    expect(cleared.demoEnabled).toBe(false);
    expect(cleared.inbox).toEqual([]);
    expect(cleared.approvals).toEqual([]);
    expect(cleared.tasks).toHaveLength(1);
    expect(cleared.tasks[0].id).toBe("mine");
    expect(cleared.ownerName).toBe("Alex");
    expect(cleared.businessName).toBe("My Shop");
  });
});
