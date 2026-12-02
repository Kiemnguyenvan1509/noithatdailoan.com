import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { deletePost } from "@/app/admin/actions/posts";
import { PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/client";
import { PostForm } from "../PostForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Sửa bài viết" };

export default async function EditPost({ params, searchParams }: PageProps<"/admin/tin-tuc/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const post = await db.post.findUnique({ where: { id: Number(id) || 0 } });
  if (!post) notFound();
  return (
    <>
      <PageHeader
        title="Sửa bài viết"
        back={{ href: "/admin/tin-tuc", label: "Tin tức" }}
        description={sp.moi ? "Đã đăng bài viết." : undefined}
        actions={
          <>
            <a href={`/${post.slug}`} target="_blank" className={btn.outline}>
              <ExternalLink className="size-4" /> Xem trên web
            </a>
            <ConfirmButton action={deletePost.bind(null, post.id)} confirm={`Xoá vĩnh viễn bài "${post.title}"?`}>
              Xoá bài
            </ConfirmButton>
          </>
        }
      />
      <PostForm post={post} />
    </>
  );
}
