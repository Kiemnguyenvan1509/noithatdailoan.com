import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { PageHeader, btn } from "@/components/admin/ui";
import { PageForm } from "./PageForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Sửa trang" };

export default async function EditPage({ params }: PageProps<"/admin/trang/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const page = await db.page.findUnique({ where: { id: Number(id) || 0 } });
  if (!page) notFound();
  return (
    <>
      <PageHeader
        title={page.title}
        back={{ href: "/admin/trang", label: "Trang & chính sách" }}
        actions={
          <a href={`/${page.slug}`} target="_blank" className={btn.outline}>
            <ExternalLink className="size-4" /> Xem trên web
          </a>
        }
      />
      <PageForm page={page} />
    </>
  );
}
