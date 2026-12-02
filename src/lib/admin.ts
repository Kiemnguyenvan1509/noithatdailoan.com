import "server-only";
import { db } from "./db";
import { RESERVED_SLUGS, slugify } from "./slug";

/** Tiện ích cho Server Action của admin: đọc form, kiểm tra slug. */

export const str = (fd: FormData, key: string, max = 300) => String(fd.get(key) ?? "").trim().slice(0, max);
export const optStr = (fd: FormData, key: string, max = 300) => str(fd, key, max) || null;
export const bool = (fd: FormData, key: string) => fd.get(key) === "on" || fd.get(key) === "true";
export const int = (fd: FormData, key: string, fallback = 0) => {
  const n = parseInt(String(fd.get(key) ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
};

type Owner = { kind: "category" | "product" | "post" | "page"; id?: number };

/**
 * Mọi thứ dùng chung URL một cấp (/slug), nên slug phải không trùng giữa
 * danh mục, sản phẩm, bài viết, trang – và không trùng đường dẫn cố định.
 * Trả về thông báo lỗi, hoặc null nếu dùng được.
 */
export async function checkSlug(rawSlug: string, owner: Owner): Promise<{ slug: string; error: string | null }> {
  const slug = slugify(rawSlug);
  if (!slug) return { slug, error: "Đường dẫn (slug) không được để trống." };
  if (RESERVED_SLUGS.has(slug)) return { slug, error: `"${slug}" là đường dẫn hệ thống, hãy chọn tên khác.` };

  const notSelf = (kind: Owner["kind"]) => (owner.kind === kind && owner.id ? { id: { not: owner.id } } : {});
  const [c, p, po, pa] = await Promise.all([
    db.category.findFirst({ where: { slug, ...notSelf("category") }, select: { name: true } }),
    db.product.findFirst({ where: { slug, ...notSelf("product") }, select: { name: true } }),
    db.post.findFirst({ where: { slug, ...notSelf("post") }, select: { title: true } }),
    db.page.findFirst({ where: { slug, ...notSelf("page") }, select: { title: true } }),
  ]);
  const taken = c ? `danh mục "${c.name}"` : p ? `sản phẩm "${p.name}"` : po ? `bài viết "${po.title}"` : pa ? `trang "${pa.title}"` : null;
  return { slug, error: taken ? `Đường dẫn "${slug}" đã được dùng cho ${taken}.` : null };
}
