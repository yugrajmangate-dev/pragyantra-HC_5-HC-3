import { cookies } from "next/headers";
import { adminConfig, createSession, isValidSession, matches, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/admin-session";

export const runtime = "nodejs";

// Lets the page keep the admin signed in after a reload.
export async function GET() {
  const config = adminConfig();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return Response.json({ signedIn: Boolean(config && isValidSession(token, config)) });
}

export async function POST(request: Request) {
  const config = adminConfig();
  if (!config) {
    return Response.json({ error: "Admin login is not set up" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const userOk = matches(body?.username, config.username);
  const passwordOk = matches(body?.password, config.password);
  if (!userOk || !passwordOk) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  (await cookies()).set(SESSION_COOKIE, createSession(config), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: SESSION_SECONDS,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/api" });
  return Response.json({ ok: true });
}
