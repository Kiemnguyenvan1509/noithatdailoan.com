"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/queries";
import { int, optStr, str } from "@/lib/admin";
import { cleanHtml } from "@/lib/sanitize";
import type { ActionResult } from "@/components/admin/client";

/** Sửa trang tĩnh (Giới thiệu, chính sách). Đường dẫn cố định nên không cho đổi/xoá. */
export async function savePage(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id");
  const title = str(fd, "title", 200);
  const content = cleanHtml(str(fd, "content", 300_000));
  const fieldErrors: Record<string, string> = {};
  if (title.length < 2) fieldErrors.title = "Nhập tiêu đề trang.";
  if (!content) fieldErrors.content = "Trang chưa có nội dung.";
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors };

  await db.page.update({
    where: { id },
    data: { title, content, seoTitle: optStr(fd, "seoTitle", 200), seoDesc: optStr(fd, "seoDesc", 400) },
  });
  updateTag(TAGS.pages);
  refresh();
  return { ok: true, message: "Đã lưu trang." };
}
