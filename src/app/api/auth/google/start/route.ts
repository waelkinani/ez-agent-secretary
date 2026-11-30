import { cookies } from "next/headers";
import { requireOwner } from "@/lib/auth";
import { resolveOAuthClient } from "@/lib/app-secrets";
import { hasEncryptionKey } from "@/lib/crypto-secrets";
import { authorizationUrl, googleRedirectUri, newPkce, OAUTH_COOKIE } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  if (!hasEncryptionKey()) {
    return Response.json(
      { error: "ENCRYPTION_KEY is not set. Add it in your env vars or run npm run setup, then try again." },
      { status: 400 },
    );
  }
  const { clientId, clientSecret } = await resolveOAuthClient();
  if (!clientId || !clientSecret) {
    return Response.json(
      { error: "Add your Google client ID and secret in Settings, Keys, first. See docs/connect-google.md." },
      { status: 400 },
    );
  }
  const redirectUri = googleRedirectUri(req);
  const pkce = newPkce();
  const jar = await cookies();
  jar.set(OAUTH_COOKIE, JSON.stringify({ state: pkce.state, verifier: pkce.verifier }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  const url = authorizationUrl({
    clientId,
    redirectUri,
    state: pkce.state,
    challenge: pkce.challenge,
  });
  return Response.redirect(url, 302);
}
