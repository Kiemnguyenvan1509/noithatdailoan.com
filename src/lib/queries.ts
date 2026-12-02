import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import type { ProductCardData } from "@/components/ui/ProductCard";
import type { PostCardData } from "@/components/ui/PostCard";

/**
 * Lớp đọc dữ liệu cho phần web công khai.
 * Mọi hàm đều được cache ("use cache") và gắn tag; admin sẽ gọi updateTag(tag) sau khi lưu.
 */
export const TAGS = {
  products: "products",
  categories: "categories",
  posts: "posts",
  pages: "pages",
  settings: "settings",
} as const;

const productCardSelect = {
  name: true,
  slug: true,
  width: true,
  height: true,
  depth: true,
  isPromo: true,
  isNew: true,
  images: { select: { url: true }, orderBy: { order: "asc" as const }, take: 1 },
};

type ProductRow = {
  name: string;
  slug: string;
  width: string | null;
  height: string | null;
  depth: string | null;
  isPromo: boolean;
  isNew: boolean;
  images: { url: string }[];
};

export function sizeChips(p: Pick<ProductRow, "width" | "height" | "depth">) {
  return [
    p.width && `Ngang ${p.width}`,
    p.height && `Cao ${p.height}`,
    p.depth && `Sâu ${p.depth}`,
  ].filter(Boolean) as string[];
}

function toCard(p: ProductRow): ProductCardData {
  return {
    name: p.name,
    slug: p.slug,
    image: p.images[0]?.url ?? null,
    sizes: sizeChips(p),
    isPromo: p.isPromo,
    isNew: p.isNew,
  };
}

export async function getPromoProducts(limit = 8) {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { isActive: true, isPromo: true },
    orderBy: [{ order: "asc" }, { id: "desc" }],
    take: limit,
    select: productCardSelect,
  });
  return rows.map(toCard);
}

export async function getNewProducts(limit = 8) {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { isActive: true, isNew: true },
    orderBy: [{ order: "asc" }, { id: "desc" }],
    take: limit,
    select: productCardSelect,
  });
  return rows.map(toCard);
}

/**
 * Danh mục cấp 1 cho trang chủ. Ảnh: ảnh danh mục do admin đặt,
 * nếu chưa có thì lấy ảnh đầu tiên của một sản phẩm trong danh mục (hoặc danh mục con).
 */
export async function getHomeCategories() {
  "use cache";
  cacheTag(TAGS.categories, TAGS.products);
  cacheLife("hours");
  const firstImage = {
    where: { isActive: true, images: { some: {} } },
    orderBy: { order: "asc" as const },
    take: 1,
    select: { images: { select: { url: true }, orderBy: { order: "asc" as const }, take: 1 } },
  };
  const rows = await db.category.findMany({
    where: { parentId: null, isActive: true },
    orderBy: { order: "asc" },
    select: {
      name: true,
      slug: true,
      image: true,
      products: firstImage,
      children: { where: { isActive: true }, orderBy: { order: "asc" }, select: { products: firstImage } },
    },
  });
  return Promise.all(
    rows.map(async (c) => {
      let image: string | null =
        c.image ??
        c.products[0]?.images[0]?.url ??
        c.children.flatMap((ch) => ch.products).find((p) => p.images[0])?.images[0]?.url ??
        null;
      // Danh mục chưa có sản phẩm (vd. "Giường"): lấy ảnh sản phẩm có slug bắt đầu bằng slug danh mục
      if (!image) {
        const img = await db.productImage.findFirst({
          where: { product: { slug: { startsWith: `${c.slug}-` }, isActive: true } },
          orderBy: { order: "asc" },
          select: { url: true },
        });
        image = img?.url ?? null;
      }
      return { name: c.name, slug: c.slug, image };
    }),
  );
}

/** Ảnh lớn ở hero trang chủ: cài đặt `heroImage`, mặc định ảnh tủ bếp. */
export async function getHeroImage() {
  "use cache";
  cacheTag(TAGS.settings, TAGS.products);
  cacheLife("hours");
  const setting = await db.setting.findUnique({ where: { key: "heroImage" } });
  if (typeof setting?.value === "string") return setting.value;
  const img = await db.productImage.findFirst({
    where: { product: { slug: "tu-bep-nhua-cao-cap-vinco-plast" } },
    orderBy: { order: "asc" },
    select: { url: true },
  });
  return img?.url ?? null;
}

export async function getLatestPosts(limit = 4): Promise<PostCardData[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  return db.post.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: { title: true, slug: true, thumbnail: true, excerpt: true, publishedAt: true },
  });
}
