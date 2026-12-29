import { cookies } from "next/headers";
import { adminConfig, isValidSession, SESSION_COOKIE } from "@/lib/admin-session";

export const runtime = "nodejs";

const BACKEND_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
const ALLOWED = new Set([
  "GET history",
  "GET history/export.csv",
  "GET assistant/grounded-summary",
  "POST assistant/chat",
]);

type Context = { params: Promise<{ path: string[] }> };

// Passes admin requests to the backend and adds the key, so the browser never sees it.
async function forward(request: Request, { params }: Context) {
  const config = adminConfig();
  if (!config) return Response.json({ detail: "Admin login is not set up" }, { status: 503 });
  if (!isValidSession((await cookies()).get(SESSION_COOKIE)?.value, config)) {
    return Response.json({ detail: "Sign in again" }, { status: 401 });
  }

  const path = (await params).path.join("/");
  if (!ALLOWED.has(`${request.method} ${path}`)) {
    return Response.json({ detail: "Not found" }, { status: 404 });
  }

  try {
    const reply = await fetch(`${BACKEND_URL}/${path}${new URL(request.url).search}`, {
      method: request.method,
      headers: { "Content-Type": "application/json", "X-Backend-Key": config.backendKey },
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    });
    const headers = new Headers();
    for (const name of ["content-type", "content-disposition"]) {
      const value = reply.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(reply.body, { status: reply.status, headers });
  } catch {
    return Response.json({ detail: "The backend did not answer" }, { status: 502 });
  }
}

export { forward as GET, forward as POST };
