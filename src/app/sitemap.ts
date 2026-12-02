import type { MetadataRoute } from "next";
import { absUrl, getSitemapData } from "@/lib/seo";

/** /sitemap.xml – mọi trang công khai + ảnh sản phẩm (image sitemap) để Google Hình ảnh tìm thấy. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products, posts, pages } = await getSitemapData();
  const latest = (dates: Date[]) => (dates.length ? new Date(Math.max(...dates.map((d) => +d))) : undefined);
  const productUpdated = latest(products.map((p) => p.updatedAt));
  const postUpdated = latest(posts.map((p) => p.updatedAt));

  return [
    { url: absUrl("/"), lastModified: productUpdated, changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/san-pham"), lastModified: productUpdated, changeFrequency: "weekly", priority: 0.9 },
    { url: absUrl("/khuyen-mai"), lastModified: productUpdated, changeFrequency: "weekly", priority: 0.8 },
    { url: absUrl("/tin-tuc"), lastModified: postUpdated, changeFrequency: "weekly", priority: 0.6 },
    { url: absUrl("/lien-he"), changeFrequency: "yearly", priority: 0.6 },
    ...categories.map((c) => ({
      url: absUrl(`/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absUrl(`/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: p.images.map((i) => absUrl(i.url)),
    })),
    ...posts.map((p) => ({
      url: absUrl(`/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      ...(p.thumbnail ? { images: [absUrl(p.thumbnail)] } : {}),
    })),
    ...pages.map((p) => ({
      url: absUrl(`/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "yearly" as const,
      priority: p.slug === "gioi-thieu" ? 0.6 : 0.3,
    })),
  ];
}
