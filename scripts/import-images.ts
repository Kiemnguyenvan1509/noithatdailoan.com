/**
 * Tải ảnh gallery sản phẩm từ web cũ → nén WebP → lưu UPLOAD_DIR/products/<slug>/NN.webp → ghi bảng ProductImage.
 * Ảnh đại diện bài viết → UPLOAD_DIR/posts/<slug>.webp → cột Post.thumbnail.
 * Chạy lại an toàn: ảnh đã có trên đĩa thì bỏ qua tải; bảng ProductImage của sản phẩm được ghi lại theo đúng thứ tự.
 *   npx tsx scripts/import-images.ts
 */
import "dotenv/config";
import * as cheerio from "cheerio";
import sharp from "sharp";
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const BASE = "http://noithatnhuadailoan.com";
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? "./uploads");
const MAX_WIDTH = 1600;

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }, { schema: process.env.DB_SCHEMA ?? "huyhoa" }),
});

const UA = { "User-Agent": "Mozilla/5.0 (site migration)" };

/** Ảnh gallery = các link phóng to "thumbs/1000x0x1/upload/product/..." trên trang chi tiết. */
async function galleryUrls(slug: string) {
  const res = await fetch(`${BASE}/${slug}`, { headers: UA });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());
  const urls = $('a[href*="upload/product/"]')
    .map((_, a) => $(a).attr("href") ?? "")
    .get()
    .map((h) => h.replace(/^.*?(upload\/product\/)/, "$1"))
    .map((h) => `${BASE}/${h}`);
  return [...new Set(urls)];
}

async function download(url: string, dest: string) {
  if (existsSync(dest)) return statSync(dest).size;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const input = Buffer.from(await res.arrayBuffer());
  const info = await sharp(input)
    .rotate() // theo EXIF của ảnh chụp điện thoại
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(dest);
  return info.size;
}

async function main() {
  const products = await db.product.findMany({ select: { id: true, slug: true, name: true }, orderBy: { order: "asc" } });
  let totalFiles = 0;
  let totalBytes = 0;

  for (const p of products) {
    const urls = await galleryUrls(p.slug);
    const dir = path.join(UPLOAD_DIR, "products", p.slug);
    mkdirSync(dir, { recursive: true });

    const saved: string[] = [];
    for (const [i, url] of urls.entries()) {
      const file = `${String(i + 1).padStart(2, "0")}.webp`;
      try {
        totalBytes += await download(url, path.join(dir, file));
        saved.push(`/uploads/products/${p.slug}/${file}`);
      } catch (e) {
        console.warn("  ! bỏ qua", url, (e as Error).message);
      }
    }

    await db.$transaction([
      db.productImage.deleteMany({ where: { productId: p.id } }),
      db.productImage.createMany({
        data: saved.map((url, order) => ({ productId: p.id, url, alt: p.name, order })),
      }),
    ]);
    totalFiles += saved.length;
    console.log(`${p.slug}: ${saved.length} ảnh`);
  }

  // Ảnh đại diện bài viết: lấy từ trang /tin-tuc của web cũ (link bài → ảnh upload/news/...)
  const res = await fetch(`${BASE}/tin-tuc`, { headers: UA });
  const $ = cheerio.load(await res.text());
  const thumbs = new Map<string, string>();
  $("a[href]").each((_, a) => {
    const href = ($(a).attr("href") ?? "").split("/").pop() ?? "";
    const src = $(a).find('img[src*="upload/news/"]').attr("src");
    if (href && src && !thumbs.has(href)) thumbs.set(href, `${BASE}/${src.replace(/^.*?(upload\/news\/)/, "$1")}`);
  });
  const postDir = path.join(UPLOAD_DIR, "posts");
  mkdirSync(postDir, { recursive: true });
  for (const post of await db.post.findMany({ select: { id: true, slug: true } })) {
    const url = thumbs.get(post.slug);
    if (!url) continue;
    try {
      totalBytes += await download(url, path.join(postDir, `${post.slug}.webp`));
      await db.post.update({ where: { id: post.id }, data: { thumbnail: `/uploads/posts/${post.slug}.webp` } });
      totalFiles++;
      console.log(`bài viết ${post.slug.slice(0, 40)}: 1 ảnh`);
    } catch (e) {
      console.warn("  ! bỏ qua", url, (e as Error).message);
    }
  }

  console.log(`\nXong: ${totalFiles} ảnh, ${(totalBytes / 1024 / 1024).toFixed(1)} MB (WebP) trong ${UPLOAD_DIR}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
