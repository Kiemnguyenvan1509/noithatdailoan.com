import { requireAdmin } from "@/lib/auth/dal";
import { PageHeader } from "@/components/admin/ui";
import { PostForm } from "../PostForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Viết bài mới" };

export default async function NewPost() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Viết bài mới" back={{ href: "/admin/tin-tuc", label: "Tin tức" }} />
      <PostForm />
    </>
  );
}
