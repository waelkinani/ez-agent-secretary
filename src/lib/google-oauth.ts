import { createHash, randomBytes } from "node:crypto";
import { encryptString, decryptString, hasEncryptionKey } from "@/lib/crypto-secrets";
import { resolveOAuthClient } from "@/lib/app-secrets";
import { googleJson } from "@/lib/google-http";
import { loadStore, updateStore } from "@/lib/storage";
import type { GoogleConnectionPublic, GoogleTokenSet } from "@/lib/types";

export const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/drive.file",
];

export const OAUTH_COOKIE = "ez_google_oauth";

export function googleRedirectUri(request: Request): string {
  const fromEnv = process.env.GOOGLE_OAUTH_REDIRECT_URI?.trim();
  if (fromEnv) return fromEnv;
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") || url.host;
  const proto = (request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "http").split(",")[0].trim();
  return `${proto}://${host}/api/auth/google/callback`;
}

export function newPkce(): { verifier: string; challenge: string; state: string } {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const state = randomBytes(16).toString("base64url");
  return { verifier, challenge, state };
}

export function authorizationUrl(opts: {
  clientId: string;
  redirectUri: string;
  state: string;
  challenge: string;
}): string {
  const params = new URLSearchParams({
    client_id: opts.clientId,
    redirect_uri: opts.redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    state: opts.state,
    code_challenge: opts.challenge,
    code_challenge_method: "S256",
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
};

type UserInfo = {
  email?: string;
  sub?: string;
};

export async function exchangeGoogleCode(opts: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
  existingRefreshToken?: string;
}): Promise<GoogleTokenSet> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: opts.code,
    redirect_uri: opts.redirectUri,
    client_id: opts.clientId,
    client_secret: opts.clientSecret,
    code_verifier: opts.codeVerifier,
  });
  const token = await googleJson<TokenResponse>("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!token.access_token) {
    throw new Error("Google did not return an access token.");
  }
  const refreshToken = token.refresh_token || opts.existingRefreshToken;
  if (!refreshToken) {
    throw new Error("Google did not return a refresh token. Try connecting again and make sure you approve the consent screen.");
  }
  const info = await googleJson<UserInfo>("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  const scopes = (token.scope || GOOGLE_SCOPES.join(" ")).split(/\s+/).filter(Boolean);
  return {
    accessToken: token.access_token,
    refreshToken,
    expiry: Date.now() + Math.max(30, token.expires_in || 3600) * 1000,
    scopes,
    email: info.email || "",
    tokenType: token.token_type,
  };
}

export async function refreshGoogleAccess(tokens: GoogleTokenSet, clientId: string, clientSecret: string): Promise<GoogleTokenSet> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: tokens.refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  });
  const token = await googleJson<TokenResponse>("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!token.access_token) {
    throw new Error("Google did not refresh the access token.");
  }
  return {
    ...tokens,
    accessToken: token.access_token,
    expiry: Date.now() + Math.max(30, token.expires_in || 3600) * 1000,
    scopes: token.scope ? token.scope.split(/\s+/).filter(Boolean) : tokens.scopes,
    tokenType: token.token_type || tokens.tokenType,
  };
}

export async function saveGoogleTokens(tokens: GoogleTokenSet): Promise<void> {
  if (!hasEncryptionKey()) {
    throw new Error("ENCRYPTION_KEY is not set, so Google tokens cannot be stored.");
  }
  await updateStore((store) => {
    store.googleTokensEnc = encryptString(JSON.stringify(tokens));
    store.googleEmail = tokens.email;
    store.googleScopes = tokens.scopes;
    store.googleConnectedAt = new Date().toISOString();
  });
}

export async function readGoogleTokens(): Promise<GoogleTokenSet | null> {
  if (!hasEncryptionKey()) return null;
  const store = await loadStore();
  if (!store.googleTokensEnc) return null;
  try {
    return JSON.parse(decryptString(store.googleTokensEnc)) as GoogleTokenSet;
  } catch {
    return null;
  }
}

export async function clearGoogleTokens(): Promise<void> {
  await updateStore((store) => {
    delete store.googleTokensEnc;
    delete store.googleEmail;
    delete store.googleScopes;
    delete store.googleConnectedAt;
    delete store.driveFolders;
  });
}

export async function isGoogleConnected(): Promise<boolean> {
  const tokens = await readGoogleTokens();
  return Boolean(tokens?.refreshToken);
}

export async function getValidAccessToken(): Promise<GoogleTokenSet | null> {
  const current = await readGoogleTokens();
  if (!current) return null;
  if (current.expiry - 60_000 > Date.now()) return current;
  const { clientId, clientSecret } = await resolveOAuthClient();
  if (!clientId || !clientSecret) return current;
  const next = await refreshGoogleAccess(current, clientId, clientSecret);
  await saveGoogleTokens(next);
  return next;
}

export async function googleConnectionPublic(): Promise<GoogleConnectionPublic> {
  const store = await loadStore();
  if (!store.googleTokensEnc && !store.googleEmail) {
    return { connected: false };
  }
  return {
    connected: Boolean(store.googleTokensEnc || store.googleEmail),
    email: store.googleEmail,
    scopes: store.googleScopes,
    connectedAt: store.googleConnectedAt,
  };
}

export async function completeGoogleOAuth(opts: {
  code: string;
  state: string;
  expectedState: string;
  codeVerifier: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<GoogleTokenSet> {
  if (!opts.code) throw new Error("Google did not return an authorization code.");
  if (!opts.state || opts.state !== opts.expectedState) {
    throw new Error("The Google sign-in could not be verified. Try Connect with Google again.");
  }
  const existing = await readGoogleTokens();
  const tokens = await exchangeGoogleCode({
    code: opts.code,
    codeVerifier: opts.codeVerifier,
    redirectUri: opts.redirectUri,
    clientId: opts.clientId,
    clientSecret: opts.clientSecret,
    existingRefreshToken: existing?.refreshToken,
  });
  await saveGoogleTokens(tokens);
  return tokens;
}
