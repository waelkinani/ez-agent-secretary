import { checkPasscode, passcodeRequired, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!passcodeRequired()) {
    return Response.json({ ok: true, open: true });
  }
  const body = (await req.json().catch(() => ({}))) as { passcode?: string };
  if (!checkPasscode(body.passcode || "")) {
    return Response.json({ error: "That passcode is not correct." }, { status: 401 });
  }
  await setSessionCookie();
  return Response.json({ ok: true });
}
