import "server-only";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readSession } from "./session";

export const LOGIN_PATH = "/admin/dang-nhap";

/**
 * Lớp kiểm tra quyền (Data Access Layer): MỌI trang admin và MỌI Server Action của admin
 * đều phải gọi hàm này – không dựa vào việc layout đã kiểm tra.
 */
export async function requireAdmin() {
  const session = await readSession();
  if (!session) redirect(LOGIN_PATH);
  const user = await db.user.findUnique({ where: { id: session.uid }, select: { id: true, email: true, name: true } });
  if (!user) redirect(LOGIN_PATH);
  return user;
}
