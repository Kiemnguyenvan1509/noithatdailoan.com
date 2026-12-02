"use client";

import { useActionState } from "react";
import { saveProduct } from "@/app/admin/actions/products";
import { FormMessage, SlugInput, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { RichEditor } from "@/components/admin/RichEditor";

export type ProductFormData = {
  id?: number;
  name: string;
  slug: string;
  categoryId: number | null;
  width: string | null;
  height: string | null;
  depth: string | null;
  colors: string[];
  description: string | null;
  isPromo: boolean;
  isNew: boolean;
  isActive: boolean;
  order: number;
  seoTitle: string | null;
  seoDesc: string | null;
};

export function ProductForm({
  product,
  categories,
  children,
}: {
  product?: ProductFormData;
  categories: { id: number; label: string }[];
  children?: React.ReactNode; // khu vực ảnh (chỉ có khi sửa)
}) {
  const [state, action] = useActionState<ActionResult, FormData>(saveProduct, null);
  const fe = state?.fieldErrors ?? {};
  const p = product;

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <div className="min-w-0 space-y-6">
        <Card title="Thông tin cơ bản">
          <div className="space-y-4">
            <Field label="Tên sản phẩm *" error={fe.name}>
              <input name="name" defaultValue={p?.name} required className={inputCls} placeholder="VD: Tủ Nhựa Đài Loan 3 Cánh" />
            </Field>
            <Field
              label="Đường dẫn (slug)"
              error={fe.slug}
              hint={p?.id ? "Đổi đường dẫn sẽ làm link cũ (đã chia sẻ/Google) không còn mở được." : "Tự tạo từ tên, có thể sửa."}
            >
              <SlugInput sourceName="name" defaultValue={p?.slug} className={inputCls} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Ngang" hint="VD: 1m2, 80cm">
                <input name="width" defaultValue={p?.width ?? ""} className={inputCls} />
              </Field>
              <Field label="Cao" hint="VD: 1m8">
                <input name="height" defaultValue={p?.height ?? ""} className={inputCls} />
              </Field>
              <Field label="Sâu" hint="VD: 45cm">
                <input name="depth" defaultValue={p?.depth ?? ""} className={inputCls} />
              </Field>
            </div>
            <Field label="Màu sắc" hint="Ngăn cách bằng dấu phẩy. VD: Trắng, Kem, Vân gỗ sáng">
              <input name="colors" defaultValue={p?.colors.join(", ")} className={inputCls} />
            </Field>
          </div>
        </Card>

        {children}

        <Card title="Mô tả sản phẩm">
          <p className="mb-3 text-xs">Để trống thì website hiện đoạn mô tả chung về nhựa ABS lõi rỗng 2 lớp.</p>
          <RichEditor name="description" defaultValue={p?.description ?? ""} minHeight={220} />
        </Card>

        <Card title="SEO (không bắt buộc)">
          <div className="space-y-4">
            <Field label="Tiêu đề trên Google" hint="Để trống sẽ dùng tên sản phẩm.">
              <input name="seoTitle" defaultValue={p?.seoTitle ?? ""} maxLength={200} className={inputCls} />
            </Field>
            <Field label="Mô tả trên Google" hint="Khoảng 150 ký tự.">
              <textarea name="seoDesc" defaultValue={p?.seoDesc ?? ""} rows={3} maxLength={400} className={`${inputCls} h-auto py-2`} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Hiển thị">
          <div className="space-y-4">
            <Field label="Danh mục">
              <select name="categoryId" defaultValue={p?.categoryId ?? ""} className={inputCls}>
                <option value="">— Chưa phân loại —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Check name="isActive" label="Hiện trên website" defaultChecked={p?.isActive ?? true} />
            <Check name="isPromo" label="Nhãn “Ưu đãi” (mục Khuyến mãi)" defaultChecked={p?.isPromo} />
            <Check name="isNew" label="Nhãn “Mới” (mục Sản phẩm mới về)" defaultChecked={p?.isNew} />
            <Field label="Thứ tự" hint="Số nhỏ hiện trước.">
              <input name="order" type="number" defaultValue={p?.order ?? 0} className={inputCls} />
            </Field>
          </div>
        </Card>
        <div className="space-y-3">
          <FormMessage state={state} />
          <SubmitButton className="w-full">{p?.id ? "Lưu thay đổi" : "Tạo sản phẩm"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-[#7b4a2d]" />
      {label}
    </label>
  );
}
