import { requireAdmin } from "@/lib/auth/dal";
import { categoryOptions } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Thêm sản phẩm" };

export default async function NewProduct() {
  await requireAdmin();
  const categories = await categoryOptions();
  return (
    <>
      <PageHeader
        title="Thêm sản phẩm"
        description="Lưu thông tin trước, sau đó thêm ảnh ở trang tiếp theo."
        back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
      />
      <ProductForm categories={categories} />
    </>
  );
}
