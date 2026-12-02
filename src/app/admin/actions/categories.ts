"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/queries";
import { bool, checkSlug, int, str } from "@/lib/admin";
import { UploadError, deleteUpload, saveImage } from "@/lib/uploads";
import type { ActionResult } from "@/components/admin/client";

function revalidate() {
  updateTag(TAGS.categories);
  updateTag(TAGS.products);
}

export async function saveCategory(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id") || undefined;
  const name = str(fd, "name", 120);
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Nhập tên danh mục.";
  const { slug, error } = await checkSlug(str(fd, "slug") || name, { kind: "category", id });
  if (error) fieldErrors.slug = error;

  const parentId = int(fd, "parentId") || null;
  if (id && parentId) {
    // Không cho chọn chính nó hoặc danh mục con của nó làm cha (tránh vòng lặp)
    const all = await db.category.findMany({ select: { id: true, parentId: true } });
    let p: number | null = parentId;
    while (p) {
      if (p === id) {
        fieldErrors.parentId = "Không thể chọn danh mục con của chính nó làm danh mục cha.";
        break;
      }
      p = all.find((c) => c.id === p)?.parentId ?? null;
    }
  }
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors };

  const current = id ? await db.category.findUnique({ where: { id }, select: { image: true } }) : null;
  let image = current?.image ?? null;
  const file = fd.get("image");
  try {
    if (file instanceof File && file.size > 0) {
      const url = await saveImage(file, "categories", 900);
      await deleteUpload(image);
      image = url;
    } else if (bool(fd, "removeImage")) {
      await deleteUpload(image);
      image = null;
    }
  } catch (e) {
    return { ok: false, message: e instanceof UploadError ? e.message : "Không lưu được ảnh." };
  }

  const data = { name, slug, parentId, image, order: int(fd, "order"), isActive: bool(fd, "isActive") };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  revalidate();
  if (!id) redirect("/admin/danh-muc?ok=1");
  refresh();
  return { ok: true, message: "Đã lưu danh mục." };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  const children = await db.category.count({ where: { parentId: id } });
  if (children > 0) redirect(`/admin/danh-muc?sua=${id}&loi=con`);
  const cat = await db.category.delete({ where: { id } });
  await deleteUpload(cat.image);
  revalidate();
  redirect("/admin/danh-muc");
}
