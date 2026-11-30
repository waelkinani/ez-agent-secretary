import { isAuthorized, passcodeRequired } from "@/lib/auth";
import { hasLiveModel, modelSource } from "@/lib/model";
import { storageKind } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const authorized = await isAuthorized();
  return Response.json({
    authorized,
    passcodeRequired: passcodeRequired(),
    hasLiveModel: hasLiveModel(),
    modelSource: modelSource(),
    storage: storageKind(),
  });
}
