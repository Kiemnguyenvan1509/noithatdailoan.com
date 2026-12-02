"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import { LOGIN_PATH } from "@/lib/auth/dal";

export type LoginState = { error?: string; email?: string } | null;

// Chặn dò mật khẩu: tối đa 5 lần sai / 15 phút cho mỗi IP.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const fails = new Map<string, number[]>();

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const next = String(formData.get("next") ?? "");

  const h = await headers();
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
  const now = Date.now();
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_FAILS) {
    return { error: "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.", email };
  }

  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !ok) {
    recent.push(now);
    fails.set(ip, recent);
    return { error: "Email hoặc mật khẩu không đúng.", email };
  }

  fails.delete(ip);
  await createSession(user.id);
  // Chỉ cho chuyển hướng về đường dẫn nội bộ của admin (chống open redirect)
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await deleteSession();
  redirect(LOGIN_PATH);
}
