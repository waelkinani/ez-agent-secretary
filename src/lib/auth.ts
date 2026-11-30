import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ez_owner";

export function passcodeRequired(): boolean {
  return Boolean(process.env.OWNER_PASSCODE && process.env.OWNER_PASSCODE.trim());
}

function signingKey(): string {
  return process.env.OWNER_SESSION_SECRET || process.env.OWNER_PASSCODE || "local-dev-only";
}

export function sessionToken(): string {
  const pass = process.env.OWNER_PASSCODE || "";
  return createHmac("sha256", signingKey()).update(`ez-agent-secretary:${pass}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function checkPasscode(input: string): boolean {
  const expected = process.env.OWNER_PASSCODE || "";
  if (!expected) return true;
  return safeEqual(input, expected);
}

export async function readSessionCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value;
}

export async function isAuthorized(): Promise<boolean> {
  if (!passcodeRequired()) return true;
  const value = await readSessionCookie();
  if (!value) return false;
  return safeEqual(value, sessionToken());
}

export async function setSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function requireOwner(): Promise<Response | null> {
  if (await isAuthorized()) return null;
  return Response.json({ error: "Sign in with your owner passcode first." }, { status: 401 });
}
