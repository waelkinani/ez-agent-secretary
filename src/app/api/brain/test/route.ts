import { generateText } from "ai";
import { requireOwner } from "@/lib/auth";
import { getModelWithFallback, normalizeBrainSettings, PROVIDER_LABELS } from "@/lib/brain";
import { loadBrainContext } from "@/lib/model";
import type { BrainSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as { settings?: BrainSettings; agentId?: string };
  const current = await loadBrainContext();
  const settings = body.settings ? normalizeBrainSettings(body.settings) : current.settings;
  try {
    const result = await getModelWithFallback({
      settings,
      secrets: current.secrets,
      agentId: body.agentId,
      probe: async (model) => {
        await generateText({ model, prompt: "Reply with the single word ok." });
      },
    });
    return Response.json({
      ok: true,
      provider: result.provider,
      label: PROVIDER_LABELS[result.provider],
      model: result.modelId,
      usedFallback: result.usedFallback,
      tried: result.tried,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "No brain could be reached.";
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
}
