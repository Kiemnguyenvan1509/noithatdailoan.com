import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { deleteProject } from "@/app/admin/actions/settings";
import { Card, EmptyState, PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/client";
import { cn } from "@/lib/cn";
import { ProjectForm } from "./ProjectForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Công trình thực tế" };

export default async function AdminProjects({ searchParams }: PageProps<"/admin/cong-trinh">) {
  await requireAdmin();
  const sp = await searchParams;
  const items = await db.project.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
  const editing = items.find((p) => p.id === Number(sp.sua));

  return (
    <>
      <PageHeader
        title="Công trình thực tế"
        description="Ảnh nhà khách đã lắp đặt, hiện ở mục “Công trình thực tế” trang chủ (ẩn nếu chưa có)."
        actions={
          editing && (
            <Link href="/admin/cong-trinh" className={btn.primary}>
              <Plus className="size-4" /> Thêm công trình
            </Link>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {items.length === 0 ? (
          <EmptyState>Chưa có công trình nào.</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 self-start md:grid-cols-3">
            {items.map((p) => (
              <Link
                key={p.id}
                href={`/admin/cong-trinh?sua=${p.id}`}
                className={cn("overflow-hidden rounded-2xl border-2 bg-white", p.id === editing?.id ? "border-yellow" : "border-transparent")}
              >
                <div className="relative aspect-[4/3] bg-beige">
                  <Image src={p.image} alt="" fill sizes="240px" className="object-cover" />
                </div>
                <p className="p-3 text-sm font-semibold text-ink">
                  {p.title}
                  {p.location && <span className="block text-xs font-normal text-body">{p.location}</span>}
                </p>
              </Link>
            ))}
          </div>
        )}
        <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Card title={editing ? "Sửa công trình" : "Thêm công trình"}>
            <ProjectForm key={editing?.id ?? "new"} item={editing} />
          </Card>
          {editing && (
            <ConfirmButton action={deleteProject.bind(null, editing.id)} confirm="Xoá công trình này và ảnh của nó?" className="w-full">
              Xoá công trình
            </ConfirmButton>
          )}
        </div>
      </div>
    </>
  );
}
