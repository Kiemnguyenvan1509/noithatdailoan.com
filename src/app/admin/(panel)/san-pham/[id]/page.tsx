import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { categoryOptions } from "@/lib/admin-data";
import { deleteProduct } from "@/app/admin/actions/products";
import { PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/client";
import { ProductForm } from "../ProductForm";
import { ImageManager } from "../ImageManager";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Sửa sản phẩm" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/san-pham/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const product = await db.product.findUnique({
    where: { id: Number(id) || 0 },
    include: { images: { orderBy: { order: "asc" }, select: { id: true, url: true } } },
  });
  if (!product) notFound();
  const categories = await categoryOptions();
  const remove = deleteProduct.bind(null, product.id);

  return (
    <>
      <PageHeader
        title={product.name}
        back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
        description={sp.moi ? "Đã tạo sản phẩm. Giờ hãy thêm ảnh cho sản phẩm." : undefined}
        actions={
          <>
            <a href={`/${product.slug}`} target="_blank" className={btn.outline}>
              <ExternalLink className="size-4" /> Xem trên web
            </a>
            <ConfirmButton action={remove} confirm={`Xoá vĩnh viễn "${product.name}" và toàn bộ ảnh? Không thể khôi phục.`}>
              Xoá sản phẩm
            </ConfirmButton>
          </>
        }
      />
      <ProductForm product={product} categories={categories}>
        <ImageManager productId={product.id} images={product.images} />
      </ProductForm>
    </>
  );
}
