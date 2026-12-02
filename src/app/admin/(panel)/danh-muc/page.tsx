import Link from "next/link";
import Image from "next/image";
import { Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { categoryOptions } from "@/lib/admin-data";
import { deleteCategory } from "@/app/admin/actions/categories";
import { Badge, Card, PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/client";
import { cn } from "@/lib/cn";
import { CategoryForm } from "./CategoryForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Danh mục" };

export default async function AdminCategories({ searchParams }: PageProps<"/admin/danh-muc">) {
  await requireAdmin();
  const sp = await searchParams;
  const editId = Number(sp.sua) || undefined;

  const [rows, counts] = await Promise.all([
    db.category.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] }),
    db.product.groupBy({ by: ["categoryId"], _count: true }),
  ]);
  const countOf = (id: number) => counts.find((c) => c.categoryId === id)?._count ?? 0;
  const editing = editId ? rows.find((r) => r.id === editId) : undefined;
  const options = await categoryOptions(editing?.id);

  const ordered: { row: (typeof rows)[number]; depth: number }[] = [];
  const walk = (parentId: number | null, depth: number) => {
    for (const r of rows.filter((x) => x.parentId === parentId)) {
      ordered.push({ row: r, depth });
      walk(r.id, depth + 1);
    }
  };
  walk(null, 0);

  return (
    <>
      <PageHeader
        title="Danh mục sản phẩm"
        description="Danh mục cấp 1 hiện trên menu và trang chủ; danh mục con hiện trong menu xổ xuống."
        actions={
          editing && (
            <Link href="/admin/danh-muc" className={btn.primary}>
              <Plus className="size-4" /> Thêm danh mục mới
            </Link>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <ul className="divide-y divide-line">
            {ordered.map(({ row, depth }) => (
              <li key={row.id} className={cn("flex items-center gap-3 p-3", row.id === editId && "bg-yellow-soft/50")}>
                <div style={{ width: depth * 24 }} className="shrink-0" />
                <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-beige">
                  {row.image && <Image src={row.image} alt="" fill sizes="40px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-ink", depth === 0 ? "font-bold" : "font-semibold")}>
                    {row.name} {!row.isActive && <Badge>Ẩn</Badge>}
                  </p>
                  <p className="text-xs">
                    /{row.slug} · {countOf(row.id)} sản phẩm
                  </p>
                </div>
                <Link href={`/admin/danh-muc?sua=${row.id}`} className="rounded-full p-2 text-body hover:bg-beige hover:text-ink" aria-label="Sửa">
                  <Pencil className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card title={editing ? `Sửa: ${editing.name}` : "Thêm danh mục"}>
            {sp.loi === "con" && (
              <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                Danh mục còn danh mục con – hãy chuyển hoặc xoá danh mục con trước.
              </p>
            )}
            <CategoryForm key={editing?.id ?? "new"} category={editing} options={options} />
          </Card>
          {editing && (
            <ConfirmButton
              action={deleteCategory.bind(null, editing.id)}
              confirm={`Xoá danh mục "${editing.name}"? Các sản phẩm trong danh mục sẽ chuyển thành "Chưa phân loại".`}
              className="w-full"
            >
              Xoá danh mục này
            </ConfirmButton>
          )}
        </div>
      </div>
    </>
  );
}
