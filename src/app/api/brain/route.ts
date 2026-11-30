import { requireOwner } from "@/lib/auth";
import { resolveBrainSecrets, secretStatus } from "@/lib/app-secrets";
import {
  BRAIN_MODELS,
  OLLAMA_SUGGESTIONS,
  PROVIDER_LABELS,
  normalizeBrainSettings,
} from "@/lib/brain";
import { loadBrainContext } from "@/lib/model";
import { updateStore } from "@/lib/storage";
import type { BrainSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

async function payload() {
  const { settings } = await loadBrainContext();
  const secrets = await resolveBrainSecrets();
  return {
    settings,
    catalog: BRAIN_MODELS,
    ollamaSuggestions: OLLAMA_SUGGESTIONS,
    labels: PROVIDER_LABELS,
    keys: {
      gemini: secretStatus(secrets.geminiKey),
      claude: secretStatus(secrets.anthropicKey),
      chatgpt: secretStatus(secrets.openaiKey),
      gateway: secretStatus(secrets.gatewayKey),
    },
  };
}

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  return Response.json(await payload());
}

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = (await req.json()) as { settings?: BrainSettings };
  const settings = normalizeBrainSettings(body.settings);
  await updateStore((store) => {
    store.brain = settings;
  });
  return Response.json(await payload());
}
