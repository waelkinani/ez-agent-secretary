import { isAuthorized, passcodeRequired } from "@/lib/auth";
import { hasEncryptionKey } from "@/lib/crypto-secrets";
import { hostedSetupIssues, isHosted } from "@/lib/hosted";
import { hasLiveModelAsync, modelSourceAsync } from "@/lib/model";
import { storageKind } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const authorized = await isAuthorized();
  const issues = hostedSetupIssues();
  return Response.json({
    authorized,
    passcodeRequired: passcodeRequired(),
    hasLiveModel: await hasLiveModelAsync(),
    modelSource: await modelSourceAsync(),
    storage: storageKind(),
    hosted: isHosted(),
    setupIssues: issues,
    setupNeeded: issues.length > 0,
    hasEncryptionKey: hasEncryptionKey(),
  });
}
