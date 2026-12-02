/**
 * Tạo ảnh thương hiệu tĩnh (chạy lại khi đổi logo/ảnh):
 *  - src/app/apple-icon.png      (180×180, icon khi lưu web ra màn hình iPhone)
 *  - public/images/og-default.jpg (1200×630, ảnh hiện khi chia sẻ link lên Facebook/Zalo)
 *   npx tsx scripts/make-brand-images.ts [đường-dẫn-ảnh-nền]
 */
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";

const ICON_SVG = readFileSync("src/app/icon.svg");
const BG = process.argv[2] ?? "uploads/products/tu-bep-nhua-cao-cap-vinco-plast/01.webp";

async function main() {
  await sharp(ICON_SVG, { density: 400 }).resize(180, 180).png().toFile("src/app/apple-icon.png");

  mkdirSync("public/images", { recursive: true });
  const W = 1200;
  const H = 630;
  const photo = await sharp(BG).resize(640, H, { fit: "cover" }).toBuffer();
  const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3e2417"/><stop offset="1" stop-color="#141414"/>
    </linearGradient>
  </defs>
  <rect width="600" height="${H}" fill="url(#g)"/>
  <rect x="600" width="6" height="${H}" fill="#ffc43d"/>
  <g transform="translate(64 70)">
    <rect width="64" height="64" rx="14" fill="#ffc43d"/>
    <g transform="translate(14 14) scale(1.5)" fill="none" stroke="#141414" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    </g>
    <text x="84" y="44" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#ffffff">HUY HOA</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-weight="700" fill="#ffffff">
    <text x="64" y="270" font-size="52">Nội thất nhựa</text>
    <text x="64" y="334" font-size="52" fill="#ffc43d">Đài Loan</text>
    <text x="64" y="398" font-size="52">bền đẹp, hiện đại</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" fill="#f4eadf" font-size="24">
    <text x="64" y="470">Chống nước · Chống mối mọt · Không cong vênh</text>
    <text x="64" y="540" font-weight="700" fill="#ffc43d">Bà Rịa – Vũng Tàu · 0945 433 379</text>
  </g>
</svg>`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#141414" } })
    .composite([
      { input: photo, left: W - 640 + 40, top: 0 },
      { input: overlay, left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile("public/images/og-default.jpg");
  console.log("Đã tạo src/app/apple-icon.png và public/images/og-default.jpg");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
