/**
 * Lấy nội dung văn bản từ web cũ noithatnhuadailoan.com → prisma/seed-data/old-site.json
 * Chạy một lần:  npx tsx scripts/import-old-site.ts
 * (Không tải ảnh. Danh sách URL ảnh được lưu lại để tải sau khi khách đồng ý.)
 */
import * as cheerio from "cheerio";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = "http://noithatnhuadailoan.com";

const POSTS = [
  "tu-nhua-dai-loan-huy-hoa-co-tot-khong",
  "noi-that-nhua-huy-hoa-ba-ria-giai-phap-hien-dai-cho-khong-gian-song",
  "noi-that-nhua-dai-loan-huy-hoa-ba-ria-xu-huong-hien-dai-cho-moi-khong-gian",
  "y-tuong-su-dung-100-noi-that-nhua-cao-cap-cho-khong-gian-song-hien-dai-cua-noi-that-nhua-dai-loan-huy-hoa-ba-ria",
];
const PAGES = ["chinh-sach-bao-hanh", "van-chuyen", "chinh-sach-bao-ve-thong-tin-ca-nhan-cua-nguoi-tieu-dung"];
const PRODUCTS = [
  "ke-tv",
  "ke-sach-ke-tui-xach",
  "tu-bep-nhua-cao-cap-vinco-plast",
  "giuong-cao-cap-vinco-plast",
  "tu-quan-ao-nhua-cao-cap-vinco-plast",
  "cac-loai-ban-trang-diem",
  "tu-giay-dep-ngang",
  "tu-em-be-ngang-1m-cao-1m2-sau-40cm",
  "ban-hoc-sinh-ngang-1m",
  "tu-lua-ngang-2m-cao-1m8",
  "tu-nhua-dai-loan-ngang-2m-cao-1m8",
  "tat-ca-tu-nhua-dai-loan",
  "tu-nhua-dai-loan-4-canh",
  "tu-nhua-dai-loan-cua-lua",
  "tu-nhua-dai-loan-3-canh-ngang-1m2-cao-1m8-sau-45cm",
  "tu-nhua-dai-loan-3-canh",
];

async function load(slug: string) {
  const res = await fetch(`${BASE}/${slug}`, { headers: { "User-Agent": "Mozilla/5.0 (site migration)" } });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  return cheerio.load(await res.text());
}

/** Khối có nhiều <p>/<h2>/<ul> trực tiếp nhất = phần nội dung bài. */
function articleHtml($: cheerio.CheerioAPI) {
  let best: cheerio.Cheerio<never> | null = null;
  let bestScore = 1;
  $("div, article, section").each((_, el) => {
    const score = $(el).children("p, h2, h3, h4, ul, ol").length;
    if (score > bestScore) {
      bestScore = score;
      best = $(el) as never;
    }
  });
  if (!best) return "";
  const c = (best as cheerio.Cheerio<never>).clone();
  c.find("script, style, iframe").remove();
  c.find("*").each((_, el) => {
    const attrs = Object.keys((el as unknown as { attribs: Record<string, string> }).attribs ?? {});
    for (const a of attrs) if (!["href", "src", "alt"].includes(a)) $(el).removeAttr(a);
  });
  return (c.html() ?? "")
    .replace(/<\/?span>/g, "")
    .replace(/<h1>/g, "<h2>")
    .replace(/<\/h1>/g, "</h2>")
    .replace(/&nbsp;/g, " ")
    .replace(/\?{3,}\s*/g, "")
    .replace(/<p>\s*<\/p>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function postedAt($: cheerio.CheerioAPI) {
  const m = $("body").text().match(/Ngày đăng:\s*(\d{2})\/(\d{2})\/(\d{4})\s*(\d{2}):(\d{2})\s*(AM|PM)/);
  if (!m) return null;
  const [, d, mo, y, hh, mm, ap] = m;
  let h = Number(hh) % 12;
  if (ap === "PM") h += 12;
  return new Date(Date.UTC(+y, +mo - 1, +d, h - 7, +mm)).toISOString(); // giờ VN (UTC+7)
}

function productImages($: cheerio.CheerioAPI) {
  const urls = $("img")
    .map((_, el) => $(el).attr("src") ?? "")
    .get()
    .filter((s) => s.includes("upload/product/"))
    .map((s) => `${BASE}/${s.replace(/^thumbs\/\d+x\d+x\d+\//, "")}`);
  return [...new Set(urls)];
}

async function main() {
  const posts = [];
  for (const slug of POSTS) {
    const $ = await load(slug);
    posts.push({ slug, title: $("h1").first().text().trim(), publishedAt: postedAt($), content: articleHtml($) });
  }

  const pages = [];
  for (const slug of PAGES) {
    const $ = await load(slug);
    pages.push({ slug, title: $("h1").first().text().trim(), content: articleHtml($) });
  }

  const products = [];
  for (const slug of PRODUCTS) {
    const $ = await load(slug);
    const h1 = $("h1").first();
    const crumbs = $("ol li a, [class*=breadcrumb] a")
      .map((_, a) => ($(a).attr("href") ?? "").split("/").pop())
      .get();
    const spec = h1
      .parent()
      .text()
      .split("Giá")[0]
      .replace(h1.text(), "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    products.push({
      slug,
      name: h1.text().trim(),
      categorySlug: crumbs.at(-2) ?? null,
      spec,
      images: productImages($),
    });
  }

  mkdirSync("prisma/seed-data", { recursive: true });
  writeFileSync("prisma/seed-data/old-site.json", JSON.stringify({ posts, pages, products }, null, 2) + "\n");
  console.log(`Đã lưu: ${posts.length} bài viết, ${pages.length} trang, ${products.length} sản phẩm`);
  console.log(`Tổng số ảnh sản phẩm (chưa tải): ${products.reduce((n, p) => n + p.images.length, 0)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
