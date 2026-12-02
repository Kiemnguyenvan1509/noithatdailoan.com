import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/ui";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Trang & chính sách" };

export default async function AdminPages() {
  await requireAdmin();
  const pages = await db.page.findMany({ orderBy: { title: "asc" } });
  return (
    <>
      <PageHeader title="Trang & chính sách" description="Nội dung trang Giới thiệu và các trang chính sách." />
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {pages.map((p) => (
          <li key={p.id} className="flex items-center gap-4 p-4 hover:bg-cream">
            <FileText className="size-5 text-brown" />
            <div className="min-w-0 flex-1">
              <Link href={`/admin/trang/${p.id}`} className="font-bold text-ink hover:text-brown">
                {p.title}
              </Link>
              <p className="text-xs">
                /{p.slug} · cập nhật {p.updatedAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
              </p>
            </div>
            <a href={`/${p.slug}`} target="_blank" className="text-body hover:text-brown" title="Xem trên website">
              <ExternalLink className="size-4" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
