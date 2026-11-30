import { hostedSetupIssues, isHosted } from "@/lib/hosted";
import { hasLiveModelAsync, modelSourceAsync } from "@/lib/model";
import { storageKind } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    ok: true,
    name: "ez-agent-secretary",
    hasLiveModel: await hasLiveModelAsync(),
    modelSource: await modelSourceAsync(),
    storage: storageKind(),
    hosted: isHosted(),
    setupIssues: hostedSetupIssues(),
  });
}
