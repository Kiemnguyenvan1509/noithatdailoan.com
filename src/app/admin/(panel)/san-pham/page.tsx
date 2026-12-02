import Link from "next/link";
import Image from "next/image";
import { ExternalLink, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { normalizeVi } from "@/lib/catalog";
import { categoryOptions } from "@/lib/admin-data";
import { Badge, EmptyState, PageHeader, btn, inputCls } from "@/components/admin/ui";
import { ActiveToggle } from "./ActiveToggle";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Sản phẩm" };

export default async function AdminProducts({ searchParams }: PageProps<"/admin/san-pham">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const cat = Number(sp.danh_muc) || undefined;

  const [all, cats] = await Promise.all([
    db.product.findMany({
      where: cat ? { categoryId: cat } : undefined,
      orderBy: [{ order: "asc" }, { id: "desc" }],
      include: { category: { select: { name: true } }, images: { take: 1, orderBy: { order: "asc" }, select: { url: true } }, _count: { select: { images: true } } },
    }),
    categoryOptions(),
  ]);
  const terms = normalizeVi(q).split(/\s+/).filter(Boolean);
  const products = terms.length ? all.filter((p) => terms.every((t) => normalizeVi(p.name).includes(t))) : all;

  return (
    <>
      <PageHeader
        title="Sản phẩm"
        description={`${products.length} sản phẩm`}
        actions={
          <Link href="/admin/san-pham/moi" className={btn.primary}>
            <Plus className="size-4" /> Thêm sản phẩm
          </Link>
        }
      />

      <form className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-body" />
          <input name="q" defaultValue={q} placeholder="Tìm theo tên..." className={`${inputCls} pl-9`} />
        </div>
        <select name="danh_muc" defaultValue={cat ?? ""} className={`${inputCls} w-auto`}>
          <option value="">Tất cả danh mục</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <button className={btn.dark}>Lọc</button>
      </form>

      {products.length === 0 ? (
        <EmptyState>Không có sản phẩm phù hợp.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <ul className="divide-y divide-line">
            {products.map((p) => (
              <li key={p.id} className="flex items-center gap-4 p-3 hover:bg-cream">
                <Link href={`/admin/san-pham/${p.id}`} className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-beige">
                  {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="64px" className="object-cover" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/san-pham/${p.id}`} className="font-bold text-ink hover:text-brown">
                    {p.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span>{p.category?.name ?? "Chưa phân loại"}</span>
                    <span>· {p._count.images} ảnh</span>
                    {p.isPromo && <Badge tone="yellow">Ưu đãi</Badge>}
                    {p.isNew && <Badge tone="dark">Mới</Badge>}
                  </div>
                </div>
                <ActiveToggle id={p.id} isActive={p.isActive} />
                <a href={`/${p.slug}`} target="_blank" className="hidden text-body hover:text-brown sm:block" title="Xem trên website">
                  <ExternalLink className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
