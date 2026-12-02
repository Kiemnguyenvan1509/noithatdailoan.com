/**
 * Seed dữ liệu ban đầu (lấy từ web cũ). Chạy lại nhiều lần không bị trùng (upsert theo slug/key).
 *   npm run db:seed
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { productMenu, site } from "../src/config/site";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }, { schema: process.env.DB_SCHEMA ?? "huyhoa" }),
});

type OldSite = {
  posts: { slug: string; title: string; publishedAt: string | null; content: string }[];
  pages: { slug: string; title: string; content: string }[];
  products: { slug: string; name: string; categorySlug: string | null; spec: string[]; images: string[] }[];
};
const old: OldSite = JSON.parse(readFileSync("prisma/seed-data/old-site.json", "utf8"));

// Sản phẩm đang hiển thị ở mục KHUYẾN MÃI / SẢN PHẨM MỚI VỀ trên trang chủ web cũ
const PROMO = new Set([
  "ke-tv",
  "ke-sach-ke-tui-xach",
  "tu-bep-nhua-cao-cap-vinco-plast",
  "cac-loai-ban-trang-diem",
  "tu-giay-dep-ngang",
  "ban-hoc-sinh-ngang-1m",
  "tu-nhua-dai-loan-ngang-2m-cao-1m8",
  "tat-ca-tu-nhua-dai-loan",
]);
const NEW = new Set([
  "tu-nhua-dai-loan-ngang-2m-cao-1m8",
  "tat-ca-tu-nhua-dai-loan",
  "tu-nhua-dai-loan-cua-lua",
  "tu-nhua-dai-loan-3-canh-ngang-1m2-cao-1m8-sau-45cm",
  "tu-nhua-dai-loan-3-canh",
]);
// Web cũ để "Tủ 4 cánh" ở ngoài danh mục → gán vào Tủ Nhựa Đài Loan
const CATEGORY_FIX: Record<string, string> = { "san-pham": "tu-nhua-dai-loan" };

/** Lấy kích thước từ dòng thông số hoặc từ tên: "Ngang 1m6, Cao 1m8, Sâu 45cm". */
function parseSize(name: string, spec: string[]) {
  const text = [...spec, name].join(" | ");
  const pick = (label: string) => text.match(new RegExp(`${label}\\s+([\\d.,]+\\s*(?:m\\d*|cm))`, "i"))?.[1]?.replace(/\s/g, "");
  const width = text.match(/Ngang gồm:\s*\|\s*([^|]+)/)?.[1]?.trim() ?? pick("Ngang");
  return { width: width ?? null, height: pick("Cao") ?? null, depth: pick("Sâu") ?? null };
}

const slugify = (href: string) => href.replace(/^\//, "");

async function seedCategories() {
  let order = 0;
  const ids = new Map<string, number>();
  for (const parent of productMenu) {
    const p = await db.category.upsert({
      where: { slug: slugify(parent.href) },
      update: { name: parent.label, order, parentId: null },
      create: { name: parent.label, slug: slugify(parent.href), order },
    });
    ids.set(p.slug, p.id);
    order++;
    let childOrder = 0;
    for (const child of parent.children ?? []) {
      const c = await db.category.upsert({
        where: { slug: slugify(child.href) },
        update: { name: child.label, parentId: p.id, order: childOrder },
        create: { name: child.label, slug: slugify(child.href), parentId: p.id, order: childOrder },
      });
      ids.set(c.slug, c.id);
      childOrder++;
    }
  }
  return ids;
}

async function seedProducts(categoryIds: Map<string, number>) {
  // Thứ tự trên web cũ: mới nhất ở đầu
  for (const [i, p] of old.products.entries()) {
    const catSlug = p.categorySlug ? (CATEGORY_FIX[p.categorySlug] ?? p.categorySlug) : null;
    const data = {
      name: p.name,
      categoryId: catSlug ? (categoryIds.get(catSlug) ?? null) : null,
      ...parseSize(p.name, p.spec),
      isPromo: PROMO.has(p.slug),
      isNew: NEW.has(p.slug),
      order: i,
    };
    await db.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
}

async function seedPosts() {
  for (const p of old.posts) {
    // Tóm tắt = các đoạn <p> đầu tiên (bỏ qua tiêu đề h2/h3 ở đầu bài)
    const paragraphs = [...p.content.matchAll(/<p>(.*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, " "));
    const text = paragraphs.join(" ").replace(/\s+/g, " ").trim();
    const excerpt = text.length > 220 ? text.slice(0, 220).replace(/\s\S*$/, "") + "…" : text;
    // Bỏ tiêu đề h2 lặp lại ở đầu bài (trang đã có h1 là tiêu đề)
    const norm = (t: string) => t.replace(/<[^>]+>/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    const first = p.content.match(/^\s*<h2>(.*?)<\/h2>\s*/);
    const raw = first && norm(first[1]) === norm(p.title) ? p.content.slice(first[0].length) : p.content;
    const content = raw.replace(/<(\/?)h4>/g, "<$1h3>"); // giữ thứ tự tiêu đề h1 → h2 → h3
    const data = {
      title: p.title,
      content,
      excerpt,
      publishedAt: p.publishedAt ? new Date(p.publishedAt) : new Date(),
    };
    await db.post.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
}

const ABOUT_HTML = `
<p>Với hơn 10 năm kinh nghiệm, <strong>Nội Thất Nhựa Đài Loan Huy Hoa</strong> là đơn vị thiết kế và thi công nội thất nhựa tại Bà Rịa – Vũng Tàu, cam kết mang đến những giá trị thiết thực và tối ưu nhất cho khách hàng.</p>
<h2>Ưu điểm nội thất nhựa Đài Loan Huy Hoa</h2>
<ul>
<li><strong>Thiết kế hiện đại, mẫu mã đa dạng:</strong> tủ bếp chữ L, I, U, G; tủ quần áo 3–4 cánh; tủ giày 2–3 ngăn; nhiều màu từ đơn giản đến vân gỗ.</li>
<li><strong>Tiện dụng:</strong> nhiều ngăn chứa rộng rãi, sắp xếp đồ đạc gọn gàng.</li>
<li><strong>Bền bỉ:</strong> nhựa ABS lõi rỗng 2 lớp siêu cứng, chống mối mọt, chống ẩm mốc, không cong vênh.</li>
<li><strong>Dễ lắp đặt, vận chuyển:</strong> trọng lượng nhẹ, bề mặt nhẵn bóng dễ vệ sinh.</li>
<li><strong>Giá thành hợp lý</strong>, phù hợp nhiều đối tượng khách hàng.</li>
</ul>
<p>Showroom & xưởng: ${site.address}. Giờ làm việc ${site.workingHours}.</p>
`.trim();

async function seedPages() {
  const pages = [...old.pages, { slug: "gioi-thieu", title: "Giới thiệu", content: ABOUT_HTML }];
  for (const p of pages) {
    await db.page.upsert({
      where: { slug: p.slug },
      update: { title: p.title, content: p.content },
      create: { slug: p.slug, title: p.title, content: p.content },
    });
  }
}

async function seedSettings() {
  const settings: Record<string, Prisma.InputJsonValue> = {
    contact: {
      hotline: site.hotline,
      hotline2: site.hotline2,
      zalo: site.zalo,
      email: site.email,
      address: site.address,
      workingHours: site.workingHours,
      facebook: site.facebook,
      mapUrl: site.mapUrl,
    },
    stats: [
      { value: "10+ năm", label: "kinh nghiệm" },
      { value: "10 năm", label: "bảo hành đến" },
      { value: "Miễn phí", label: "lắp đặt tại TP. Bà Rịa" },
    ],
    heroSlides: [],
  };
  for (const [key, value] of Object.entries(settings)) {
    // Không ghi đè nếu admin đã chỉnh
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
}

async function main() {
  const categoryIds = await seedCategories();
  await seedProducts(categoryIds);
  await seedPosts();
  await seedPages();
  await seedSettings();
  const [c, p, po, pa, s] = await Promise.all([
    db.category.count(),
    db.product.count(),
    db.post.count(),
    db.page.count(),
    db.setting.count(),
  ]);
  console.log(`Seed xong (${process.env.DB_SCHEMA}): ${c} danh mục, ${p} sản phẩm, ${po} bài viết, ${pa} trang, ${s} cài đặt`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
