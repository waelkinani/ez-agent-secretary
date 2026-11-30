import { ToolLoopAgent } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { secretaryToolApproval } from "@/lib/approvals";
import { encryptString } from "@/lib/crypto-secrets";
import { resetGoogleFetch, setGoogleFetch } from "@/lib/google-http";
import { completeGoogleOAuth, readGoogleTokens } from "@/lib/google-oauth";
import { loadStore, resetMemoryStore, updateStore } from "@/lib/storage";
import { createSecretaryTools } from "@/lib/tools";
import { emptyStore } from "@/lib/demo-data";
import type { GoogleTokenSet } from "@/lib/types";
import { textResult, toolCallResult } from "./helpers";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Google OAuth callback token storage", () => {
  beforeEach(() => {
    resetMemoryStore(emptyStore());
    process.env.GOOGLE_OAUTH_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_OAUTH_CLIENT_SECRET = "test-client-secret";
  });

  afterEach(() => {
    resetGoogleFetch();
    delete process.env.GOOGLE_OAUTH_CLIENT_ID;
    delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  });

  it("stores encrypted tokens and only exposes the email publicly", async () => {
    setGoogleFetch(async (url) => {
      if (url.includes("oauth2.googleapis.com/token")) {
        return jsonResponse({
          access_token: "access-token-value",
          refresh_token: "refresh-token-value",
          expires_in: 3600,
          token_type: "Bearer",
          scope: "openid email https://www.googleapis.com/auth/gmail.readonly",
        });
      }
      if (url.includes("userinfo")) {
        return jsonResponse({ email: "owner@example.com", sub: "1" });
      }
      throw new Error(`Unexpected URL ${url}`);
    });

    const tokens = await completeGoogleOAuth({
      code: "auth-code",
      state: "state-1",
      expectedState: "state-1",
      codeVerifier: "verifier-1",
      redirectUri: "http://localhost:3000/api/auth/google/callback",
      clientId: "test-client-id",
      clientSecret: "test-client-secret",
    });

    expect(tokens.email).toBe("owner@example.com");
    const store = await loadStore();
    expect(store.googleEmail).toBe("owner@example.com");
    expect(store.googleTokensEnc).toBeTruthy();
    const raw = JSON.stringify(store);
    expect(raw).not.toContain("refresh-token-value");
    expect(raw).not.toContain("access-token-value");
    const saved = await readGoogleTokens();
    expect(saved?.refreshToken).toBe("refresh-token-value");
    expect(saved?.email).toBe("owner@example.com");
  });

  it("rejects a mismatched OAuth state", async () => {
    await expect(
      completeGoogleOAuth({
        code: "auth-code",
        state: "nope",
        expectedState: "state-1",
        codeVerifier: "verifier-1",
        redirectUri: "http://localhost:3000/api/auth/google/callback",
        clientId: "test-client-id",
        clientSecret: "test-client-secret",
      }),
    ).rejects.toThrow(/verified/i);
  });
});

describe("approval gating for live Google send and calendar create", () => {
  const calls: string[] = [];

  beforeEach(async () => {
    calls.length = 0;
    const store = resetMemoryStore(emptyStore());
    const tokens: GoogleTokenSet = {
      accessToken: "access-token-value",
      refreshToken: "refresh-token-value",
      expiry: Date.now() + 60 * 60 * 1000,
      scopes: ["https://www.googleapis.com/auth/gmail.compose", "https://www.googleapis.com/auth/calendar.events"],
      email: "owner@example.com",
    };
    store.googleTokensEnc = encryptString(JSON.stringify(tokens));
    store.googleEmail = tokens.email;
    store.googleScopes = tokens.scopes;
    setGoogleFetch(async (url, init) => {
      calls.push(`${init?.method || "GET"} ${url}`);
      if (url.includes("/messages/send")) {
        return jsonResponse({ id: "msg-sent-1" });
      }
      if (url.includes("/calendars/primary/events") && init?.method === "POST") {
        return jsonResponse({ id: "evt-1" });
      }
      if (url.includes("/gmail/v1/users/me/messages?")) {
        return jsonResponse({ messages: [] });
      }
      throw new Error(`Unexpected URL ${url}`);
    });
  });

  afterEach(() => {
    resetGoogleFetch();
  });

  it("does not send until the owner approves, then sends once", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallResult("sendEmail", {
          to: "alex@example.com",
          subject: "Re: Saturday",
          body: "Saturday is open.",
        }),
        textResult("The send is waiting for your OK."),
      ],
    });
    const tools = createSecretaryTools();
    const sentBefore = (await loadStore()).sentMail.length;
    const agent = new ToolLoopAgent({
      model,
      instructions: "You are a secretary test double.",
      tools,
      toolApproval: secretaryToolApproval,
    });
    const result = await agent.generate({ prompt: "Send the Saturday reply now." });
    expect((await loadStore()).sentMail.length).toBe(sentBefore);
    expect(calls.some((item) => item.includes("/messages/send"))).toBe(false);
    const requests = result.content.filter((part) => part.type === "tool-approval-request");
    expect(requests.length).toBeGreaterThan(0);
    const request = requests[0];
    if (request.type !== "tool-approval-request") throw new Error("expected approval request");

    await agent.generate({
      messages: [
        { role: "user", content: "Send the Saturday reply now." },
        ...result.responseMessages,
        { role: "tool", content: [{ type: "tool-approval-response", approvalId: request.approvalId, approved: true }] },
      ],
    });

    expect((await loadStore()).sentMail.length).toBe(sentBefore + 1);
    expect((await loadStore()).sentMail[0]?.demo).toBe(false);
    expect(calls.some((item) => item.includes("/messages/send"))).toBe(true);
  });

  it("does not create a calendar event until the owner approves", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallResult("addCalendarEvent", {
          title: "Portrait session",
          when: "2026-12-05T10:30:00.000Z",
        }),
        textResult("The calendar event is waiting for your OK."),
      ],
    });
    const agent = new ToolLoopAgent({
      model,
      instructions: "You are a secretary test double.",
      tools: createSecretaryTools(),
      toolApproval: secretaryToolApproval,
    });
    const result = await agent.generate({ prompt: "Add a portrait session on Saturday." });
    expect(calls.some((item) => item.includes("/calendars/primary/events") && item.startsWith("POST"))).toBe(false);
    const request = result.content.find((part) => part.type === "tool-approval-request");
    if (!request || request.type !== "tool-approval-request") throw new Error("expected approval request");
    await agent.generate({
      messages: [
        { role: "user", content: "Add a portrait session on Saturday." },
        ...result.responseMessages,
        { role: "tool", content: [{ type: "tool-approval-response", approvalId: request.approvalId, approved: true }] },
      ],
    });
    expect(calls.some((item) => item.includes("/calendars/primary/events") && item.startsWith("POST"))).toBe(true);
    const store = await loadStore();
    expect(store.calendar.some((item) => item.source === "google" && item.title === "Portrait session")).toBe(true);
  });
});
