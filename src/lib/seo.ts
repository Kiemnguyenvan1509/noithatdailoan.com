import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { TAGS } from "./queries";
import { site } from "@/config/site";

/** Địa chỉ tuyệt đối (https://noithatnhuadailoan.com/...) – dùng cho sitemap, JSON-LD, Open Graph. */
export const absUrl = (path: string) => new URL(path, site.url).toString();

/** JSON-LD an toàn: thoát ký tự "<" để nội dung không thể đóng thẻ <script>. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Dữ liệu cho sitemap.xml (có cache, làm mới khi admin lưu). */
export async function getSitemapData() {
  "use cache";
  cacheTag(TAGS.products, TAGS.categories, TAGS.posts, TAGS.pages);
  cacheLife("hours");
  const [categories, products, posts, pages] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, name: true, images: { select: { url: true }, orderBy: { order: "asc" }, take: 5 } },
    }),
    db.post.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true, thumbnail: true } }),
    db.page.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  return { categories, products, posts, pages };
}
