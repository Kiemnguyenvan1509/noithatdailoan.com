import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { TAGS, sizeChips } from "./queries";
import type { ProductCardData } from "@/components/ui/ProductCard";

/**
 * Dữ liệu catalog cho các trang công khai.
 * Danh mục ít (vài chục) và sản phẩm ít (vài trăm) nên lấy hết một lần (có cache),
 * rồi lọc/sắp xếp/phân trang trong bộ nhớ – đơn giản và nhanh hơn nhiều truy vấn nhỏ.
 */

// ---------- Danh mục ----------

export type CategoryNode = {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  children: CategoryNode[];
};

export async function getCategoryTree() {
  "use cache";
  cacheTag(TAGS.categories);
  cacheLife("hours");
  const rows = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { id: "asc" }],
    select: { id: true, name: true, slug: true, parentId: true },
  });
  const byId = new Map<number, CategoryNode>(rows.map((r) => [r.id, { ...r, children: [] }]));
  const roots: CategoryNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

function flatten(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)]);
}

/** Danh mục theo slug + chuỗi cha (để làm breadcrumb) + id của nó và mọi danh mục con. */
export async function getCategoryContext(slug: string) {
  const tree = await getCategoryTree();
  const all = flatten(tree);
  const category = all.find((c) => c.slug === slug);
  if (!category) return null;
  const byId = new Map(all.map((c) => [c.id, c]));
  const ancestors: CategoryNode[] = [];
  let p = category.parentId ? byId.get(category.parentId) : undefined;
  while (p) {
    ancestors.unshift(p);
    p = p.parentId ? byId.get(p.parentId) : undefined;
  }
  const ids = flatten([category]).map((c) => c.id);
  return { category, ancestors, ids, tree };
}

// ---------- Sản phẩm ----------

export type ProductListItem = ProductCardData & {
  id: number;
  categoryId: number | null;
  widthCm: number | null;
  order: number;
  createdAt: Date;
};

/** "1m6" → 160, "1,2m" → 120, "80cm" → 80, "60cm, 80cm, 100cm" → 60 (lấy số đầu). */
export function toCm(v: string | null): number | null {
  if (!v) return null;
  const s = v.toLowerCase().replace(",", ".").trim();
  let m = s.match(/^(\d+(?:\.\d+)?)\s*cm/);
  if (m) return Math.round(parseFloat(m[1]));
  m = s.match(/^(\d+)\s*m\s*(\d+)/); // 1m6, 1m25
  if (m) return parseInt(m[1]) * 100 + parseInt(m[2].padEnd(2, "0").slice(0, 2));
  m = s.match(/^(\d+(?:\.\d+)?)\s*m/);
  if (m) return Math.round(parseFloat(m[1]) * 100);
  return null;
}

export async function getAllProducts(): Promise<ProductListItem[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { id: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      categoryId: true,
      width: true,
      height: true,
      depth: true,
      isPromo: true,
      isNew: true,
      order: true,
      createdAt: true,
      images: { select: { url: true }, orderBy: { order: "asc" }, take: 1 },
    },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    image: p.images[0]?.url ?? null,
    sizes: sizeChips(p),
    isPromo: p.isPromo,
    isNew: p.isNew,
    widthCm: toCm(p.width),
    order: p.order,
    createdAt: p.createdAt,
  }));
}

export const WIDTH_BUCKETS = [
  { key: "duoi-1m", label: "Dưới 1m", min: 0, max: 99 },
  { key: "1m-1m5", label: "1m – 1m5", min: 100, max: 150 },
  { key: "1m6-2m", label: "1m6 – 2m", min: 151, max: 200 },
  { key: "tren-2m", label: "Trên 2m", min: 201, max: 9999 },
] as const;

export const SORTS = [
  { key: "mac-dinh", label: "Nổi bật" },
  { key: "moi-nhat", label: "Mới nhất" },
  { key: "ten", label: "Tên A – Z" },
] as const;

export const PAGE_SIZE = 12;

export type ListFilters = {
  categoryIds?: number[];
  promoOnly?: boolean;
  width?: string;
  sort?: string;
  page?: number;
};

export async function listProducts(f: ListFilters) {
  let items = await getAllProducts();
  if (f.categoryIds) {
    const ids = new Set(f.categoryIds);
    items = items.filter((p) => p.categoryId !== null && ids.has(p.categoryId));
  }
  if (f.promoOnly) items = items.filter((p) => p.isPromo);
  const bucket = WIDTH_BUCKETS.find((b) => b.key === f.width);
  if (bucket) items = items.filter((p) => p.widthCm !== null && p.widthCm >= bucket.min && p.widthCm <= bucket.max);

  if (f.sort === "moi-nhat") items = [...items].sort((a, b) => +b.createdAt - +a.createdAt || b.id - a.id);
  else if (f.sort === "ten") items = [...items].sort((a, b) => a.name.localeCompare(b.name, "vi"));

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, f.page ?? 1), totalPages);
  return { items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total, page, totalPages };
}

export async function getProduct(slug: string) {
  "use cache";
  cacheTag(TAGS.products, TAGS.categories);
  cacheLife("hours");
  return db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { order: "asc" } },
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
  const all = await getAllProducts();
  const same = all.filter((p) => p.id !== productId && categoryId !== null && p.categoryId === categoryId);
  const others = all.filter((p) => p.id !== productId && !same.includes(p));
  return [...same, ...others].slice(0, limit);
}

// ---------- Bài viết & trang ----------

export const POSTS_PER_PAGE = 9;

export async function getAllPosts() {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  return db.post.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
    select: { id: true, title: true, slug: true, thumbnail: true, excerpt: true, publishedAt: true },
  });
}

export async function getPost(slug: string) {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  return db.post.findFirst({ where: { slug, isPublished: true } });
}

export async function getPage(slug: string) {
  "use cache";
  cacheTag(TAGS.pages);
  cacheLife("hours");
  return db.page.findUnique({ where: { slug } });
}

// ---------- Định tuyến /[slug] ----------

export type SlugKind = "category" | "product" | "post" | "page";

/** Web cũ dùng URL một cấp cho mọi thứ: xác định slug là danh mục, sản phẩm, bài viết hay trang. */
export async function resolveSlug(slug: string): Promise<SlugKind | null> {
  "use cache";
  cacheTag(TAGS.categories, TAGS.products, TAGS.posts, TAGS.pages);
  cacheLife("hours");
  const [c, p, po, pa] = await Promise.all([
    db.category.findFirst({ where: { slug, isActive: true }, select: { id: true } }),
    db.product.findFirst({ where: { slug, isActive: true }, select: { id: true } }),
    db.post.findFirst({ where: { slug, isPublished: true }, select: { id: true } }),
    db.page.findUnique({ where: { slug }, select: { id: true } }),
  ]);
  if (c) return "category";
  if (p) return "product";
  if (po) return "post";
  if (pa) return "page";
  return null;
}

export async function getAllSlugs() {
  "use cache";
  cacheTag(TAGS.categories, TAGS.products, TAGS.posts, TAGS.pages);
  cacheLife("hours");
  const [c, p, po, pa] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, select: { slug: true } }),
    db.product.findMany({ where: { isActive: true }, select: { slug: true } }),
    db.post.findMany({ where: { isPublished: true }, select: { slug: true } }),
    db.page.findMany({ where: { slug: { not: "gioi-thieu" } }, select: { slug: true } }),
  ]);
  return [...c, ...p, ...po, ...pa].map((r) => r.slug);
}

// ---------- Tìm kiếm ----------

/** Bỏ dấu tiếng Việt để tìm "tu bep" ra "Tủ bếp". */
export function normalizeVi(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export async function search(q: string) {
  const terms = normalizeVi(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return { products: [], posts: [] };
  const match = (text: string) => {
    const t = normalizeVi(text);
    return terms.every((w) => t.includes(w));
  };
  const [products, posts] = await Promise.all([getAllProducts(), getAllPosts()]);
  return {
    products: products.filter((p) => match(p.name)),
    posts: posts.filter((p) => match(`${p.title} ${p.excerpt ?? ""}`)),
  };
}
