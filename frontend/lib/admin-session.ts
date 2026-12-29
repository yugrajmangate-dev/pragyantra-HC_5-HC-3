import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin_session";
export const SESSION_SECONDS = 8 * 60 * 60;

export function matches(given: unknown, expected: string): boolean {
  if (typeof given !== "string") return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(given), hash(expected));
}

// The settings every admin request needs, or null when the server is not set up.
export function adminConfig() {
  const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password, BACKEND_API_KEY: backendKey } = process.env;
  return username && password && backendKey ? { username, password, backendKey } : null;
}

type AdminConfig = NonNullable<ReturnType<typeof adminConfig>>;

// Changing the password or the key signs everyone out.
function sign(expires: string, config: AdminConfig): string {
  return createHmac("sha256", `${config.backendKey}\n${config.password}`).update(expires).digest("base64url");
}

export function createSession(config: AdminConfig): string {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, config)}`;
}

export function isValidSession(token: string | undefined, config: AdminConfig): boolean {
  const [expires, signature] = (token ?? "").split(".");
  return Boolean(signature) && matches(signature, sign(expires, config)) && Number(expires) > Date.now();
}
