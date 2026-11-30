import { afterEach, describe, expect, it } from "vitest";
import { MockLanguageModelV4 } from "ai/test";
import {
  BRAIN_MODELS,
  anyBrainReady,
  brainOrder,
  defaultBrainSettings,
  getModelWithFallback,
  normalizeBrainSettings,
  resetBrainDeps,
  setBrainDeps,
} from "@/lib/brain";
import { textResult } from "./helpers";

afterEach(() => {
  resetBrainDeps();
});

function mockModel(id: string) {
  return new MockLanguageModelV4({
    doGenerate: async () => textResult(`ok:${id}`),
  });
}

describe("brain provider selection", () => {
  it("defaults to Gemini 3.5 Flash-Lite", () => {
    const settings = defaultBrainSettings();
    expect(settings.primary).toEqual({ provider: "gemini", model: "gemini-3.5-flash-lite" });
    expect(settings.fallback).toEqual(["gateway"]);
    expect(BRAIN_MODELS.gemini.some((item) => item.id === "gemini-3.5-flash-lite")).toBe(true);
    expect(BRAIN_MODELS.claude.some((item) => item.id === "claude-sonnet-5-5")).toBe(true);
    expect(BRAIN_MODELS.chatgpt.some((item) => item.id === "gpt-5-mini")).toBe(true);
  });

  it("selects the primary provider when it is ready", async () => {
    const created: string[] = [];
    setBrainDeps({
      createModel: async (choice) => {
        created.push(`${choice.provider}:${choice.model}`);
        return mockModel(choice.provider);
      },
    });
    const result = await getModelWithFallback({
      settings: defaultBrainSettings(),
      secrets: { geminiKey: "test-gemini-key" },
    });
    expect(result.provider).toBe("gemini");
    expect(result.modelId).toBe("gemini-3.5-flash-lite");
    expect(result.usedFallback).toBe(false);
    expect(created).toEqual(["gemini:gemini-3.5-flash-lite"]);
  });

  it("uses a per-agent override before the default brain", async () => {
    const settings = defaultBrainSettings();
    settings.agentOverrides = { secretary: { provider: "chatgpt", model: "gpt-5-mini" } };
    const created: string[] = [];
    setBrainDeps({
      createModel: async (choice) => {
        created.push(choice.provider);
        return mockModel(choice.provider);
      },
    });
    const result = await getModelWithFallback({
      settings,
      secrets: { geminiKey: "g", openaiKey: "o" },
      agentId: "secretary",
    });
    expect(result.provider).toBe("chatgpt");
    expect(result.modelId).toBe("gpt-5-mini");
    expect(result.usedFallback).toBe(false);
    expect(created[0]).toBe("chatgpt");
  });
});

describe("brain fallback", () => {
  it("falls back to the next ready provider when the primary fails", async () => {
    const settings = defaultBrainSettings();
    settings.fallback = ["claude", "chatgpt"];
    setBrainDeps({
      createModel: async (choice) => {
        if (choice.provider === "gemini") throw new Error("Gemini is down");
        return mockModel(choice.provider);
      },
    });
    const result = await getModelWithFallback({
      settings,
      secrets: { geminiKey: "g", anthropicKey: "a", openaiKey: "o" },
    });
    expect(result.provider).toBe("claude");
    expect(result.modelId).toBe("claude-sonnet-5-5");
    expect(result.usedFallback).toBe(true);
    expect(result.tried[0]).toMatchObject({ provider: "gemini", ok: false });
    expect(result.tried[1]).toMatchObject({ provider: "claude", ok: true });
  });

  it("skips providers that have no key and continues down the fallback list", async () => {
    const settings = defaultBrainSettings();
    settings.fallback = ["claude", "chatgpt"];
    setBrainDeps({
      createModel: async (choice) => mockModel(choice.provider),
    });
    const result = await getModelWithFallback({
      settings,
      secrets: { geminiKey: "g", openaiKey: "o" },
    });
    // Primary gemini is ready, so it should succeed without skipping. Force primary failure:
    setBrainDeps({
      createModel: async (choice) => {
        if (choice.provider === "gemini") throw new Error("Gemini is down");
        return mockModel(choice.provider);
      },
    });
    const fallback = await getModelWithFallback({
      settings,
      secrets: { geminiKey: "g", openaiKey: "o" },
    });
    expect(fallback.provider).toBe("chatgpt");
    expect(fallback.tried).toEqual([
      expect.objectContaining({ provider: "gemini", ok: false }),
      expect.objectContaining({ provider: "claude", ok: false, error: "Not configured" }),
      expect.objectContaining({ provider: "chatgpt", ok: true }),
    ]);
  });

  it("throws when every provider in the order fails", async () => {
    const settings = defaultBrainSettings();
    settings.fallback = ["claude"];
    setBrainDeps({
      createModel: async () => {
        throw new Error("Provider failed");
      },
    });
    await expect(
      getModelWithFallback({
        settings,
        secrets: { geminiKey: "g", anthropicKey: "a" },
      }),
    ).rejects.toThrow(/No brain could be reached/);
  });

  it("does not treat a default Ollama URL as a live cloud brain", () => {
    const settings = defaultBrainSettings();
    expect(anyBrainReady(settings, {})).toBe(false);
    settings.primary = { provider: "ollama", model: "llama3.2" };
    expect(anyBrainReady(settings, {})).toBe(true);
  });

  it("keeps fallback providers after the intended first choice", () => {
    const settings = normalizeBrainSettings({
      primary: { provider: "claude", model: "claude-haiku-5-5" },
      models: { claude: "claude-haiku-5-5", chatgpt: "gpt-5-mini" },
      fallback: ["gemini", "chatgpt"],
    });
    expect(brainOrder(settings).map((item) => item.provider)).toEqual(["claude", "gemini", "chatgpt"]);
  });
});
