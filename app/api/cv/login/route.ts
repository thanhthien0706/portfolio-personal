import { NextResponse } from "next/server";
import { authConfigured, checkCredentials, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

export async function POST(req: Request) {
  if (!authConfigured()) {
    return NextResponse.json(
      { error: "Chưa cấu hình ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET (>= 16 ký tự) trong env." },
      { status: 500 },
    );
  }

  let body: { username?: unknown; password?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    // body rỗng/sai định dạng -> coi như thông tin đăng nhập sai
  }

  const ok = checkCredentials(String(body.username ?? ""), String(body.password ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)); // làm chậm dò mật khẩu
    return NextResponse.json({ error: "Sai tài khoản hoặc mật khẩu." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
