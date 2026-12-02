import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Phiên đăng nhập admin: cookie httpOnly chứa {uid, exp} + chữ ký HMAC-SHA256 bằng AUTH_SECRET.
 * Không lưu gì nhạy cảm trong cookie; đổi AUTH_SECRET là mọi phiên cũ hết hiệu lực.
 */
const COOKIE = "hh_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 ngày

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET chưa được đặt (cần ít nhất 32 ký tự) trong .env");
  return s;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export type Session = { uid: number; exp: number };

export async function createSession(uid: number) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = Buffer.from(JSON.stringify({ uid, exp })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    // Chỉ bắt buộc HTTPS khi web chạy bằng https:// (bản chạy thử bằng http://IP vẫn đăng nhập được)
    secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function readSession(): Promise<Session | null> {
  // Phiên luôn đọc theo từng request (có so sánh thời gian hết hạn) → không bao giờ dựng sẵn
  await connection();
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    if (typeof data.uid !== "number" || data.exp < Date.now() / 1000) return null;
    return data;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}
