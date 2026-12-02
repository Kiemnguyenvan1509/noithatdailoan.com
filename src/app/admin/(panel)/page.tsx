import Link from "next/link";
import { FileText, Newspaper, Package, PhoneCall, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { formatPhone, telHref } from "@/lib/contact";
import { Badge, Card, EmptyState, PageHeader, btn } from "@/components/admin/ui";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Tổng quan" };

export default async function Dashboard() {
  const user = await requireAdmin();
  const [products, posts, pages, newLeads, recentLeads] = await Promise.all([
    db.product.count({ where: { isActive: true } }),
    db.post.count({ where: { isPublished: true } }),
    db.page.count(),
    db.lead.count({ where: { status: "NEW" } }),
    db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Tư vấn chưa gọi", value: newLeads, icon: PhoneCall, href: "/admin/tu-van", highlight: newLeads > 0 },
    { label: "Sản phẩm đang hiện", value: products, icon: Package, href: "/admin/san-pham" },
    { label: "Bài viết", value: posts, icon: Newspaper, href: "/admin/tin-tuc" },
    { label: "Trang tĩnh", value: pages, icon: FileText, href: "/admin/trang" },
  ];

  return (
    <>
      <PageHeader
        title={`Xin chào${user.name ? `, ${user.name}` : ""}!`}
        description="Tình hình website hôm nay."
        actions={
          <>
            <Link href="/admin/san-pham/moi" className={btn.primary}>
              <Plus className="size-4" /> Thêm sản phẩm
            </Link>
            <Link href="/admin/tin-tuc/moi" className={btn.outline}>
              <Plus className="size-4" /> Viết bài
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-card ${
              s.highlight ? "border-yellow bg-yellow-soft" : "border-line bg-white"
            }`}
          >
            <s.icon className="size-5 text-brown" />
            <p className="mt-3 text-3xl font-extrabold text-ink">{s.value}</p>
            <p className="text-sm">{s.label}</p>
          </Link>
        ))}
      </div>

      <Card
        title="Đăng ký tư vấn mới nhất"
        className="mt-6"
        actions={
          <Link href="/admin/tu-van" className="text-sm font-semibold text-brown hover:underline">
            Xem tất cả →
          </Link>
        }
      >
        {recentLeads.length === 0 ? (
          <EmptyState>Chưa có khách đăng ký tư vấn.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {recentLeads.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-ink">
                    {l.name} {l.status === "NEW" && <Badge tone="yellow">Mới</Badge>}
                  </p>
                  <p className="text-xs">
                    {l.interest ?? "Chưa chọn sản phẩm"} · {l.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                  </p>
                </div>
                <a href={telHref(l.phone)} className={btn.dark}>
                  <PhoneCall className="size-4" /> {formatPhone(l.phone)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
