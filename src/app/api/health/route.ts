import { hasLiveModel, modelSource } from "@/lib/model";
import { storageKind } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    ok: true,
    name: "ez-agent-secretary",
    hasLiveModel: hasLiveModel(),
    modelSource: modelSource(),
    storage: storageKind(),
  });
}
