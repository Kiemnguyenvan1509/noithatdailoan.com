/** "Tủ Nhựa Đài Loan 3 Cánh" → "tu-nhua-dai-loan-3-canh" */
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Đường dẫn của trang tĩnh cố định – không được dùng làm slug sản phẩm/danh mục/bài viết. */
export const RESERVED_SLUGS = new Set([
  "san-pham",
  "khuyen-mai",
  "tin-tuc",
  "gioi-thieu",
  "lien-he",
  "tim-kiem",
  "admin",
  "uploads",
  "api",
  "_next",
]);
