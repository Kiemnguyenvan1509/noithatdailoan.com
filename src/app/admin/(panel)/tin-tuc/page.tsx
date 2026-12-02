import Link from "next/link";
import Image from "next/image";
import { ExternalLink, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { Badge, EmptyState, PageHeader, btn } from "@/components/admin/ui";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Tin tức" };

export default async function AdminPosts() {
  await requireAdmin();
  const posts = await db.post.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <>
      <PageHeader
        title="Tin tức"
        description={`${posts.length} bài viết`}
        actions={
          <Link href="/admin/tin-tuc/moi" className={btn.primary}>
            <Plus className="size-4" /> Viết bài mới
          </Link>
        }
      />
      {posts.length === 0 ? (
        <EmptyState>Chưa có bài viết.</EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {posts.map((p) => (
            <li key={p.id} className="flex items-center gap-4 p-3 hover:bg-cream">
              <Link href={`/admin/tin-tuc/${p.id}`} className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg bg-beige">
                {p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/tin-tuc/${p.id}`} className="line-clamp-2 font-bold text-ink hover:text-brown">
                  {p.title}
                </Link>
                <p className="mt-1 text-xs">
                  {p.publishedAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} {!p.isPublished && <Badge>Nháp / ẩn</Badge>}
                </p>
              </div>
              <a href={`/${p.slug}`} target="_blank" className="text-body hover:text-brown" title="Xem trên website">
                <ExternalLink className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
