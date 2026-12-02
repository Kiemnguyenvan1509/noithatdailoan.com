import Link from "next/link";
import { Pencil, Plus, Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { deleteTestimonial } from "@/app/admin/actions/settings";
import { Card, EmptyState, PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/client";
import { cn } from "@/lib/cn";
import { TestimonialForm } from "./TestimonialForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Đánh giá khách hàng" };

export default async function AdminTestimonials({ searchParams }: PageProps<"/admin/danh-gia">) {
  await requireAdmin();
  const sp = await searchParams;
  const items = await db.testimonial.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
  const editing = items.find((t) => t.id === Number(sp.sua));

  return (
    <>
      <PageHeader
        title="Đánh giá khách hàng"
        description="Hiện ở mục “Khách hàng nói gì” trên trang chủ (ẩn mục này nếu chưa có đánh giá). Chỉ đăng nhận xét thật, có sự đồng ý của khách."
        actions={
          editing && (
            <Link href="/admin/danh-gia" className={btn.primary}>
              <Plus className="size-4" /> Thêm đánh giá
            </Link>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {items.length === 0 ? (
            <EmptyState>Chưa có đánh giá nào.</EmptyState>
          ) : (
            items.map((t) => (
              <div key={t.id} className={cn("rounded-2xl border border-line bg-white p-4", t.id === editing?.id && "border-yellow")}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-ink">
                      {t.name} {t.area && <span className="font-normal">– {t.area}</span>}
                    </p>
                    <p className="mt-1 flex gap-0.5 text-yellow">
                      {Array.from({ length: t.rating }, (_, i) => (
                        <Star key={i} className="size-3.5 fill-current" />
                      ))}
                    </p>
                  </div>
                  <Link href={`/admin/danh-gia?sua=${t.id}`} className="rounded-full p-2 hover:bg-beige" aria-label="Sửa">
                    <Pencil className="size-4" />
                  </Link>
                </div>
                <p className="mt-2 text-sm">“{t.content}”</p>
              </div>
            ))
          )}
        </div>
        <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Card title={editing ? "Sửa đánh giá" : "Thêm đánh giá"}>
            <TestimonialForm key={editing?.id ?? "new"} item={editing} />
          </Card>
          {editing && (
            <ConfirmButton action={deleteTestimonial.bind(null, editing.id)} confirm="Xoá đánh giá này?" className="w-full">
              Xoá đánh giá
            </ConfirmButton>
          )}
        </div>
      </div>
    </>
  );
}
