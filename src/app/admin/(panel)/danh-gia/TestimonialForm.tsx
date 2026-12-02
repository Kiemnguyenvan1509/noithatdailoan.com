"use client";

import { useActionState } from "react";
import { saveTestimonial } from "@/app/admin/actions/settings";
import { FormMessage, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Field, inputCls } from "@/components/admin/ui";

type Item = { id: number; name: string; area: string | null; content: string; rating: number; order: number };

export function TestimonialForm({ item: t }: { item?: Item }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveTestimonial, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      {t && <input type="hidden" name="id" value={t.id} />}
      <Field label="Tên khách *" error={fe.name} hint="VD: Chị Lan">
        <input name="name" defaultValue={t?.name} className={inputCls} />
      </Field>
      <Field label="Khu vực" hint="VD: TP. Bà Rịa">
        <input name="area" defaultValue={t?.area ?? ""} className={inputCls} />
      </Field>
      <Field label="Nội dung *" error={fe.content}>
        <textarea name="content" defaultValue={t?.content} rows={4} maxLength={800} className={`${inputCls} h-auto py-2`} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Số sao">
          <select name="rating" defaultValue={t?.rating ?? 5} className={inputCls}>
            {[5, 4, 3].map((n) => (
              <option key={n} value={n}>
                {n} sao
              </option>
            ))}
          </select>
        </Field>
        <Field label="Thứ tự">
          <input name="order" type="number" defaultValue={t?.order ?? 0} className={inputCls} />
        </Field>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full">{t ? "Lưu" : "Thêm đánh giá"}</SubmitButton>
    </form>
  );
}
