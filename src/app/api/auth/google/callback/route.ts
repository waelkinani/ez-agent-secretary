import { cookies } from "next/headers";
import { requireOwner } from "@/lib/auth";
import { resolveOAuthClient } from "@/lib/app-secrets";
import { completeGoogleOAuth, googleRedirectUri, OAUTH_COOKIE } from "@/lib/google-oauth";
import { googleDrive } from "@/lib/integrations/google";

export const dynamic = "force-dynamic";

function appOrigin(req: Request): string {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || url.host;
  const proto = (req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "http").split(",")[0].trim();
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  const denied = await requireOwner();
  if (denied) {
    return Response.redirect(`${appOrigin(req)}/?error=signin`, 302);
  }
  const url = new URL(req.url);
  const error = url.searchParams.get("error");
  const origin = appOrigin(req);
  if (error) {
    return Response.redirect(`${origin}/?google=denied`, 302);
  }
  const jar = await cookies();
  const raw = jar.get(OAUTH_COOKIE)?.value;
  jar.delete(OAUTH_COOKIE);
  let expected = { state: "", verifier: "" };
  try {
    expected = raw ? (JSON.parse(raw) as { state: string; verifier: string }) : expected;
  } catch {
    expected = { state: "", verifier: "" };
  }
  const { clientId, clientSecret } = await resolveOAuthClient();
  if (!clientId || !clientSecret) {
    return Response.redirect(`${origin}/?google=error`, 302);
  }
  try {
    await completeGoogleOAuth({
      code: url.searchParams.get("code") || "",
      state: url.searchParams.get("state") || "",
      expectedState: expected.state,
      codeVerifier: expected.verifier,
      redirectUri: googleRedirectUri(req),
      clientId,
      clientSecret,
    });
    try {
      await googleDrive.ensureAgentFolders();
    } catch (err) {
      console.warn("Drive folders could not be created yet.", err);
    }
    return Response.redirect(`${origin}/?google=connected`, 302);
  } catch (err) {
    console.warn("Google OAuth callback failed.", err);
    return Response.redirect(`${origin}/?google=error`, 302);
  }
}
