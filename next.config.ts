import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // Upload nhiều ảnh sản phẩm trong 1 lần gửi (mặc định Server Action chỉ nhận 1MB)
    serverActions: { bodySizeLimit: "60mb" },
    // CSS Tailwind nhỏ → nhúng thẳng vào HTML, bỏ 1 request chặn hiển thị (tăng tốc lần xem đầu)
    inlineCss: true,
  },
  // Đường dẫn đặc biệt của web cũ → trang tương ứng trên web mới (301, giữ thứ hạng Google).
  // Các đường dẫn một cấp khác (/tu-quan-ao, /tu-nhua-dai-loan-3-canh…) đã giữ nguyên nên không cần chuyển.
  async redirects() {
    return [
      {
        source: "/san-pham",
        has: [{ type: "query", key: "filter", value: "khuyenmai" }],
        destination: "/khuyen-mai",
        permanent: true,
      },
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/trang-chu", destination: "/", permanent: true },
    ];
  },
  images: {
    // Chỉ cho tối ưu ảnh upload (không query string) và ảnh tĩnh trong /public/images
    localPatterns: [
      { pathname: "/uploads/**", search: "" },
      { pathname: "/images/**", search: "" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
