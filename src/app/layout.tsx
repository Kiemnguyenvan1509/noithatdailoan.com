import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { noIndex, site } from "@/config/site";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["vietnamese", "latin"],
  // Chỉ tải các độ đậm thật sự dùng nhiều (mỗi độ đậm là 1 file font)
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} – Tủ nhựa Đài Loan Bà Rịa`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: ["tủ nhựa Đài Loan", "nội thất nhựa", "tủ quần áo nhựa", "tủ bếp nhựa", "tủ nhựa Bà Rịa", "Huy Hoa"],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: site.name,
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false }, // tự xử lý link gọi điện, tránh iOS tự đổi số thành link
  // Bản chạy thử (SITE_NOINDEX=true): mọi trang có thẻ noindex
  ...(noIndex ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#3e2417",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={beVietnam.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
