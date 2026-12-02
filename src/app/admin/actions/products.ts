"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/queries";
import { bool, checkSlug, int, optStr, str } from "@/lib/admin";
import { cleanHtml } from "@/lib/sanitize";
import { UploadError, deleteUpload, filesFrom, saveImage } from "@/lib/uploads";
import type { ActionResult } from "@/components/admin/client";

function revalidateProducts() {
  updateTag(TAGS.products);
  updateTag(TAGS.categories); // ảnh danh mục trang chủ lấy từ ảnh sản phẩm
}

export async function saveProduct(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id") || undefined;
  const name = str(fd, "name", 200);
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Nhập tên sản phẩm.";

  const { slug, error: slugError } = await checkSlug(str(fd, "slug") || name, { kind: "product", id });
  if (slugError) fieldErrors.slug = slugError;
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại các ô báo lỗi.", fieldErrors };

  const categoryId = int(fd, "categoryId") || null;
  const data = {
    name,
    slug,
    categoryId,
    width: optStr(fd, "width", 50),
    height: optStr(fd, "height", 50),
    depth: optStr(fd, "depth", 50),
    colors: str(fd, "colors", 300)
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
    description: cleanHtml(str(fd, "description", 100_000)) || null,
    isPromo: bool(fd, "isPromo"),
    isNew: bool(fd, "isNew"),
    isActive: bool(fd, "isActive"),
    order: int(fd, "order"),
    seoTitle: optStr(fd, "seoTitle", 200),
    seoDesc: optStr(fd, "seoDesc", 400),
  };

  if (id) {
    await db.product.update({ where: { id }, data });
    revalidateProducts();
    refresh();
    return { ok: true, message: "Đã lưu sản phẩm." };
  }
  const created = await db.product.create({ data });
  revalidateProducts();
  redirect(`/admin/san-pham/${created.id}?moi=1`);
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const images = await db.productImage.findMany({ where: { productId: id }, select: { url: true } });
  await db.product.delete({ where: { id } });
  await Promise.all(images.map((i) => deleteUpload(i.url)));
  revalidateProducts();
  redirect("/admin/san-pham");
}

export async function toggleProductActive(id: number, isActive: boolean) {
  await requireAdmin();
  await db.product.update({ where: { id }, data: { isActive } });
  revalidateProducts();
  refresh();
}

// ---------- Ảnh sản phẩm ----------

export async function uploadProductImages(productId: number, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const product = await db.product.findUnique({ where: { id: productId }, select: { slug: true, name: true } });
  if (!product) return { ok: false, message: "Không tìm thấy sản phẩm." };
  const files = filesFrom(fd, "files");
  if (!files.length) return { ok: false, message: "Chưa chọn ảnh." };

  const last = await db.productImage.findFirst({ where: { productId }, orderBy: { order: "desc" }, select: { order: true } });
  let order = (last?.order ?? -1) + 1;
  const errors: string[] = [];
  for (const file of files) {
    try {
      const url = await saveImage(file, `products/${product.slug}`);
      await db.productImage.create({ data: { productId, url, alt: product.name, order: order++ } });
    } catch (e) {
      errors.push(e instanceof UploadError ? e.message : `Lỗi khi lưu "${file.name}"`);
    }
  }
  revalidateProducts();
  refresh();
  const saved = files.length - errors.length;
  return errors.length
    ? { ok: saved > 0, message: `Đã thêm ${saved} ảnh. ${errors.join("; ")}` }
    : { ok: true, message: `Đã thêm ${saved} ảnh.` };
}

export async function reorderProductImages(productId: number, orderedIds: number[]) {
  await requireAdmin();
  await db.$transaction(
    orderedIds.map((id, order) => db.productImage.updateMany({ where: { id, productId }, data: { order } })),
  );
  revalidateProducts();
  refresh();
}

export async function deleteProductImage(imageId: number) {
  await requireAdmin();
  const img = await db.productImage.delete({ where: { id: imageId } }).catch(() => null);
  if (img) await deleteUpload(img.url);
  revalidateProducts();
  refresh();
}
