"use client";

import Image from "next/image";
import { useActionState } from "react";
import { saveCategory } from "@/app/admin/actions/categories";
import { FormMessage, SlugInput, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Field, inputCls } from "@/components/admin/ui";

type Cat = { id: number; name: string; slug: string; parentId: number | null; image: string | null; order: number; isActive: boolean };

export function CategoryForm({ category: c, options }: { category?: Cat; options: { id: number; label: string }[] }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveCategory, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Tên danh mục *" error={fe.name}>
        <input name="name" defaultValue={c?.name} required className={inputCls} />
      </Field>
      <Field label="Đường dẫn" error={fe.slug} hint={c ? "Đổi đường dẫn sẽ làm link cũ không mở được." : undefined}>
        <SlugInput sourceName="name" defaultValue={c?.slug} className={inputCls} />
      </Field>
      <Field label="Danh mục cha" error={fe.parentId}>
        <select name="parentId" defaultValue={c?.parentId ?? ""} className={inputCls}>
          <option value="">— Không (danh mục cấp 1) —</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Thứ tự" hint="Số nhỏ hiện trước">
          <input name="order" type="number" defaultValue={c?.order ?? 0} className={inputCls} />
        </Field>
        <label className="mt-7 flex items-center gap-2 text-sm font-semibold text-ink">
          <input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="size-5 accent-[#7b4a2d]" />
          Hiện trên web
        </label>
      </div>
      <Field label="Ảnh danh mục" hint="Không bắt buộc. Để trống thì lấy ảnh của một sản phẩm trong danh mục.">
        {c?.image && (
          <div className="mb-2 flex items-center gap-3">
            <span className="relative size-16 overflow-hidden rounded-lg bg-beige">
              <Image src={c.image} alt="" fill sizes="64px" className="object-cover" />
            </span>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" name="removeImage" /> Bỏ ảnh này
            </label>
          </div>
        )}
        <input type="file" name="image" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-beige file:px-4 file:py-2 file:font-semibold" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">{c ? "Lưu danh mục" : "Thêm danh mục"}</SubmitButton>
    </form>
  );
}
