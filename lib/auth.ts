import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "cv_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 ngày

// Tài khoản admin duy nhất lấy từ env: ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET.
export function authConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && (process.env.AUTH_SECRET?.length ?? 0) >= 16,
  );
}

const sha = (s: string) => createHash("sha256").update(s).digest();

export function checkCredentials(username: string, password: string): boolean {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  // Hash trước để so sánh hằng thời gian, không lộ độ dài.
  const okUser = timingSafeEqual(sha(username), sha(u));
  const okPass = timingSafeEqual(sha(password), sha(p));
  return okUser && okPass;
}

// Khoá ký gồm cả mật khẩu: đổi mật khẩu trong env sẽ vô hiệu hoá mọi phiên cũ.
const sign = (payload: string) =>
  createHmac("sha256", `${process.env.AUTH_SECRET}:${process.env.ADMIN_PASSWORD}`).update(payload).digest("base64url");

export function createSessionToken(): string {
  const payload = Buffer.from(JSON.stringify({ sub: "admin", exp: Date.now() + SESSION_MAX_AGE * 1000 })).toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !authConfigured()) return false;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return sub === "admin" && typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}
