"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/queries";
import { bool, checkSlug, int, optStr, str } from "@/lib/admin";
import { cleanHtml } from "@/lib/sanitize";
import { UploadError, deleteUpload, saveImage } from "@/lib/uploads";
import type { ActionResult } from "@/components/admin/client";

/** Lấy tóm tắt từ các đoạn văn đầu nếu người viết để trống. */
function autoExcerpt(html: string) {
  const text = [...html.matchAll(/<p>(.*?)<\/p>/g)]
    .map((m) => m[1].replace(/<[^>]+>/g, " "))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 220 ? text.slice(0, 220).replace(/\s\S*$/, "") + "…" : text;
}

export async function savePost(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id") || undefined;
  const title = str(fd, "title", 250);
  const content = cleanHtml(str(fd, "content", 300_000));
  const fieldErrors: Record<string, string> = {};
  if (title.length < 5) fieldErrors.title = "Nhập tiêu đề bài viết.";
  if (!content) fieldErrors.content = "Bài viết chưa có nội dung.";
  const { slug, error } = await checkSlug(str(fd, "slug") || title, { kind: "post", id });
  if (error) fieldErrors.slug = error;
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors };

  const current = id ? await db.post.findUnique({ where: { id }, select: { thumbnail: true } }) : null;
  let thumbnail = current?.thumbnail ?? null;
  const file = fd.get("thumbnail");
  try {
    if (file instanceof File && file.size > 0) {
      const url = await saveImage(file, "posts", 1400);
      await deleteUpload(thumbnail);
      thumbnail = url;
    } else if (bool(fd, "removeThumbnail")) {
      await deleteUpload(thumbnail);
      thumbnail = null;
    }
  } catch (e) {
    return { ok: false, message: e instanceof UploadError ? e.message : "Không lưu được ảnh." };
  }

  const dateStr = str(fd, "publishedAt", 30);
  // Ô "Ngày đăng" là giờ Việt Nam (không kèm múi giờ) → gắn +07:00 để server ở UTC vẫn hiểu đúng
  const publishedAt = dateStr ? new Date(/[zZ+]/.test(dateStr.slice(10)) ? dateStr : `${dateStr}:00+07:00`) : new Date();
  const data = {
    title,
    slug,
    content,
    thumbnail,
    excerpt: optStr(fd, "excerpt", 500) ?? autoExcerpt(content),
    isPublished: bool(fd, "isPublished"),
    publishedAt: Number.isNaN(+publishedAt) ? new Date() : publishedAt,
    seoTitle: optStr(fd, "seoTitle", 200),
    seoDesc: optStr(fd, "seoDesc", 400),
  };

  if (id) await db.post.update({ where: { id }, data });
  const created = id ? null : await db.post.create({ data });
  updateTag(TAGS.posts);
  if (created) redirect(`/admin/tin-tuc/${created.id}?moi=1`);
  refresh();
  return { ok: true, message: "Đã lưu bài viết." };
}

export async function deletePost(id: number) {
  await requireAdmin();
  const post = await db.post.delete({ where: { id } });
  await deleteUpload(post.thumbnail);
  updateTag(TAGS.posts);
  redirect("/admin/tin-tuc");
}
