import Link from "next/link";
import { Download, PhoneCall } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { formatPhone, telHref } from "@/lib/contact";
import { EmptyState, PageHeader, btn } from "@/components/admin/ui";
import { cn } from "@/lib/cn";
import { LeadRowActions } from "./LeadRowActions";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Đăng ký tư vấn" };

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "NEW", label: "Chưa gọi" },
  { key: "CALLED", label: "Đã gọi" },
  { key: "DONE", label: "Đã chốt" },
] as const;

export default async function LeadsPage({ searchParams }: PageProps<"/admin/tu-van">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = TABS.find((t) => t.key && t.key === sp.trang_thai)?.key;
  const leads = await db.lead.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  return (
    <>
      <PageHeader
        title="Đăng ký tư vấn"
        description="Khách để lại thông tin từ form trên website. Gọi lại rồi đánh dấu trạng thái để không bỏ sót."
        actions={
          // Route Handler trả file CSV (tải về), không phải trang → dùng <a download>
          <a href="/admin/tu-van/xuat-csv" download className={btn.outline}>
            <Download className="size-4" /> Xuất Excel (CSV)
          </a>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key ? `/admin/tu-van?trang_thai=${t.key}` : "/admin/tu-van"}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              (status ?? "") === t.key ? "bg-ink text-white" : "bg-white text-body hover:bg-beige",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {leads.length === 0 ? (
        <EmptyState>Không có đăng ký nào.</EmptyState>
      ) : (
        <div className="space-y-3">
          {leads.map((l) => (
            <div key={l.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink">{l.name}</p>
                <p className="mt-0.5 text-xs">
                  {l.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} · {l.interest ?? "Chưa chọn sản phẩm"}
                </p>
                {l.note && <p className="mt-2 text-sm whitespace-pre-line">{l.note}</p>}
              </div>
              <a href={telHref(l.phone)} className={btn.dark}>
                <PhoneCall className="size-4" /> {formatPhone(l.phone)}
              </a>
              <LeadRowActions id={l.id} status={l.status} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
