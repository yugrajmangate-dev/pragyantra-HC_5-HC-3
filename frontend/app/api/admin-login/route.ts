import { createHash, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

function matches(given: unknown, expected: string): boolean {
  if (typeof given !== "string") return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(given), hash(expected));
}

export async function POST(request: Request) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    return Response.json({ error: "Admin login is not set up" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const userOk = matches(body?.username, username);
  const passwordOk = matches(body?.password, password);
  if (!userOk || !passwordOk) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }
  return Response.json({ ok: true });
}
