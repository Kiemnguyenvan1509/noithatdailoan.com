import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị Huy Hoa" },
  robots: { index: false, follow: false },
};

// Trang quản trị luôn đọc phiên đăng nhập (cookie) theo từng request → cho phép chờ server, không cần "instant".
export const instant = false;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#f7f3ee]">{children}</div>;
}
