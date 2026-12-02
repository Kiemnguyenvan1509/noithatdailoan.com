import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/seo";
import { noIndex } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Bản chạy thử: chặn toàn bộ, không khai báo sitemap
  if (noIndex) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Trang quản trị và trang kết quả tìm kiếm không cần lên Google
      disallow: ["/admin", "/tim-kiem"],
    },
    sitemap: absUrl("/sitemap.xml"),
  };
}
